import { ConfirmSubmit } from '@/components/admin/confirm-submit';
import { AdminField, panelClass, selectClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { listAdminCollections, listAllArtworks } from '@/lib/data/artworks';
import { createCollectionAction, deleteCollectionAction, updateCollectionAction } from './actions';

export const dynamic = 'force-dynamic';

const MESSAGES: Record<string, string> = {
  created: 'Collection added.',
  updated: 'Collection saved.',
  deleted: 'Collection deleted. Its works are still in the portfolio, without a collection.',
};

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  const [collections, artworks] = await Promise.all([listAdminCollections(), listAllArtworks()]);
  const images = artworks.filter((a) => a.kind === 'image');

  return (
    <div className="space-y-12">
      <div>
        <p className="eyebrow">Collections</p>
        <h1 className="mt-2 text-4xl">Collections</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Collections group the work on the Work page and on the home page. The cover picture is the photo shown on the
          home page. If none is chosen, the first featured work in the collection is used. A collection only appears on
          the site once it has at least one published work.
        </p>
      </div>

      {saved && MESSAGES[saved] && (
        <p role="status" className="rounded-sm bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{MESSAGES[saved]}</p>
      )}
      {error && <p role="alert" className="rounded-sm bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}

      <div className="space-y-6">
        {collections.length === 0 && <p className="text-muted-foreground">No collections yet.</p>}
        {collections.map((c) => (
          <form key={c.id} action={updateCollectionAction.bind(null, c.id)} className={`${panelClass} space-y-6`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-2xl">{c.title}</h2>
              <span className="text-xs text-muted-foreground">{c.work_count} {c.work_count === 1 ? 'work' : 'works'}</span>
            </div>
            <div className="grid gap-6 md:grid-cols-4">
              <AdminField id={`c${c.id}-title`} label="Name" required>
                <Input id={`c${c.id}-title`} name="title" required defaultValue={c.title} />
              </AdminField>
              <AdminField id={`c${c.id}-slug`} label="Web address" hint="Used in links, for example /work?c=name">
                <Input id={`c${c.id}-slug`} name="slug" defaultValue={c.slug} />
              </AdminField>
              <AdminField id={`c${c.id}-position`} label="Order" hint="Lower numbers appear first.">
                <Input id={`c${c.id}-position`} name="position" inputMode="numeric" defaultValue={String(c.position)} />
              </AdminField>
              <AdminField id={`c${c.id}-cover`} label="Cover picture">
                <select id={`c${c.id}-cover`} name="cover_artwork_id" defaultValue={c.cover_artwork_id ?? ''} className={selectClass}>
                  <option value="">Automatic (first featured work)</option>
                  {images.map((a) => (
                    <option key={a.id} value={a.id}>{a.title}</option>
                  ))}
                </select>
              </AdminField>
            </div>
            <AdminField id={`c${c.id}-desc`} label="Short description" hint="Shown above the works on the Work page.">
              <Textarea id={`c${c.id}-desc`} name="description" rows={2} defaultValue={c.description} />
            </AdminField>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <p className="text-xs text-muted-foreground">Deleting a collection keeps its works.</p>
              <div className="flex gap-3">
                <Button type="submit">Save</Button>
              </div>
            </div>
          </form>
        ))}
      </div>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl">Delete a collection</h2>
        <div className={`${panelClass} space-y-4`}>
          {collections.map((c) => (
            <form key={c.id} action={deleteCollectionAction} className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
              <input type="hidden" name="id" value={c.id} />
              <span className="text-sm">{c.title}</span>
              <ConfirmSubmit message={`Delete the collection “${c.title}”? Its works stay in the portfolio.`} className="rounded-sm border border-destructive/50 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/5">
                Delete
              </ConfirmSubmit>
            </form>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl">Add a collection</h2>
        <form action={createCollectionAction} className={`${panelClass} space-y-6`}>
          <div className="grid gap-6 md:grid-cols-3">
            <AdminField id="new-title" label="Name" required>
              <Input id="new-title" name="title" required placeholder="e.g. Animal portraits" />
            </AdminField>
            <AdminField id="new-slug" label="Web address" hint="Leave empty to create it from the name.">
              <Input id="new-slug" name="slug" />
            </AdminField>
            <AdminField id="new-position" label="Order">
              <Input id="new-position" name="position" inputMode="numeric" defaultValue="0" />
            </AdminField>
          </div>
          <AdminField id="new-desc" label="Short description">
            <Textarea id="new-desc" name="description" rows={2} />
          </AdminField>
          <div className="flex justify-end">
            <Button type="submit">Add collection</Button>
          </div>
        </form>
      </section>
    </div>
  );
}
