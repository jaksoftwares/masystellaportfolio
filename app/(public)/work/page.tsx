import type { Metadata } from 'next';
import Link from 'next/link';
import { ArtworkCard } from '@/components/artwork-card';
import { listPublishedArtworks, listPublishedCollections } from '@/lib/data/artworks';
import { cn } from '@/lib/utils';
import { getSiteText } from '@/lib/site-text';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Work',
  description: 'Pencil portraits, landscapes, nature and wildlife drawings, and cultural studies by MaryStella Knight.',
};

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const { c } = await searchParams;
  const [t, collections, artworks] = await Promise.all([
    getSiteText(),
    listPublishedCollections(),
    listPublishedArtworks({ kind: 'image' }),
  ]);

  const active = collections.find((col) => col.slug === c);
  const visible = active ? collections.filter((col) => col.id === active.id) : collections;

  return (
    <>
      <section className="container pt-14 md:pt-20">
        <p className="eyebrow">The work</p>
        <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] md:text-7xl">{t['work.title']}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {t['work.intro']}
        </p>

        <nav aria-label="Collections" className="mt-10 flex flex-wrap gap-2 border-b border-border pb-6">
          <FilterChip href="/work" label="All work" count={artworks.length} active={!active} />
          {collections.map((col) => (
            <FilterChip
              key={col.id}
              href={`/work?c=${col.slug}`}
              label={col.title}
              count={col.work_count}
              active={active?.id === col.id}
            />
          ))}
        </nav>
      </section>

      {artworks.length === 0 ? (
        <section className="container py-24 text-center text-muted-foreground">
          {t['work.empty']}
        </section>
      ) : (
        visible.map((col) => {
          const items = artworks.filter((a) => a.collection_id === col.id);
          if (items.length === 0) return null;
          return (
            <section key={col.id} id={col.slug} className="section pt-14 first:pt-14">
              <div className="container">
                <div className="mb-12 grid gap-4 md:grid-cols-12 md:items-end">
                  <div className="md:col-span-7">
                    <h2 className="text-4xl md:text-5xl">{col.title}</h2>
                  </div>
                  <p className="text-muted-foreground md:col-span-5 md:text-right">{col.description}</p>
                </div>
                <div className={cn('grid gap-x-8 gap-y-14 sm:grid-cols-2', items.length > 2 ? 'lg:grid-cols-3' : 'lg:grid-cols-2')}>
                  {items.map((artwork) => (
                    <ArtworkCard key={artwork.id} artwork={artwork} />
                  ))}
                </div>
              </div>
            </section>
          );
        })
      )}

      <section className="container pb-10">
        <div className="flex flex-col items-start justify-between gap-6 rounded-sm border border-border bg-card p-8 md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="text-3xl">{t['work.order_title']}</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              {t['work.order_text']}
            </p>
          </div>
          <Link href="/contact" className="inline-flex h-12 items-center rounded-sm bg-primary px-7 text-sm font-medium text-primary-foreground hover:opacity-90">
            {t['work.order_button']}
          </Link>
        </div>
      </section>
    </>
  );
}

function FilterChip({ href, label, count, active }: { href: string; label: string; count: number; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'rounded-full border px-4 py-2 text-sm transition-colors',
        active ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-foreground/40'
      )}
    >
      {label} <span className={cn('ml-1 text-xs', active ? 'opacity-70' : 'text-muted-foreground')}>{count}</span>
    </Link>
  );
}
