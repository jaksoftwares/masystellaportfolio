import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ReplyForm } from './reply-form';
import { setStatus } from '../actions';
import { getInquiry, listInquiryMessages, setInquiryStatus } from '@/lib/data/inquiries';
import { formatDate } from '@/lib/format';
import { mailConfigured } from '@/lib/mail';
import { panelClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) notFound();

  const inquiry = await getInquiry(id);
  if (!inquiry) notFound();

  // Opening a new enquiry marks it as read.
  if (inquiry.status === 'new') {
    await setInquiryStatus(id, 'read');
    inquiry.status = 'read';
  }

  const thread = await listInquiryMessages(id);
  const configured = mailConfigured();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/inquiries" className="text-sm text-muted-foreground hover:text-foreground">← Inbox</Link>
          <h1 className="mt-3 text-4xl">{inquiry.subject}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            From {inquiry.name} · {formatDate(inquiry.created_at)} · status{' '}
            <span className="capitalize text-foreground">{inquiry.status}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(['read', 'new', 'archived'] as const).map((status) => (
            <form key={status} action={setStatus}>
              <input type="hidden" name="id" value={inquiry.id} />
              <input type="hidden" name="status" value={status} />
              <Button type="submit" variant="outline" size="sm" className={cn(inquiry.status === status && 'border-foreground')}>
                Mark {status}
              </Button>
            </form>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <section className={panelClass}>
            <h2 className="eyebrow mb-4">Brief</h2>
            <p className="whitespace-pre-line leading-relaxed">{inquiry.message}</p>
          </section>

          <section className={panelClass}>
            <h2 className="eyebrow mb-4">Conversation</h2>
            <ol className="space-y-5">
              {thread.map((m) => (
                <li key={m.id} className={cn('rounded-sm p-4', m.direction === 'out' ? 'ml-8 bg-secondary' : 'mr-8 bg-muted/60')}>
                  <p className="text-xs text-muted-foreground">
                    {m.direction === 'out' ? 'Studio reply' : inquiry.name} · {formatDate(m.created_at)}
                  </p>
                  {m.subject && m.direction === 'out' && <p className="mt-1 text-sm font-medium">{m.subject}</p>}
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{m.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={panelClass}>
            <h2 className="eyebrow mb-4">Reply</h2>
            {!configured && (
              <p className="mb-4 rounded-sm bg-accent/10 px-4 py-3 text-sm">
                Email sending is not configured on this server yet, so replies cannot be sent from here.
              </p>
            )}
            <ReplyForm
              inquiryId={inquiry.id}
              defaultSubject={`Re: ${inquiry.subject}`}
              to={inquiry.email}
              disabled={!configured}
            />
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <section className={panelClass}>
            <h2 className="eyebrow mb-4">Contact</h2>
            <dl className="space-y-3 text-sm">
              <Row label="Name" value={inquiry.name} />
              <Row label="Email" value={<a className="underline" href={`mailto:${inquiry.email}`}>{inquiry.email}</a>} />
              {inquiry.phone && <Row label="Phone" value={inquiry.phone} />}
              <Row label="Service" value={inquiry.service_title ?? 'Not specified'} />
              {inquiry.artwork_id && (
                <Row
                  label="About work"
                  value={
                    <Link className="underline" href={`/admin/artworks/${inquiry.artwork_id}`}>
                      {inquiry.artwork_title}
                    </Link>
                  }
                />
              )}
              <Row label="Budget" value={inquiry.budget || 'Not given'} />
              <Row label="Timeline" value={inquiry.timeline || 'Not given'} />
            </dl>
          </section>

          <section className={panelClass}>
            <h2 className="eyebrow mb-4">Reference files</h2>
            {inquiry.attachments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No files were attached.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {inquiry.attachments.map((file, index) => (
                  <li key={file.stored}>
                    <a className="underline" href={`/admin/inquiries/${inquiry.id}/files/${index}`}>
                      {file.name}
                    </a>
                    <span className="ml-2 text-xs text-muted-foreground">{Math.round(file.size / 1024)} KB</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="col-span-2 break-words">{value}</dd>
    </div>
  );
}
