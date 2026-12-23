import Image from 'next/image';
import { AdminField, panelClass } from '@/components/admin/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { getSiteImageSrc, hasUploadedSiteImage, SITE_IMAGES, type SiteImageName } from '@/lib/site-images';
import { getStoredText, TEXT_FIELDS } from '@/lib/site-text';
import { resetSiteImageAction, saveSiteTextAction, uploadSiteImageAction } from './actions';

export const dynamic = 'force-dynamic';

const MESSAGES: Record<string, string> = {
  text: 'Text saved.',
  photo: 'Photo saved.',
  reset: 'The standard photo is back in use.',
};

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  const stored = await getStoredText();
  const groups = Array.from(new Set(TEXT_FIELDS.map((f) => f.group)));
  const photos = await Promise.all(
    (Object.keys(SITE_IMAGES) as SiteImageName[]).map(async (name) => ({
      name,
      label: SITE_IMAGES[name].label,
      src: await getSiteImageSrc(name),
      uploaded: await hasUploadedSiteImage(name),
    }))
  );

  return (
    <div className="space-y-12">
      <div>
        <p className="eyebrow">Website text & photos</p>
        <h1 className="mt-2 text-4xl">Website text and photos</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Change the wording and photos on the public pages. Each box shows the standard wording in grey. Leave a box
          empty to use the standard wording again. Blank lines are ignored in lists.
        </p>
      </div>

      {saved && MESSAGES[saved] && (
        <p role="status" className="rounded-sm bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{MESSAGES[saved]}</p>
      )}
      {error && <p role="alert" className="rounded-sm bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}

      <section id="photos" className="space-y-4 scroll-mt-24">
        <h2 className="font-serif text-2xl">Photos</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {photos.map((p) => (
            <div key={p.name} className={`${panelClass} space-y-5`}>
              <h3 className="text-lg font-medium">{p.label}</h3>
              <div className="relative aspect-[4/5] max-h-80 overflow-hidden rounded-sm bg-muted">
                <Image src={p.src} alt="" fill unoptimized sizes="400px" className="object-cover" />
              </div>
              <p className="text-xs text-muted-foreground">
                {p.uploaded ? 'Using a photo you uploaded.' : 'Using the standard photo.'}
              </p>
              <form action={uploadSiteImageAction} className="space-y-3">
                <input type="hidden" name="name" value={p.name} />
                <input
                  type="file"
                  name="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  className="block w-full text-sm file:mr-4 file:rounded-sm file:border-0 file:bg-secondary file:px-4 file:py-2 file:text-sm"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button type="submit" size="sm">Upload photo</Button>
                </div>
              </form>
              {p.uploaded && (
                <form action={resetSiteImageAction}>
                  <input type="hidden" name="name" value={p.name} />
                  <button type="submit" className="text-xs text-muted-foreground underline hover:text-foreground">
                    Use the standard photo instead
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      </section>

      <form action={saveSiteTextAction} className="space-y-12">
        {groups.map((group) => (
          <section key={group} className={`${panelClass} space-y-6`}>
            <h2 className="font-serif text-2xl">{group}</h2>
            {TEXT_FIELDS.filter((f) => f.group === group).map((f) => (
              <AdminField key={f.key} id={f.key} label={f.label} hint={f.hint}>
                {f.multiline ? (
                  <Textarea
                    id={f.key}
                    name={f.key}
                    rows={f.standard.length > 160 || f.standard.includes('\n') ? 5 : 3}
                    defaultValue={stored[f.key] ?? ''}
                    placeholder={f.standard}
                  />
                ) : (
                  <Input id={f.key} name={f.key} defaultValue={stored[f.key] ?? ''} placeholder={f.standard} />
                )}
              </AdminField>
            ))}
          </section>
        ))}
        <div className="sticky bottom-4 flex justify-end">
          <Button type="submit" size="lg" className="shadow-lg">Save all text</Button>
        </div>
      </form>
    </div>
  );
}
