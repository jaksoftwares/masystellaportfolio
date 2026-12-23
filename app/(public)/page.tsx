import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Camera, Pencil, Newspaper, Star } from 'lucide-react';
import { ArtworkCard } from '@/components/artwork-card';
import { Button } from '@/components/ui/button';
import { listFeaturedArtworks, listPublishedCollections } from '@/lib/data/artworks';
import { listActiveServices, listPublishedTestimonials } from '@/lib/data/content';
import { formatPrice } from '@/lib/format';
import { getCurrency } from '@/lib/currency';
import { getSiteImageSrc } from '@/lib/site-images';
import { getSiteText, lines, parts } from '@/lib/site-text';
import { siteConfig } from '@/lib/site';

export const dynamic = 'force-dynamic';

const DISCIPLINE_ICONS = [Pencil, Camera, Newspaper];
const DISCIPLINE_LINKS = ['/work', '/journalism', '/about'];

export default async function HomePage() {
  const [t, heroSrc, currency, featured, collections, testimonials, services] = await Promise.all([
    getSiteText(),
    getSiteImageSrc('hero'),
    getCurrency(),
    listFeaturedArtworks(6),
    listPublishedCollections(),
    listPublishedTestimonials(3),
    listActiveServices(),
  ]);

  const stats = lines(t['home.stats']).map(parts);
  const disciplines = lines(t['home.disciplines']).map(parts);
  const process = lines(t['home.process']).map(parts);

  return (
    <>
      {/* Hero */}
      <section className="container pt-12 md:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">{t['home.eyebrow']}</p>
            <h1 className="mt-5 text-5xl leading-[1.02] md:text-7xl">
              {t['home.title']}
              <span className="mt-2 block italic text-accent">{t['home.title_accent']}</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">{t['home.intro']}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 px-7">
                <Link href="/work">{t['home.cta_primary']}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-7">
                <Link href="/contact">{t['home.cta_secondary']}</Link>
              </Button>
            </div>

            {stats.length > 0 && (
              <dl className="mt-14 grid max-w-xl grid-cols-1 gap-6 border-t border-border pt-8 sm:grid-cols-3">
                {stats.map(([value, label], i) => (
                  <div key={i}>
                    <dt className="sr-only">{label}</dt>
                    <dd className="font-serif text-4xl">{value}</dd>
                    <dd className="mt-1 text-sm text-muted-foreground">{label}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="lg:col-span-5">
            <figure className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-muted shadow-xl">
                <Image
                  src={heroSrc}
                  alt={`${siteConfig.artistName}, artist and journalist`}
                  fill
                  priority
                  unoptimized={heroSrc.startsWith('/site-image/')}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 text-xs text-muted-foreground">
                {siteConfig.artistName} · {siteConfig.name}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Disciplines */}
      <section className="section">
        <div className="container grid gap-6 md:grid-cols-3">
          {disciplines.map(([title, text, cta], i) => {
            const Icon = DISCIPLINE_ICONS[i % DISCIPLINE_ICONS.length];
            return (
              <Link
                key={title}
                href={DISCIPLINE_LINKS[i % DISCIPLINE_LINKS.length]}
                className="group flex flex-col rounded-sm border border-border bg-card p-8 transition-colors hover:border-foreground/30"
              >
                <Icon className="h-7 w-7 text-accent" aria-hidden />
                <h2 className="mt-6 text-3xl">{title}</h2>
                <p className="mt-3 flex-1 leading-relaxed text-muted-foreground">{text}</p>
                <span className="mt-6 inline-flex items-center text-sm font-medium">
                  {cta}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Selected work */}
      {featured.length > 0 && (
        <section className="section pt-0">
          <div className="container">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Selected work</p>
                <h2 className="mt-3 text-4xl md:text-5xl">{t['home.selected_title']}</h2>
              </div>
              <Link href="/work" className="inline-flex items-center text-sm font-medium hover:underline">
                All work <ArrowRight className="ml-1 h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((artwork) => (
                <ArtworkCard key={artwork.id} artwork={artwork} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Collections */}
      {collections.length > 0 && (
        <section className="section bg-secondary/60">
          <div className="container">
            <p className="eyebrow">Collections</p>
            <h2 className="mt-3 text-4xl md:text-5xl">{t['home.collections_title']}</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {collections.map((c) => (
                <Link key={c.id} href={`/work?c=${c.slug}`} className="group relative block overflow-hidden rounded-sm bg-muted">
                  <div className="relative aspect-[4/3]">
                    {c.cover_id ? (
                      <Image
                        src={`/media/${c.cover_id}/card.webp`}
                        alt={c.title}
                        fill
                        unoptimized
                        sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <h3 className="font-serif text-2xl">{c.title}</h3>
                    <p className="mt-1 text-sm text-white/80">
                      {c.work_count} {c.work_count === 1 ? 'work' : 'works'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Process */}
      {process.length > 0 && (
        <section className="section">
          <div className="container grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">How it works</p>
              <h2 className="mt-3 text-4xl md:text-5xl">{t['home.process_title']}</h2>
              <p className="mt-5 leading-relaxed text-muted-foreground">{t['home.process_intro']}</p>
            </div>
            <ol className="grid gap-8 sm:grid-cols-2 lg:col-span-8">
              {process.map(([title, text], i) => (
                <li key={`${title}-${i}`} className="border-t border-border pt-6">
                  <span className="font-serif text-3xl text-accent">0{i + 1}</span>
                  <h3 className="mt-3 text-xl">{title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Services teaser */}
      {services.length > 0 && (
        <section className="section pt-0">
          <div className="container">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Services</p>
                <h2 className="mt-3 text-4xl md:text-5xl">{t['home.services_title']}</h2>
              </div>
              <Link href="/services" className="inline-flex items-center text-sm font-medium hover:underline">
                Services & pricing <ArrowRight className="ml-1 h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="divide-y divide-border border-y border-border">
              {services.map((s) => (
                <div key={s.id} className="grid gap-2 py-6 md:grid-cols-12 md:items-baseline md:gap-6">
                  <h3 className="font-serif text-2xl md:col-span-5">{s.title}</h3>
                  <p className="text-muted-foreground md:col-span-4">{s.summary}</p>
                  <p className="text-sm font-medium md:col-span-3 md:text-right">
                    {formatPrice(s.price_ksh, s.price_usd, currency) || s.price_note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="section bg-secondary/60">
          <div className="container">
            <p className="eyebrow">Clients</p>
            <h2 className="mt-3 text-4xl md:text-5xl">{t['home.clients_title']}</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {testimonials.map((item) => (
                <figure key={item.id} className="flex flex-col rounded-sm bg-card p-8 shadow-sm">
                  <div className="flex gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-accent text-accent" aria-hidden />
                    ))}
                  </div>
                  <blockquote className="mt-5 flex-1 font-serif text-xl leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-6 text-sm">
                    <span className="font-semibold">{item.client_name}</span>
                    {item.client_role && <span className="block text-muted-foreground">{item.client_role}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="container pb-8">
        <div className="rounded-sm bg-primary px-8 py-14 text-center text-primary-foreground md:px-16 md:py-20">
          <p className="eyebrow !text-primary-foreground/60">Contact</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-4xl md:text-5xl">{t['home.cta_title']}</h2>
          <p className="mx-auto mt-5 max-w-xl text-primary-foreground/75">{t['home.cta_text']}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="secondary" className="h-12 px-7">
              <Link href="/contact">{t['home.cta_primary_button']}</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 border-primary-foreground/40 bg-transparent px-7 text-primary-foreground hover:bg-primary-foreground hover:text-primary">
              <Link href="/services">{t['home.cta_secondary_button']}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
