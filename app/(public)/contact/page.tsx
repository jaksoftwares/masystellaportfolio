import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { ContactForm } from '@/components/contact-form';
import { listActiveServices, getSettings } from '@/lib/data/content';
import { getPublishedArtworkBySlug } from '@/lib/data/artworks';
import { getSiteText, lines } from '@/lib/site-text';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Send a request for a drawing or video project, or ask a question.',
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; artwork?: string }>;
}) {
  const { service = '', artwork: artworkSlug = '' } = await searchParams;
  const [t, services, settings, artwork] = await Promise.all([
    getSiteText(),
    listActiveServices(),
    getSettings(),
    artworkSlug ? getPublishedArtworkBySlug(artworkSlug) : Promise.resolve(null),
  ]);
  const brief = lines(t['contact.brief']);

  const email = env.contactEmail;
  const contactItems = [
    email && { icon: Mail, label: 'Email', value: email, href: `mailto:${email}` },
    env.contactPhone && { icon: Phone, label: 'Phone', value: env.contactPhone, href: `tel:${env.contactPhone.replace(/\s/g, '')}` },
    settings.location && { icon: MapPin, label: 'Location', value: settings.location },
    settings.opening_hours && { icon: Clock, label: 'Studio hours', value: settings.opening_hours },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <>
      <section className="container pt-14 md:pt-20">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] md:text-7xl">{t['contact.title']}</h1>
        {artwork && (
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            You are enquiring about{' '}
            <Link href={`/work/${artwork.slug}`} className="font-medium text-foreground underline decoration-accent underline-offset-4">
              {artwork.title}
            </Link>
            . Tell us what you need.
          </p>
        )}
      </section>

      <section className="section">
        <div className="container grid gap-12 lg:grid-cols-12 lg:gap-16">
          <aside className="space-y-10 lg:col-span-4">
            <div>
              <h2 className="text-3xl">{t['contact.get_in_touch_title']}</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                {t['contact.get_in_touch_text']} {settings.response_time && <>We reply within {settings.response_time}.</>}
              </p>
            </div>

            {contactItems.length > 0 && (
              <ul className="space-y-6">
                {contactItems.map((item) => (
                  <li key={item.label} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-secondary">
                      <item.icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <p className="eyebrow">{item.label}</p>
                      {item.href ? (
                        <a href={item.href} className="mt-1 block break-all hover:underline">{item.value}</a>
                      ) : (
                        <p className="mt-1">{item.value}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="rounded-sm border border-border bg-card p-6">
              <h3 className="font-serif text-xl">{t['contact.brief_title']}</h3>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                {brief.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </div>
          </aside>

          <div className="rounded-sm bg-card p-8 shadow-lg ring-1 ring-black/5 md:p-12 lg:col-span-8">
            <ContactForm
              services={services.map((s) => ({ slug: s.slug, title: s.title }))}
              defaultService={service}
              artwork={artwork ? { slug: artwork.slug, title: artwork.title } : null}
            />
          </div>
        </div>
      </section>
    </>
  );
}
