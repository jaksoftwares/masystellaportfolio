'use client';

import { useActionState } from 'react';
import { sendReply } from '../actions';
import { AdminField } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { FormState } from '@/lib/validation/admin';

export function ReplyForm({
  inquiryId,
  defaultSubject,
  to,
  disabled,
}: {
  inquiryId: number;
  defaultSubject: string;
  to: string;
  disabled: boolean;
}) {
  const action = sendReply.bind(null, inquiryId);
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const values = state.values ?? {};

  return (
    <form key={state.message ?? 'compose'} action={formAction} className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Sent to <span className="text-foreground">{to}</span>. Their reply comes back to the studio inbox.
      </p>
      {state.error && (
        <p role="alert" className="rounded-sm border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">{state.error}</p>
      )}
      {state.ok && state.message && (
        <p role="status" className="rounded-sm bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{state.message}</p>
      )}
      <AdminField id="reply-subject" label="Subject">
        <Input id="reply-subject" name="subject" defaultValue={values.subject ?? defaultSubject} disabled={disabled} />
      </AdminField>
      <AdminField id="reply-body" label="Message" required>
        <Textarea id="reply-body" name="body" rows={8} required defaultValue={values.body ?? ''} disabled={disabled} placeholder="Thank you for your enquiry…" />
      </AdminField>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending || disabled}>
          {pending ? 'Sending…' : 'Send reply'}
        </Button>
      </div>
    </form>
  );
}
