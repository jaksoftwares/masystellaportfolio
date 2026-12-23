import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Download } from 'lucide-react';
import { ArtworkCard } from '@/components/artwork-card';
import { Button } from '@/components/ui/button';
import { getPublishedArtworkBySlug, listRelatedArtworks } from '@/lib/data/artworks';
import { AVAILABILITY_LABEL, formatPrice } from '@/lib/format';
import { getCurrency } from '@/lib/currency';
import { siteConfig } from '@/lib/site';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const artwork = await getPublishedArtworkBySlug(slug);
  if (!artwork) return { title: 'Work not found' };
  const description = artwork.description || `${artwork.title}, ${artwork.medium || 'drawing'} by ${siteConfig.artistName}.`;
  return {
    title: artwork.title,
    description,
    openGraph: {
      title: artwork.title,
      description,
      images: [{ url: `/media/${artwork.id}/card.webp` }],
    },
  };
}

export default async function ArtworkPage({ params }: Params) {
  const { slug } = await params;
  const artwork = await getPublishedArtworkBySlug(slug);
  if (!artwork) notFound();

  const related = await listRelatedArtworks(artwork);
  const isSale = artwork.availability === 'available' || artwork.availability === 'sold';
  const currency = await getCurrency();
  const priceText = formatPrice(artwork.price_ksh, artwork.price_usd, currency);
  const ratio = artwork.width && artwork.height ? artwork.width / artwork.height : 4 / 5;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VisualArtwork',
    name: artwork.title,
    description: artwork.description || undefined,
    artMedium: artwork.medium || undefined,
    dateCreated: artwork.year || undefined,
    image: `${process.env.PUBLIC_SITE_URL ?? ''}/media/${artwork.id}/card.webp`,
    creator: { '@type': 'Person', name: siteConfig.artistName },
    copyrightHolder: { '@type': 'Person', name: siteConfig.artistName },
    artform: 'Drawing',
  };

  return (
    <article className="container py-12 md:py-16">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground">
        <Link href="/work" className="hover:text-foreground">Work</Link>
        {artwork.collection_slug && (
          <>
            <span className="mx-2">/</span>
            <Link href={`/work?c=${artwork.collection_slug}`} className="hover:text-foreground">
              {artwork.collection_title}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-sm bg-muted shadow-lg ring-1 ring-black/5" style={{ aspectRatio: String(ratio) }}>
            <Image
              src={`/media/${artwork.id}/card.webp`}
              alt={artwork.alt_text || artwork.title}
              fill
              unoptimized
              priority
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-contain"
            />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Image shown with a studio watermark. © {siteConfig.artistName}.
          </p>
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">{artwork.collection_title}</p>
          <h1 className="mt-4 text-5xl leading-tight">{artwork.title}</h1>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border py-6 text-sm">
            {artwork.medium && (
              <Meta label="Medium" value={artwork.medium} />
            )}
            {artwork.year && <Meta label="Year" value={artwork.year} />}
            {artwork.dimensions && <Meta label="Size" value={artwork.dimensions} />}
            <Meta label="Availability" value={AVAILABILITY_LABEL[artwork.availability]} />
          </dl>

          {artwork.description && (
            <p className="mt-8 whitespace-pre-line text-lg leading-relaxed text-muted-foreground">
              {artwork.description}
            </p>
          )}

          {priceText && isSale && (
            <p className="mt-8 font-serif text-3xl">{priceText}</p>
          )}

          <div className="mt-10 flex flex-col gap-3">
            <Button asChild size="lg" className="h-12">
              <Link href={`/contact?artwork=${artwork.slug}`}>
                {isSale && artwork.availability === 'available' ? 'Enquire about this piece' : 'Order something similar'}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12">
              <a href={`/download/${artwork.slug}`}>
                <Download className="mr-2 h-4 w-4" aria-hidden />
                Download watermarked image
              </a>
            </Button>
            <p className="text-xs text-muted-foreground">
              This download has a watermark. For a clean file, send us a message.
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24 border-t border-border pt-16">
          <p className="eyebrow">More from {artwork.collection_title}</p>
          <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ArtworkCard key={r.id} artwork={r} />
            ))}
          </div>
        </section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </article>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-foreground">{value}</dd>
    </div>
  );
}
