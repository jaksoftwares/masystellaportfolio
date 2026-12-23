import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Award, BookOpen, Camera, GraduationCap, Palette, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/lib/site';
import { getSettings } from '@/lib/data/content';
import { getSiteImageSrc } from '@/lib/site-images';
import { getSiteText, lines, parts } from '@/lib/site-text';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About',
  description: `About ${siteConfig.artistName}: self-taught pencil artist and journalist trained at KIPS College and ICM.`,
};

const AREA_ICONS = [Palette, Sparkles, BookOpen, Camera];

export default async function AboutPage() {
  const [t, settings, photoSrc] = await Promise.all([
    getSiteText(),
    getSettings().catch(() => ({} as Record<string, string>)),
    getSiteImageSrc('about'),
  ]);

  const areas = lines(t['about.areas']).map(parts);
  const education = lines(t['about.education']).map(parts);
  const achievements = lines(t['about.achievements']);

  return (
    <>
      <section className="container pt-14 md:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="eyebrow">About</p>
            <h1 className="mt-4 text-6xl leading-[1] md:text-7xl">MaryStella Knight</h1>
            <p className="mt-3 font-serif text-2xl italic text-accent">Stella Arts</p>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
              <p>{t['about.bio_1']}</p>
              <p>{t['about.bio_2']}</p>
            </div>
          </div>

          <figure className="lg:col-span-6">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-muted shadow-xl">
              <Image
                src={photoSrc}
                alt={`${siteConfig.artistName}, artist and journalist`}
                fill
                unoptimized={photoSrc.startsWith('/site-image/')}
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
          </figure>
        </div>
      </section>

      {areas.length > 0 && (
        <section className="section">
          <div className="container">
            <p className="eyebrow">Expertise</p>
            <h2 className="mt-3 text-4xl md:text-5xl">Areas of practice</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {areas.map(([title, text], i) => {
                const Icon = AREA_ICONS[i % AREA_ICONS.length];
                return (
                  <div key={`${title}-${i}`} className="rounded-sm border border-border bg-card p-7">
                    <Icon className="h-6 w-6 text-accent" aria-hidden />
                    <h3 className="mt-5 text-2xl">{title}</h3>
                    <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="section bg-secondary/60">
          <div className="container">
            <p className="eyebrow">Education & training</p>
            <h2 className="mt-3 text-4xl md:text-5xl">Credentials</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {education.map(([institution, credential, text], i) => (
                <div key={`${institution}-${i}`} className="rounded-sm bg-card p-8 shadow-sm">
                  <GraduationCap className="h-8 w-8 text-foreground" aria-hidden />
                  <h3 className="mt-6 text-2xl">{institution}</h3>
                  <p className="mt-2 font-medium">{credential}</p>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container grid gap-12 rounded-sm bg-primary p-10 text-primary-foreground md:p-16 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow !text-primary-foreground/60">My approach</p>
            <h2 className="mt-4 text-4xl md:text-5xl">{t['about.approach_title']}</h2>
            <p className="mt-6 leading-relaxed text-primary-foreground/75">{t['about.approach_1']}</p>
            <p className="mt-5 leading-relaxed text-primary-foreground/75">{t['about.approach_2']}</p>
          </div>
          {achievements.length > 0 && (
            <div>
              <h3 className="flex items-center gap-2 font-serif text-2xl">
                <Award className="h-6 w-6" aria-hidden />
                Achievements
              </h3>
              <ul className="mt-6 space-y-4">
                {achievements.map((a) => (
                  <li key={a} className="flex gap-3 text-primary-foreground/85">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className="container pb-12 text-center">
        <p className="font-serif text-3xl">{t['about.cta_title']}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="h-12 px-7">
            <Link href="/contact">Get in touch</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 px-7">
            <Link href="/work">See the work</Link>
          </Button>
        </div>
        {settings.location && <p className="mt-6 text-sm text-muted-foreground">Based in {settings.location}</p>}
      </section>
    </>
  );
}
