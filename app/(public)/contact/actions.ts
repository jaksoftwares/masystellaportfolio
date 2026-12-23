'use server';

import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { queryOne } from '@/lib/db';
import { addInquiryMessage, createInquiry } from '@/lib/data/inquiries';
import { getSettings } from '@/lib/data/content';
import { env } from '@/lib/env';
import { mailConfigured, sendEmail } from '@/lib/mail';
import { hit } from '@/lib/rate-limit';
import { saveOriginal } from '@/lib/media/storage';
import { siteConfig } from '@/lib/site';
import {
  ATTACHMENT_LIMIT,
  ATTACHMENT_MAX_BYTES,
  ATTACHMENT_TYPES,
  inquirySchema,
} from '@/lib/validation/inquiry';
import type { InquiryAttachment } from '@/lib/types';
import path from 'node:path';

export type ContactState = {
  status: 'idle' | 'ok' | 'error';
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
  email?: string;
};

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

async function clientKey(): Promise<string> {
  const h = await headers();
  const forwarded = h.get('x-forwarded-for')?.split(',')[0]?.trim();
  return sha256(forwarded || h.get('x-real-ip') || 'unknown');
}

function readValues(formData: FormData): Record<string, string> {
  const keys = ['name', 'email', 'phone', 'service', 'artwork', 'subject', 'budget', 'timeline', 'message'];
  return Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? '')]));
}

export async function submitInquiry(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = readValues(formData);

  // Honeypot: real visitors never fill this. Bots get a success message and nothing is stored.
  const honeypot = String(formData.get('company_website') ?? '');
  const startedAt = Number(formData.get('form_started') ?? 0);
  if (honeypot || (startedAt && Date.now() - startedAt < 2500)) {
    return { status: 'ok', email: values.email };
  }

  const ipKey = await clientKey();
  const limit = hit(`contact:${ipKey}`, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    const minutes = Math.ceil(limit.retryAfterSeconds / 60);
    return {
      status: 'error',
      message: `Too many messages from this connection. Please try again in about ${minutes} minutes, or email us directly.`,
      values,
    };
  }

  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fieldErrors[key] ??= issue.message;
    }
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors, values };
  }
  const input = parsed.data;

  // Attachments: validated, then stored in the private originals folder.
  const files = formData.getAll('attachments').filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > ATTACHMENT_LIMIT) {
    return { status: 'error', message: `Please attach no more than ${ATTACHMENT_LIMIT} files.`, values };
  }
  for (const file of files) {
    if (file.size > ATTACHMENT_MAX_BYTES) {
      return { status: 'error', message: `"${file.name}" is larger than 8 MB.`, values };
    }
    if (!ATTACHMENT_TYPES.has(file.type)) {
      return { status: 'error', message: `"${file.name}" must be a JPG, PNG, WebP, HEIC or PDF file.`, values };
    }
  }

  const attachments: InquiryAttachment[] = [];
  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const stored = await saveOriginal(bytes, ATTACHMENT_TYPES.get(file.type)!);
    attachments.push({
      name: path.basename(file.name).replace(/[^\w.\- ()]/g, '_').slice(0, 120),
      stored,
      mime: file.type,
      size: file.size,
    });
  }

  const service = input.service
    ? await queryOne<{ id: number; title: string }>('SELECT id, title FROM services WHERE slug = $1 AND active = true', [input.service])
    : null;
  const artwork = input.artwork
    ? await queryOne<{ id: number; title: string }>('SELECT id, title FROM artworks WHERE slug = $1 AND published = true', [input.artwork])
    : null;

  const inquiryId = await createInquiry({
    name: input.name,
    email: input.email,
    phone: input.phone,
    service_id: service?.id ?? null,
    artwork_id: artwork?.id ?? null,
    subject: input.subject,
    budget: input.budget,
    timeline: input.timeline,
    message: input.message,
    attachments,
    ip_hash: ipKey,
  });

  await addInquiryMessage({
    inquiry_id: inquiryId,
    direction: 'in',
    subject: input.subject,
    body: input.message,
    provider_id: '',
  });

  // Notifications are best-effort: the enquiry is already saved, so a mail failure never loses it.
  const settings = await getSettings().catch(() => ({} as Record<string, string>));
  await notifyStudio(inquiryId, input, service?.title, artwork?.title, attachments.length).catch((error) =>
    console.error('[contact] studio notification failed:', error)
  );
  await sendConfirmation(input.name, input.email, input.subject, settings.response_time).catch((error) =>
    console.error('[contact] confirmation failed:', error)
  );

  return { status: 'ok', email: input.email };
}

async function notifyStudio(
  id: number,
  input: { name: string; email: string; phone: string; subject: string; budget: string; timeline: string; message: string },
  serviceTitle: string | undefined,
  artworkTitle: string | undefined,
  attachmentCount: number
) {
  if (!mailConfigured() || !env.contactEmail) {
    console.warn('[contact] email not configured; enquiry saved only');
    return;
  }
  const lines = [
    `New enquiry #${id} from ${input.name} <${input.email}>`,
    '',
    `Subject: ${input.subject}`,
    serviceTitle && `Service: ${serviceTitle}`,
    artworkTitle && `About: ${artworkTitle}`,
    input.budget && `Budget: ${input.budget}`,
    input.timeline && `Timeline: ${input.timeline}`,
    input.phone && `Phone: ${input.phone}`,
    attachmentCount > 0 && `Attachments: ${attachmentCount} (available in the admin inbox)`,
    '',
    input.message,
    '',
    `Open in admin: ${env.siteUrl}/admin/inquiries/${id}`,
    '',
    'Reply to this email to answer the client directly.',
  ].filter((l): l is string => typeof l === 'string');

  await sendEmail({
    to: env.contactEmail,
    subject: `New enquiry: ${input.subject}`,
    text: lines.join('\n'),
    replyTo: input.email,
  });
}

async function sendConfirmation(name: string, email: string, subject: string, responseTime?: string) {
  if (!mailConfigured() || !env.contactEmail) return;
  const promise = responseTime ? `within ${responseTime}` : 'as soon as possible';
  await sendEmail({
    to: email,
    subject: `We received your enquiry — ${siteConfig.name}`,
    text: [
      `Hello ${name},`,
      '',
      `Thank you for getting in touch about "${subject}". Your enquiry has reached ${siteConfig.artistName}, and we will reply ${promise}.`,
      '',
      'You can reply directly to this email to add details or attach references.',
      '',
      `${siteConfig.name} · ${siteConfig.domain}`,
    ].join('\n'),
    replyTo: env.contactEmail,
  });
}
