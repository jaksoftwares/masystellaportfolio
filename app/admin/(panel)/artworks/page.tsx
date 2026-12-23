import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { listAllArtworks } from '@/lib/data/artworks';
import { AVAILABILITY_LABEL } from '@/lib/format';
import { toggleArtworkFlag } from './actions';

export const dynamic = 'force-dynamic';

export default async function AdminArtworksPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; deleted?: string }>;
}) {
  const { deleted } = await searchParams;
  const items = await listAllArtworks();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Work</p>
          <h1 className="mt-2 text-4xl">Portfolio works</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {items.length} total · {items.filter((i) => i.published).length} published ·{' '}
            {items.filter((i) => i.featured).length} featured
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/admin/artworks/new">Upload new work</Link>
        </Button>
      </div>

      {deleted && (
        <p role="status" className="rounded-sm bg-emerald-50 px-4 py-3 text-sm text-emerald-900">The work was deleted.</p>
      )}

      <div className="overflow-hidden rounded-sm bg-card shadow-sm ring-1 ring-black/5">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Preview</th>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Collection</th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell">Availability</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-16 text-center text-muted-foreground">
                  No work yet. <Link href="/admin/artworks/new" className="underline">Upload the first piece</Link>.
                </td>
              </tr>
            )}
            {items.map((a) => (
              <tr key={a.id} className="align-middle">
                <td className="px-4 py-3">
                  <div className="relative h-14 w-14 overflow-hidden rounded-sm bg-muted">
                    <Image
                      src={a.kind === 'video' ? `/media/${a.id}/poster.jpg` : `/media/${a.id}/thumb.webp`}
                      alt=""
                      fill
                      unoptimized
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/artworks/${a.id}`} className="font-medium hover:underline">{a.title}</Link>
                  <div className="text-xs text-muted-foreground">{a.kind === 'video' ? 'Video' : 'Image'} · {a.slug}</div>
                </td>
                <td className="hidden px-4 py-3 md:table-cell">{a.collection_title ?? '—'}</td>
                <td className="hidden px-4 py-3 lg:table-cell">{AVAILABILITY_LABEL[a.availability]}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone={a.published ? 'good' : 'muted'}>{a.published ? 'Published' : 'Draft'}</Badge>
                    {a.featured && <Badge tone="accent">Featured</Badge>}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-2">
                    <FlagForm id={a.id} flag="published" value={!a.published} label={a.published ? 'Unpublish' : 'Publish'} />
                    <FlagForm id={a.id} flag="featured" value={!a.featured} label={a.featured ? 'Unfeature' : 'Feature'} />
                    <Link href={`/admin/artworks/${a.id}`} className="rounded-sm border border-border px-3 py-1.5 text-xs hover:bg-secondary">Edit</Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FlagForm({ id, flag, value, label }: { id: number; flag: 'published' | 'featured'; value: boolean; label: string }) {
  return (
    <form action={toggleArtworkFlag}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="flag" value={flag} />
      <input type="hidden" name="value" value={String(value)} />
      <button type="submit" className="rounded-sm border border-border px-3 py-1.5 text-xs hover:bg-secondary">
        {label}
      </button>
    </form>
  );
}

function Badge({ tone, children }: { tone: 'good' | 'muted' | 'accent'; children: React.ReactNode }) {
  const cls = {
    good: 'bg-emerald-50 text-emerald-900',
    muted: 'bg-muted text-muted-foreground',
    accent: 'bg-accent/10 text-accent',
  }[tone];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}
