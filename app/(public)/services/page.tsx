import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CurrencySwitch } from '@/components/currency-switch';
import { listActiveServices } from '@/lib/data/content';
import { formatPrice } from '@/lib/format';
import { getCurrency } from '@/lib/currency';
import { getSiteText, lines, parts } from '@/lib/site-text';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Services & Pricing',
  description: 'Pencil portraits, landscapes and nature drawings, plus camera, video and photography. Prices in KSh and USD.',
};

export default async function ServicesPage() {
  const [t, services, currency] = await Promise.all([getSiteText(), listActiveServices(), getCurrency()]);
  const process = lines(t['services.process']).map(parts);
  const faqs = lines(t['services.faq']).map(parts);

  return (
    <>
      <section className="container pt-14 md:pt-20">
        <p className="eyebrow">Services & pricing</p>
        <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] md:text-7xl">Services and prices</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t['services.intro']}</p>
        <div className="mt-6">
          <CurrencySwitch current={currency} />
        </div>
      </section>

      <section className="section pt-14">
        <div className="container grid gap-6 lg:grid-cols-2">
          {services.map((s) => {
            const price = formatPrice(s.price_ksh, s.price_usd, currency);
            return (
              <article key={s.id} className="flex flex-col rounded-sm border border-border bg-card p-8 md:p-10">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <h2 className="text-3xl">{s.title}</h2>
                  {s.turnaround && <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs">{s.turnaround}</span>}
                </div>
                <p className="mt-3 leading-relaxed text-muted-foreground">{s.description || s.summary}</p>

                <div className="mt-8">
                  <p className="font-serif text-3xl">{price || 'Custom quote'}</p>
                  {s.price_note && <p className="mt-1 text-sm text-muted-foreground">{s.price_note}</p>}
                </div>

                {s.includes.length > 0 && (
                  <div className="mt-8 border-t border-border pt-6">
                    <p className="eyebrow mb-4">Included</p>
                    <ul className="space-y-3">
                      {s.includes.map((item) => (
                        <li key={item} className="flex gap-3">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-auto pt-8">
                  <Button asChild size="lg" className="h-12 w-full">
                    <Link href={`/contact?service=${s.slug}`}>Request this service</Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {process.length > 0 && (
        <section className="section bg-secondary/60">
          <div className="container grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">Process</p>
              <h2 className="mt-3 text-4xl md:text-5xl">{t['services.process_title']}</h2>
            </div>
            <ol className="grid gap-8 sm:grid-cols-2 lg:col-span-8">
              {process.map(([title, text], i) => (
                <li key={`${title}-${i}`} className="border-t border-foreground/20 pt-6">
                  <span className="font-serif text-3xl text-accent">0{i + 1}</span>
                  <h3 className="mt-3 text-xl">{title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="section">
          <div className="container grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">Questions</p>
              <h2 className="mt-3 text-4xl md:text-5xl">{t['services.faq_title']}</h2>
            </div>
            <dl className="divide-y divide-border border-y border-border lg:col-span-8">
              {faqs.map(([q, a], i) => (
                <div key={`${q}-${i}`} className="py-7">
                  <dt className="font-serif text-2xl">{q}</dt>
                  <dd className="mt-3 leading-relaxed text-muted-foreground">{a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section className="container pb-10">
        <div className="rounded-sm bg-primary px-8 py-14 text-center text-primary-foreground md:px-16">
          <h2 className="text-4xl">{t['services.cta_title']}</h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-foreground/75">{t['services.cta_text']}</p>
          <div className="mt-8">
            <Button asChild size="lg" variant="secondary" className="h-12 px-7">
              <Link href="/contact">Send a message</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
