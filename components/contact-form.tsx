'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { CheckCircle2, Paperclip } from 'lucide-react';
import { submitInquiry, type ContactState } from '@/app/(public)/contact/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type ServiceOption = { slug: string; title: string };

const BUDGET_HINT = 'e.g. KSh 15,000 or USD 150, or “not sure yet”';

export function ContactForm({
  services,
  defaultService,
  artwork,
}: {
  services: ServiceOption[];
  defaultService: string;
  artwork: { slug: string; title: string } | null;
}) {
  const initial: ContactState = {
    status: 'idle',
    values: {
      service: defaultService,
      subject: artwork ? `Enquiry about “${artwork.title}”` : '',
      artwork: artwork?.slug ?? '',
    },
  };
  const [state, action, pending] = useActionState(submitInquiry, initial);
  const [startedAt] = useState(() => Date.now());
  const v = state.values ?? initial.values ?? {};
  const err = state.fieldErrors ?? {};

  if (state.status === 'ok') {
    return (
      <div className="py-10 text-center" role="status" aria-live="polite">
        <CheckCircle2 className="mx-auto h-14 w-14 text-accent" aria-hidden />
        <h2 className="mt-6 text-4xl">Thank you. Your enquiry is in.</h2>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">
          {state.email ? (
            <>We have sent a confirmation to <span className="font-medium text-foreground">{state.email}</span>. </>
          ) : null}
          We will reply as soon as we have read your message.
        </p>
        <Button asChild variant="outline" className="mt-8">
          <Link href="/work">Browse the work while you wait</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-7" noValidate>
      {state.status === 'error' && state.message && (
        <div role="alert" className="rounded-sm border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {state.message}
        </div>
      )}

      {/* Honeypot: hidden from people, filled in by most bots. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="company_website">Leave this field empty</label>
        <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="form_started" value={startedAt} />
      <input type="hidden" name="artwork" value={v.artwork ?? ''} />

      <div className="grid gap-6 md:grid-cols-2">
        <Field id="name" label="Your name" required error={err.name}>
          <Input id="name" name="name" autoComplete="name" required defaultValue={v.name ?? ''} aria-invalid={!!err.name} />
        </Field>
        <Field id="email" label="Email address" required error={err.email}>
          <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={v.email ?? ''} aria-invalid={!!err.email} />
        </Field>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Field id="phone" label="Phone (optional)" error={err.phone}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={v.phone ?? ''} />
        </Field>
        <Field id="service" label="What do you need?" error={err.service}>
          <select
            id="service"
            name="service"
            defaultValue={v.service ?? ''}
            className="flex h-10 w-full rounded-sm border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Not sure yet</option>
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="subject" label="Subject" required error={err.subject}>
        <Input id="subject" name="subject" required defaultValue={v.subject ?? ''} aria-invalid={!!err.subject} />
      </Field>

      <div className="grid gap-6 md:grid-cols-2">
        <Field id="budget" label="Budget (optional)" error={err.budget} hint={BUDGET_HINT}>
          <Input id="budget" name="budget" defaultValue={v.budget ?? ''} placeholder="KSh or USD" />
        </Field>
        <Field id="timeline" label="When do you need it? (optional)" error={err.timeline}>
          <Input id="timeline" name="timeline" defaultValue={v.timeline ?? ''} placeholder="e.g. before December" />
        </Field>
      </div>

      <Field id="message" label="Tell us what you need" required error={err.message}>
        <Textarea
          id="message"
          name="message"
          rows={7}
          required
          defaultValue={v.message ?? ''}
          placeholder="What would you like? Include the subject, the size and anything else we should know."
          aria-invalid={!!err.message}
        />
      </Field>

      <div className="space-y-2">
        <Label htmlFor="attachments" className="flex items-center gap-2">
          <Paperclip className="h-4 w-4" aria-hidden /> Reference photos (optional)
        </Label>
        <input
          id="attachments"
          name="attachments"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
          className="block w-full text-sm file:mr-4 file:rounded-sm file:border-0 file:bg-secondary file:px-4 file:py-2 file:text-sm file:font-medium hover:file:bg-muted"
        />
        <p className="text-xs text-muted-foreground">Up to 3 files, 8 MB each. JPG, PNG, WebP, HEIC or PDF.</p>
      </div>

      <div className="flex flex-col gap-4 border-t border-border pt-7 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
          We only use your details to reply to you. Photos you send are kept private and are not published.
        </p>
        <Button type="submit" size="lg" disabled={pending} className="h-12 px-8">
          {pending ? 'Sending…' : 'Send enquiry'}
        </Button>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-accent"> *</span>}
      </Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
