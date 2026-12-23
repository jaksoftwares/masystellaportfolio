'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { siteConfig } from '@/lib/site';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/work', label: 'Work' },
  { href: '/services', label: 'Services' },
  { href: '/journalism', label: 'Journalism & Video' },
  { href: '/about', label: 'About' },
];

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="container flex min-h-16 items-center justify-between gap-6 py-3">
        <Link href="/" className="group flex items-baseline gap-2" onClick={() => setOpen(false)}>
          <span className="font-serif text-2xl font-semibold leading-none tracking-tight">
            Stella Arts
          </span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            by {siteConfig.artistName}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'rounded-sm px-3 py-2 text-sm transition-colors',
                isActive(item.href)
                  ? 'text-foreground underline decoration-accent decoration-2 underline-offset-8'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/contact"
            className="ml-3 rounded-sm bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Contact
          </Link>
        </nav>

        <button
          type="button"
          className="rounded-sm p-2 text-foreground md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="block h-0.5 w-6 bg-current transition-transform" style={{ transform: open ? 'translateY(6px) rotate(45deg)' : undefined }} />
          <span className="mt-1.5 block h-0.5 w-6 bg-current" style={{ opacity: open ? 0 : 1 }} />
          <span className="mt-1.5 block h-0.5 w-6 bg-current transition-transform" style={{ transform: open ? 'translateY(-6px) rotate(-45deg)' : undefined }} />
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-border bg-background md:hidden">
          <div className="container flex flex-col py-3">
            {[...LINKS, { href: '/contact', label: 'Contact' }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  'rounded-sm px-2 py-3 text-base',
                  isActive(item.href) ? 'font-medium text-foreground' : 'text-muted-foreground'
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
