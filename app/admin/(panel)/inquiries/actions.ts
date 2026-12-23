'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { getInquiry, recordReply, setInquiryStatus } from '@/lib/data/inquiries';
import { env } from '@/lib/env';
import { mailConfigured, sendEmail } from '@/lib/mail';
import type { FormState } from '@/lib/validation/admin';
import type { InquiryStatus } from '@/lib/types';

const STATUSES: InquiryStatus[] = ['new', 'read', 'replied', 'archived'];

export async function setStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get('id'));
  const status = String(formData.get('status')) as InquiryStatus;
  if (Number.isInteger(id) && STATUSES.includes(status) && status !== 'replied') {
    await setInquiryStatus(id, status);
  }
  redirect(`/admin/inquiries/${id}`);
}

/** Sends a reply to the client from the studio address; replies come back to the studio inbox. */
export async function sendReply(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const inquiry = await getInquiry(id);
  if (!inquiry) return { ok: false, error: 'This enquiry no longer exists.' };

  const body = String(formData.get('body') ?? '').trim();
  const subject = String(formData.get('subject') ?? '').trim() || `Re: ${inquiry.subject}`;
  if (body.length < 5) return { ok: false, error: 'Write a short reply first.', values: { body, subject } };
  if (!mailConfigured()) {
    return { ok: false, error: 'Email is not configured yet. Add RESEND_API_KEY and MAIL_FROM to the server settings.', values: { body, subject } };
  }

  try {
    const providerId = await sendEmail({
      to: inquiry.email,
      subject,
      text: body,
      replyTo: env.contactEmail || undefined,
    });
    await recordReply({ inquiry_id: id, subject, body, provider_id: providerId });
  } catch (error) {
    console.error('[admin] reply failed:', error);
    return {
      ok: false,
      error: `The reply could not be sent. ${error instanceof Error ? error.message : ''}`.trim(),
      values: { body, subject },
    };
  }

  revalidatePath(`/admin/inquiries/${id}`);
  return { ok: true, message: `Reply sent to ${inquiry.email}.` };
}
