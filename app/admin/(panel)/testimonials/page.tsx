import { ConfirmSubmit } from '@/components/admin/confirm-submit';
import { TestimonialForm } from '@/components/admin/testimonial-form';
import { listAllTestimonials } from '@/lib/data/content';
import { AdminField, panelClass, selectClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { removeTestimonial, toggleTestimonial, updateTestimonialAction } from './actions';

export const dynamic = 'force-dynamic';

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  const items = await listAllTestimonials();

  return (
    <div className="space-y-12">
      <div>
        <p className="eyebrow">Testimonials</p>
        <h1 className="mt-2 text-4xl">Client testimonials</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Only publish a testimonial once the client has agreed in writing. Unpublished testimonials are kept here
          and never shown on the website.
        </p>
      </div>

      {saved && <p role="status" className="rounded-sm bg-emerald-50 px-4 py-3 text-sm text-emerald-900">Testimonial saved.</p>}
      {error && <p role="alert" className="rounded-sm bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}

      <div className="overflow-hidden rounded-sm bg-card shadow-sm ring-1 ring-black/5">
        {items.length === 0 ? (
          <p className="px-6 py-14 text-center text-muted-foreground">No testimonials yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((t) => (
              <li key={t.id} className="grid gap-4 p-5 md:grid-cols-12 md:items-start">
                <div className="md:col-span-7">
                  <p className="text-sm">“{t.quote}”</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{t.client_name}</span>
                    {t.client_role && ` · ${t.client_role}`} · {t.rating}★
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 md:col-span-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs ${t.published ? 'bg-emerald-50 text-emerald-900' : 'bg-muted text-muted-foreground'}`}>
                    {t.published ? 'Published' : 'Hidden'}
                  </span>
                  {!t.consent_confirmed && <span className="text-xs text-destructive">No consent</span>}
                </div>
                <div className="flex flex-wrap justify-end gap-2 md:col-span-2">
                  <form action={toggleTestimonial}>
                    <input type="hidden" name="id" value={t.id} />
                    <input type="hidden" name="value" value={String(!t.published)} />
                    <button
                      type="submit"
                      disabled={!t.published && !t.consent_confirmed}
                      className="rounded-sm border border-border px-3 py-1.5 text-xs hover:bg-secondary disabled:opacity-40"
                    >
                      {t.published ? 'Hide' : 'Publish'}
                    </button>
                  </form>
                  <form action={removeTestimonial}>
                    <input type="hidden" name="id" value={t.id} />
                    <ConfirmSubmit message="Delete this testimonial?" className="rounded-sm border border-destructive/50 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/5">
                      Delete
                    </ConfirmSubmit>
                  </form>
                </div>
                <details className="md:col-span-12">
                  <summary className="cursor-pointer text-sm text-accent hover:underline">Edit this testimonial</summary>
                  <form action={updateTestimonialAction.bind(null, t.id)} className="mt-4 space-y-5 rounded-sm bg-muted/40 p-5">
                    <div className="grid gap-5 md:grid-cols-3">
                      <AdminField id={'e' + t.id + '-name'} label="Client name" required>
                        <Input id={'e' + t.id + '-name'} name="client_name" required defaultValue={t.client_name} />
                      </AdminField>
                      <AdminField id={'e' + t.id + '-role'} label="Role or relationship">
                        <Input id={'e' + t.id + '-role'} name="client_role" defaultValue={t.client_role} />
                      </AdminField>
                      <AdminField id={'e' + t.id + '-rating'} label="Rating">
                        <select id={'e' + t.id + '-rating'} name="rating" defaultValue={String(t.rating)} className={selectClass}>
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>{n} stars</option>
                          ))}
                        </select>
                      </AdminField>
                    </div>
                    <AdminField id={'e' + t.id + '-quote'} label="Testimonial" required>
                      <Textarea id={'e' + t.id + '-quote'} name="quote" rows={4} required defaultValue={t.quote} />
                    </AdminField>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-6 text-sm">
                        <label className="flex items-center gap-2">
                          <input type="checkbox" name="consent_confirmed" defaultChecked={t.consent_confirmed} className="h-4 w-4 accent-[hsl(var(--accent))]" />
                          Written consent received
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" name="published" defaultChecked={t.published} className="h-4 w-4 accent-[hsl(var(--accent))]" />
                          Show on the website
                        </label>
                      </div>
                      <Button type="submit">Save changes</Button>
                    </div>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        )}
      </div>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Add a testimonial</h2>
        <TestimonialForm />
      </section>
    </div>
  );
}
