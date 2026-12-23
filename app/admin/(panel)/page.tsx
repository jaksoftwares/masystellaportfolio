import Link from 'next/link';
import { countInquiriesByStatus, listInquiries } from '@/lib/data/inquiries';
import { listAllArtworks } from '@/lib/data/artworks';
import { listAllServices, listAllTestimonials } from '@/lib/data/content';
import { formatDate } from '@/lib/format';
import { mailConfigured } from '@/lib/mail';

export const dynamic = 'force-dynamic';

export default async function AdminOverview() {
  const [counts, artworks, services, testimonials, recent] = await Promise.all([
    countInquiriesByStatus(),
    listAllArtworks(),
    listAllServices(),
    listAllTestimonials(),
    listInquiries(),
  ]);

  const stats = [
    { label: 'New enquiries', value: counts.new, href: '/admin/inquiries?status=new' },
    { label: 'Published works', value: artworks.filter((a) => a.published).length, href: '/admin/artworks' },
    { label: 'Drafts', value: artworks.filter((a) => !a.published).length, href: '/admin/artworks' },
    { label: 'Active services', value: services.filter((s) => s.active).length, href: '/admin/services' },
    { label: 'Published testimonials', value: testimonials.filter((t) => t.published).length, href: '/admin/testimonials' },
  ];

  const missingAlt = artworks.filter((a) => a.published && !a.alt_text).length;
  const drafts = artworks.filter((a) => !a.published).length;

  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow">Overview</p>
        <h1 className="mt-2 text-4xl">Good to see you</h1>
      </div>

      {!mailConfigured() && (
        <div role="alert" className="rounded-sm border border-accent/40 bg-accent/10 px-5 py-4 text-sm">
          Email is not connected yet. Enquiries are being saved, but notifications and replies will not be sent until
          the Resend API key and sender address are set on the server.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-sm bg-card p-5 shadow-sm ring-1 ring-black/5 hover:ring-foreground/30">
            <p className="font-serif text-4xl">{s.value}</p>
            <p className="mt-2 text-xs text-muted-foreground">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-sm bg-card p-6 shadow-sm ring-1 ring-black/5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl">Latest enquiries</h2>
            <Link href="/admin/inquiries" className="text-sm underline">All enquiries</Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.slice(0, 6).map((i) => (
                <li key={i.id}>
                  <Link href={`/admin/inquiries/${i.id}`} className="flex items-center justify-between gap-4 py-3 hover:underline">
                    <span className="min-w-0">
                      <span className={`block truncate ${i.status === 'new' ? 'font-semibold' : ''}`}>{i.subject}</span>
                      <span className="block truncate text-xs text-muted-foreground">{i.name}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatDate(i.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-4 rounded-sm bg-card p-6 shadow-sm ring-1 ring-black/5 lg:col-span-5">
          <h2 className="font-serif text-2xl">Checks</h2>
          <ul className="space-y-3 text-sm">
            <li>{drafts === 0 ? '✓ No drafts waiting' : `• ${drafts} draft ${drafts === 1 ? 'work' : 'works'} not yet on the site`}</li>
            <li>{missingAlt === 0 ? '✓ Every published work has a description for screen readers' : `• ${missingAlt} published work(s) missing an image description`}</li>
            <li>{counts.new === 0 ? '✓ No unread enquiries' : `• ${counts.new} new enquiry(ies) to read`}</li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link href="/admin/artworks/new" className="rounded-sm bg-primary px-4 py-2 text-sm text-primary-foreground">Upload work</Link>
            <Link href="/admin/settings" className="rounded-sm border border-border px-4 py-2 text-sm hover:bg-secondary">Edit contact details</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
