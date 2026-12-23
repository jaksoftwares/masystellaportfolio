'use client';

import { useActionState } from 'react';
import { saveService } from '@/app/admin/(panel)/services/actions';
import { AdminField, panelClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export type ServiceDefaults = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  price_ksh: string;
  price_usd: string;
  price_note: string;
  turnaround: string;
  includes: string;
  position: string;
  active: boolean;
};

type Result = { ok: boolean; message: string } | undefined;

export function ServiceEditor({ id, defaults }: { id: number | null; defaults: ServiceDefaults }) {
  const [state, action, pending] = useActionState<Result, FormData>(
    (prev, fd) => saveService(id, prev, fd),
    undefined
  );
  const k = id ?? 'new';

  return (
    <form action={action} className={`${panelClass} space-y-6`}>
      {state && (
        <p
          role={state.ok ? 'status' : 'alert'}
          className={`rounded-sm px-4 py-3 text-sm ${state.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-destructive/5 text-destructive'}`}
        >
          {state.message}
        </p>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <AdminField id={`t-${k}`} label="Service name" required>
          <Input id={`t-${k}`} name="title" required defaultValue={defaults.title} />
        </AdminField>
        <AdminField id={`s-${k}`} label="Web address (slug)" hint="Changing it changes the enquiry link.">
          <Input id={`s-${k}`} name="slug" defaultValue={defaults.slug} />
        </AdminField>
      </div>
      <AdminField id={`sum-${k}`} label="Short summary" hint="One line, shown on the service cards.">
        <Input id={`sum-${k}`} name="summary" defaultValue={defaults.summary} />
      </AdminField>
      <AdminField id={`d-${k}`} label="Description">
        <Textarea id={`d-${k}`} name="description" rows={3} defaultValue={defaults.description} />
      </AdminField>
      <div className="grid gap-6 md:grid-cols-4">
        <AdminField id={`ksh-${k}`} label="Price (KSh)" hint="Blank = not priced in KSh">
          <Input id={`ksh-${k}`} name="price_ksh" inputMode="numeric" defaultValue={defaults.price_ksh} />
        </AdminField>
        <AdminField id={`usd-${k}`} label="Price (USD)" hint="Blank = not priced in USD">
          <Input id={`usd-${k}`} name="price_usd" inputMode="numeric" defaultValue={defaults.price_usd} />
        </AdminField>
        <AdminField id={`pn-${k}`} label="Price note" hint="e.g. Starting from">
          <Input id={`pn-${k}`} name="price_note" defaultValue={defaults.price_note} />
        </AdminField>
        <AdminField id={`tu-${k}`} label="Turnaround">
          <Input id={`tu-${k}`} name="turnaround" defaultValue={defaults.turnaround} />
        </AdminField>
      </div>
      <AdminField id={`inc-${k}`} label="What is included" hint="One item per line.">
        <Textarea id={`inc-${k}`} name="includes" rows={4} defaultValue={defaults.includes} />
      </AdminField>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
        <div className="flex items-center gap-6">
          <AdminField id={`pos-${k}`} label="Order" className="w-24 space-y-1.5">
            <Input id={`pos-${k}`} name="position" inputMode="numeric" defaultValue={defaults.position} />
          </AdminField>
          <label className="flex items-center gap-2 pt-6 text-sm">
            <input type="checkbox" name="active" defaultChecked={defaults.active} className="h-4 w-4 accent-[hsl(var(--accent))]" />
            Shown on the website
          </label>
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : id ? 'Save service' : 'Add service'}
        </Button>
      </div>
    </form>
  );
}
