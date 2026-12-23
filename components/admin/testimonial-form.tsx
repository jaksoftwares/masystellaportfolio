'use client';

import { useActionState } from 'react';
import { addTestimonial } from '@/app/admin/(panel)/testimonials/actions';
import { AdminField, panelClass, selectClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { FormState } from '@/lib/validation/admin';

export function TestimonialForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(addTestimonial, {});
  const v = state.values ?? {};

  return (
    <form action={action} className={`${panelClass} space-y-6`}>
      {state.error && (
        <p role="alert" className="rounded-sm bg-destructive/5 px-4 py-3 text-sm text-destructive">{state.error}</p>
      )}
      {state.ok && state.message && (
        <p role="status" className="rounded-sm bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{state.message}</p>
      )}
      <div className="grid gap-6 md:grid-cols-3">
        <AdminField id="tc-name" label="Client name" required>
          <Input id="tc-name" name="client_name" required defaultValue={v.client_name ?? ''} />
        </AdminField>
        <AdminField id="tc-role" label="Role or relationship">
          <Input id="tc-role" name="client_role" defaultValue={v.client_role ?? ''} placeholder="e.g. Private collector" />
        </AdminField>
        <AdminField id="tc-rating" label="Rating">
          <select id="tc-rating" name="rating" defaultValue={v.rating ?? '5'} className={selectClass}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} stars</option>
            ))}
          </select>
        </AdminField>
      </div>
      <AdminField id="tc-quote" label="Testimonial" required hint="Use the client’s own words, as agreed with them.">
        <Textarea id="tc-quote" name="quote" rows={4} required defaultValue={v.quote ?? ''} />
      </AdminField>
      <div className="flex flex-wrap gap-8 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="consent_confirmed" defaultChecked={v.consent === 'on'} className="h-4 w-4 accent-[hsl(var(--accent))]" />
          Written consent to publish received
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="published" defaultChecked={v.published === 'on'} className="h-4 w-4 accent-[hsl(var(--accent))]" />
          Publish on the website (needs consent)
        </label>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>{pending ? 'Adding…' : 'Add testimonial'}</Button>
      </div>
    </form>
  );
}
