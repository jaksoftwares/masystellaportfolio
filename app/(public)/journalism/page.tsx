import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { listPublishedArtworks } from '@/lib/data/artworks';
import { listActiveServices } from '@/lib/data/content';
import { formatPrice } from '@/lib/format';
import { getSiteText, lines } from '@/lib/site-text';
import { getCurrency } from '@/lib/currency';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Journalism & Video',
  description: 'Camera operation, video production and editing for news, events and documentaries.',
};

export default async function JournalismPage() {
  const [t, videos, services] = await Promise.all([
    getSiteText(),
    listPublishedArtworks({ kind: 'video' }),
    listActiveServices(),
  ]);
  const capabilities = lines(t['journalism.capabilities']);
  const currency = await getCurrency();
  const journalism = services.find((x) => x.slug === 'journalism-video');

  return (
    <>
      <section className="container pt-14 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Journalism & video</p>
            <h1 className="mt-4 text-5xl leading-[1.05] md:text-7xl">{t['journalism.title']}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t['journalism.intro']}</p>
            <div className="mt-9">
              <Button asChild size="lg" className="h-12 px-7">
                <Link href="/contact?service=journalism-video">{t['journalism.cta']}</Link>
              </Button>
            </div>
          </div>

          <aside className="lg:col-span-5 lg:pt-6">
            <h2 className="eyebrow">What is included</h2>
            <ul className="mt-5 divide-y divide-border border-y border-border">
              {capabilities.map((item) => (
                <li key={item} className="py-4 text-base leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
            {journalism && (
              <p className="mt-6 text-sm text-muted-foreground">
                {t['journalism.price_note']}
                {journalism.turnaround && ` Typical turnaround: ${journalism.turnaround.toLowerCase()}.`}
                {formatPrice(journalism.price_ksh, journalism.price_usd, currency) && ` ${formatPrice(journalism.price_ksh, journalism.price_usd, currency)}.`}
              </p>
            )}
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="mb-12">
            <p className="eyebrow">Reel</p>
            <h2 className="mt-3 text-4xl md:text-5xl">{t['journalism.reel_title']}</h2>
          </div>

          {videos.length === 0 ? (
            <p className="py-20 text-center text-muted-foreground">{t['journalism.empty']}</p>
          ) : (
            <div className="grid gap-16">
              {videos.map((v) => (
                <figure key={v.id} id={`video-${v.slug}`} className="scroll-mt-28">
                  <div className="overflow-hidden rounded-sm bg-black shadow-lg">
                    <video
                      className="aspect-video w-full"
                      controls
                      preload="metadata"
                      playsInline
                      poster={`/media/${v.id}/poster.jpg`}
                      src={`/media/${v.id}/web.mp4`}
                    >
                      Your browser cannot play this video.
                    </video>
                  </div>
                  <figcaption className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                      <h3 className="font-serif text-2xl">{v.title}</h3>
                      {v.description && <p className="mt-1 text-muted-foreground">{v.description}</p>}
                    </div>
                    <a href={`/download/${v.slug}`} className="shrink-0 text-sm font-medium hover:underline">
                      Download with watermark
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
