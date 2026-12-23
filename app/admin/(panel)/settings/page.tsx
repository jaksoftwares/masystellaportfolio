import { AdminField, panelClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSettings } from '@/lib/data/content';
import { env } from '@/lib/env';
import { mailConfigured } from '@/lib/mail';
import { saveSettingsAction } from './actions';

export const dynamic = 'force-dynamic';

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div>
        <p className="eyebrow">Settings</p>
        <h1 className="mt-2 text-4xl">Contact & studio details</h1>
        <p className="mt-2 text-sm text-muted-foreground">These appear on the Contact page and in the website footer. The phone number and email are set on the server.</p>
      </div>

      {saved && <p role="status" className="rounded-sm bg-emerald-50 px-4 py-3 text-sm text-emerald-900">Settings saved.</p>}

      <form action={saveSettingsAction} className={`${panelClass} space-y-6`}>
        <div className="grid gap-6 md:grid-cols-2">
          <AdminField id="location" label="Location">
            <Input id="location" name="location" defaultValue={settings.location ?? ''} />
          </AdminField>
        </div>
        <AdminField id="opening_hours" label="Studio hours">
          <Input id="opening_hours" name="opening_hours" defaultValue={settings.opening_hours ?? ''} />
        </AdminField>
        <AdminField id="response_time" label="Typical response time" hint="Shown to visitors and in the automatic confirmation email.">
          <Input id="response_time" name="response_time" defaultValue={settings.response_time ?? ''} />
        </AdminField>
        <div className="flex justify-end border-t border-border pt-5">
          <Button type="submit">Save settings</Button>
        </div>
      </form>

      <section className={`${panelClass} space-y-3 text-sm`}>
        <h2 className="font-serif text-2xl">Email & server</h2>
        <p className="text-muted-foreground">
          The email and phone number are set on the server, so they stay the same everywhere.
        </p>
        <ul className="space-y-1">
          <li>Email: <span className="font-medium">{env.contactEmail || 'not set (CONTACT_EMAIL)'}</span></li>
          <li>
            Email sending:{' '}
            <span className="font-medium">{mailConfigured() ? 'connected (Resend)' : 'not configured (RESEND_API_KEY, MAIL_FROM)'}</span>
          </li>
          <li>Site address: <span className="font-medium">{env.siteUrl}</span></li>
        </ul>
      </section>
    </div>
  );
}
