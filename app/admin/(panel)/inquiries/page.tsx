import Link from 'next/link';
import { countInquiriesByStatus, listInquiries } from '@/lib/data/inquiries';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { InquiryStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

const TABS: { value: InquiryStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Open' },
  { value: 'new', label: 'New' },
  { value: 'read', label: 'Read' },
  { value: 'replied', label: 'Replied' },
  { value: 'archived', label: 'Archived' },
];

const STATUS_STYLE: Record<InquiryStatus, string> = {
  new: 'bg-accent/15 text-accent font-semibold',
  read: 'bg-muted text-muted-foreground',
  replied: 'bg-emerald-50 text-emerald-900',
  archived: 'bg-muted text-muted-foreground line-through',
};

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const filter = TABS.some((t) => t.value === status) && status !== 'all' ? (status as InquiryStatus) : undefined;
  const [items, counts] = await Promise.all([listInquiries(filter), countInquiriesByStatus()]);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Enquiries</p>
        <h1 className="mt-2 text-4xl">Inbox</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {counts.new} new · {counts.read} read · {counts.replied} replied
        </p>
      </div>

      <nav aria-label="Filter enquiries" className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = (status ?? 'all') === tab.value;
          const count = tab.value === 'all' ? counts.new + counts.read + counts.replied : counts[tab.value];
          return (
            <Link
              key={tab.value}
              href={tab.value === 'all' ? '/admin/inquiries' : `/admin/inquiries?status=${tab.value}`}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'rounded-full border px-4 py-1.5 text-sm',
                active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-secondary'
              )}
            >
              {tab.label} <span className="opacity-70">{count}</span>
            </Link>
          );
        })}
      </nav>

      <div className="overflow-hidden rounded-sm bg-card shadow-sm ring-1 ring-black/5">
        {items.length === 0 ? (
          <p className="px-6 py-20 text-center text-muted-foreground">No enquiries here yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((i) => (
              <li key={i.id}>
                <Link href={`/admin/inquiries/${i.id}`} className="grid gap-2 px-5 py-4 hover:bg-muted/40 md:grid-cols-12 md:items-center">
                  <div className="md:col-span-3">
                    <p className={cn('font-medium', i.status === 'new' && 'text-foreground')}>{i.name}</p>
                    <p className="text-xs text-muted-foreground">{i.email}</p>
                  </div>
                  <div className="md:col-span-5">
                    <p className="truncate">{i.subject}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {i.service_title ?? 'General enquiry'}
                      {i.artwork_title ? ` · re: ${i.artwork_title}` : ''}
                      {i.attachments.length > 0 ? ` · ${i.attachments.length} file${i.attachments.length > 1 ? 's' : ''}` : ''}
                    </p>
                  </div>
                  <div className="md:col-span-2">
                    <span className={cn('inline-block rounded-full px-2.5 py-0.5 text-xs capitalize', STATUS_STYLE[i.status])}>
                      {i.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground md:col-span-2 md:text-right">{formatDate(i.created_at)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
