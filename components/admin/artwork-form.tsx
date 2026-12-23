'use client';

import { useActionState } from 'react';
import { AdminField, selectClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { FormState } from '@/lib/validation/admin';

type CollectionOption = { id: number; title: string };

const AVAILABILITY = [
  { value: 'not_for_sale', label: 'Not for sale' },
  { value: 'commission_only', label: 'Made to order' },
  { value: 'available', label: 'Available to buy' },
  { value: 'sold', label: 'Sold' },
];

export function ArtworkForm({
  action,
  collections,
  values,
  isVideo,
  requireFile,
  submitLabel,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  collections: CollectionOption[];
  values: Record<string, string>;
  isVideo: boolean;
  requireFile: boolean;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, { values });
  const v = state.values ?? values;
  const err = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-8" encType="multipart/form-data">
      {state.error && (
        <div role="alert" className="rounded-sm border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {state.error}
        </div>
      )}
      {state.ok && state.message && (
        <div role="status" className="rounded-sm border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {state.message}
        </div>
      )}

      {requireFile && (
        <AdminField id="file" label="Image or video file" required hint="Images up to 60 MB (JPG, PNG, WebP, TIFF, HEIC). Videos up to 400 MB (MP4, MOV, WebM). Originals are kept private.">
          <input
            id="file"
            name="file"
            type="file"
            required
            accept="image/jpeg,image/png,image/webp,image/tiff,image/heic,video/mp4,video/quicktime,video/webm"
            className="block w-full text-sm file:mr-4 file:rounded-sm file:border-0 file:bg-secondary file:px-4 file:py-2 file:font-medium"
          />
        </AdminField>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <AdminField id="title" label="Title" required error={err.title}>
          <Input id="title" name="title" required defaultValue={v.title ?? ''} />
        </AdminField>
        <AdminField id="slug" label="Web address (slug)" error={err.slug} hint="Leave blank to create it from the title.">
          <Input id="slug" name="slug" defaultValue={v.slug ?? ''} placeholder="auto" />
        </AdminField>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <AdminField id="collection_id" label="Collection" error={err.collection_id}>
          <select id="collection_id" name="collection_id" defaultValue={v.collection_id ?? ''} className={selectClass}>
            <option value="">No collection</option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </AdminField>
        <AdminField id="year" label="Year" error={err.year}>
          <Input id="year" name="year" defaultValue={v.year ?? ''} placeholder="2025" />
        </AdminField>
        <AdminField id="position" label="Display order" error={err.position} hint="Lower numbers appear first.">
          <Input id="position" name="position" inputMode="numeric" defaultValue={v.position ?? ''} />
        </AdminField>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <AdminField id="medium" label="Medium" error={err.medium}>
          <Input id="medium" name="medium" defaultValue={v.medium ?? ''} placeholder={isVideo ? 'Video' : 'Pencil on paper'} />
        </AdminField>
        <AdminField id="dimensions" label="Size" error={err.dimensions} hint="For example 40 × 50 cm">
          <Input id="dimensions" name="dimensions" defaultValue={v.dimensions ?? ''} />
        </AdminField>
      </div>

      <AdminField id="description" label="Description" error={err.description} hint="Shown on the work page. Plain text; blank lines start a new paragraph.">
        <Textarea id="description" name="description" rows={5} defaultValue={v.description ?? ''} />
      </AdminField>

      <div className="grid gap-6 md:grid-cols-2">
        <AdminField id="availability" label="Availability" error={err.availability}>
          <select id="availability" name="availability" defaultValue={v.availability || 'not_for_sale'} className={selectClass}>
            {AVAILABILITY.map((a) => (
              <option key={a.value} value={a.value}>{a.label}</option>
            ))}
          </select>
        </AdminField>
        <AdminField id="alt_text" label="Image description (for screen readers)" error={err.alt_text} hint="Describe what is in the picture.">
          <Input id="alt_text" name="alt_text" defaultValue={v.alt_text ?? ''} />
        </AdminField>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <AdminField id="price_ksh" label="Price (KSh)" error={err.price_ksh} hint="Leave blank if the price is on request.">
          <Input id="price_ksh" name="price_ksh" inputMode="numeric" defaultValue={v.price_ksh ?? ''} placeholder="e.g. 25000" />
        </AdminField>
        <AdminField id="price_usd" label="Price (USD)" error={err.price_usd}>
          <Input id="price_usd" name="price_usd" inputMode="numeric" defaultValue={v.price_usd ?? ''} placeholder="e.g. 250" />
        </AdminField>
      </div>

      <div className="flex flex-wrap gap-8 rounded-sm bg-muted/50 p-5 text-sm">
        <label className="flex items-center gap-3">
          <input type="checkbox" name="published" defaultChecked={v.published === 'on'} className="h-4 w-4 accent-[hsl(var(--accent))]" />
          <span><strong className="font-medium">Published</strong> — visible on the website</span>
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" name="featured" defaultChecked={v.featured === 'on'} className="h-4 w-4 accent-[hsl(var(--accent))]" />
          <span><strong className="font-medium">Featured</strong> — shown on the homepage</span>
        </label>
      </div>

      <div className="flex justify-end border-t border-border pt-6">
        <Button type="submit" size="lg" disabled={pending} className="h-11 px-8">
          {pending ? (isVideo ? 'Processing…' : 'Saving…') : submitLabel}
        </Button>
      </div>
    </form>
  );
}
