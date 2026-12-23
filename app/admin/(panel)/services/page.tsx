import { ConfirmSubmit } from '@/components/admin/confirm-submit';
import { ServiceEditor } from '@/components/admin/service-editor';
import { listAllServices } from '@/lib/data/content';
import { removeService } from './actions';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
  const services = await listAllServices();

  return (
    <div className="space-y-12">
      <div>
        <p className="eyebrow">Services</p>
        <h1 className="mt-2 text-4xl">Services & pricing</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Prices are shown in KSh and USD. Leave a currency blank to hide it. Changes appear on the Services page
          and on the enquiry form immediately.
        </p>
      </div>

      {services.map((s) => (
        <section key={s.id} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">{s.title}</h2>
            <form action={removeService}>
              <input type="hidden" name="id" value={s.id} />
              <ConfirmSubmit
                message={`Delete the service “${s.title}”? Existing enquiries keep their record.`}
                className="rounded-sm border border-destructive/50 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/5"
              >
                Delete
              </ConfirmSubmit>
            </form>
          </div>
          <ServiceEditor
            id={s.id}
            defaults={{
              slug: s.slug,
              title: s.title,
              summary: s.summary,
              description: s.description,
              price_ksh: s.price_ksh === null ? '' : String(s.price_ksh),
              price_usd: s.price_usd === null ? '' : String(s.price_usd),
              price_note: s.price_note,
              turnaround: s.turnaround,
              includes: s.includes.join('\n'),
              position: String(s.position),
              active: s.active,
            }}
          />
        </section>
      ))}

      <section className="space-y-3 border-t border-border pt-12">
        <h2 className="font-serif text-2xl">Add a service</h2>
        <ServiceEditor
          id={null}
          defaults={{
            slug: '',
            title: '',
            summary: '',
            description: '',
            price_ksh: '',
            price_usd: '',
            price_note: 'Starting from',
            turnaround: '',
            includes: '',
            position: String(services.length + 1),
            active: true,
          }}
        />
      </section>
    </div>
  );
}
