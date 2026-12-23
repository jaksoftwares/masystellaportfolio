import Link from 'next/link';
import { env } from '@/lib/env';
import { siteConfig } from '@/lib/site';
import { getSettings } from '@/lib/data/content';
import { getSiteText } from '@/lib/site-text';

export async function SiteFooter() {
  const year = new Date().getFullYear();
  const [settings, t] = await Promise.all([
    getSettings().catch(() => ({} as Record<string, string>)),
    getSiteText(),
  ]);
  const email = env.contactEmail;
  const phone = env.contactPhone;

  return (
    <footer className="mt-24 bg-primary text-primary-foreground">
      <div className="container grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-serif text-3xl font-semibold">Stella Arts</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed opacity-75">
            {t['footer.blurb']}
          </p>
        </div>

        <div className="md:col-span-3">
          <h2 className="eyebrow !text-primary-foreground/60">Explore</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:underline" href="/work">Work</Link></li>
            <li><Link className="hover:underline" href="/services">Services & pricing</Link></li>
            <li><Link className="hover:underline" href="/journalism">Journalism & video</Link></li>
            <li><Link className="hover:underline" href="/about">About</Link></li>
            <li><Link className="hover:underline" href="/contact">Contact</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h2 className="eyebrow !text-primary-foreground/60">Contact</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {email && (
              <li>
                <a className="hover:underline" href={`mailto:${email}`}>{email}</a>
              </li>
            )}
            {phone && <li>{phone}</li>}
            {settings.location && <li>{settings.location}</li>}
            {settings.opening_hours && <li className="opacity-75">{settings.opening_hours}</li>}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 py-6 text-xs opacity-75 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {siteConfig.artistName}. {t['footer.rights']}
          </p>
          <p>
            Website by{' '}
            <span className="font-medium opacity-100">{siteConfig.builtBy}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
