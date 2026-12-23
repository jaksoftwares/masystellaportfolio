import Link from 'next/link';
import { requireAdmin, destroySession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

const NAV = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/inquiries', label: 'Enquiries' },
  { href: '/admin/artworks', label: 'Work' },
  { href: '/admin/collections', label: 'Collections' },
  { href: '/admin/services', label: 'Services' },
  { href: '/admin/testimonials', label: 'Testimonials' },
  { href: '/admin/content', label: 'Website text' },
  { href: '/admin/settings', label: 'Settings' },
];

async function signOut() {
  'use server';
  await destroySession();
  redirect('/admin/login');
}

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b border-border bg-card">
        <div className="container flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-8">
            <Link href="/admin" className="font-serif text-xl font-semibold">
              Stella Arts <span className="font-sans text-xs font-normal text-muted-foreground">admin</span>
            </Link>
            <nav aria-label="Admin" className="flex flex-wrap gap-1 text-sm">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="rounded-sm px-3 py-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" target="_blank" className="text-muted-foreground hover:text-foreground">
              View site ↗
            </Link>
            <span className="hidden text-muted-foreground md:inline">{admin.email}</span>
            <form action={signOut}>
              <button type="submit" className="rounded-sm border border-border px-3 py-1.5 hover:bg-secondary">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="container py-10">{children}</main>
    </div>
  );
}
