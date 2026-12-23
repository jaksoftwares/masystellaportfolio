import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArtworkForm } from '@/components/admin/artwork-form';
import { ConfirmSubmit } from '@/components/admin/confirm-submit';
import { panelClass } from '@/components/admin/field';
import { getArtworkById, listCollections } from '@/lib/data/artworks';
import { deleteArtworkAction, updateArtworkAction } from '../actions';

export const dynamic = 'force-dynamic';

export default async function EditArtworkPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { id: rawId } = await params;
  const { created } = await searchParams;
  const id = Number(rawId);
  if (!Number.isInteger(id)) notFound();

  const [artwork, collections] = await Promise.all([getArtworkById(id), listCollections()]);
  if (!artwork) notFound();

  const isVideo = artwork.kind === 'video';
  const ratio = artwork.width && artwork.height ? artwork.width / artwork.height : 4 / 5;

  const values: Record<string, string> = {
    title: artwork.title,
    slug: artwork.slug,
    description: artwork.description,
    collection_id: artwork.collection_id ? String(artwork.collection_id) : '',
    medium: artwork.medium,
    year: artwork.year,
    dimensions: artwork.dimensions,
    availability: artwork.availability,
    price_ksh: artwork.price_ksh === null ? '' : String(artwork.price_ksh),
    price_usd: artwork.price_usd === null ? '' : String(artwork.price_usd),
    alt_text: artwork.alt_text,
    position: String(artwork.position),
    published: artwork.published ? 'on' : '',
    featured: artwork.featured ? 'on' : '',
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <Link href="/admin/artworks" className="text-sm text-muted-foreground hover:text-foreground">← Back to work</Link>
        <h1 className="mt-3 text-4xl">{artwork.title}</h1>
        {created && (
          <p role="status" className="mt-3 rounded-sm bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Uploaded and processed. Review the details, then publish when you are happy with it.
          </p>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <div className={`${panelClass} space-y-4`}>
            <div className="relative overflow-hidden rounded-sm bg-muted" style={{ aspectRatio: String(ratio) }}>
              <Image
                src={isVideo ? `/media/${artwork.id}/poster.jpg` : `/media/${artwork.id}/card.webp`}
                alt=""
                fill
                unoptimized
                sizes="(min-width: 1024px) 30vw, 100vw"
                className="object-contain"
              />
            </div>
            <dl className="space-y-1 text-xs text-muted-foreground">
              <div>Type: {isVideo ? 'Video' : 'Image'}{artwork.width && ` · ${artwork.width} × ${artwork.height} px`}</div>
              <div>Web address: /work/{artwork.slug}</div>
              <div>Added: {new Date(artwork.created_at).toLocaleDateString('en-GB')}</div>
            </dl>
            {!isVideo && (
              <a href={`/work/${artwork.slug}`} target="_blank" className="inline-block text-sm underline">View public page ↗</a>
            )}
          </div>

          <div className={`${panelClass} mt-6 space-y-3`}>
            <p className="text-sm font-medium">Delete this work</p>
            <p className="text-xs text-muted-foreground">Removes the work, its watermarked copies and the private original. This cannot be undone.</p>
            <form action={deleteArtworkAction.bind(null, artwork.id)}>
              <ConfirmSubmit
                message={`Delete “${artwork.title}” permanently?`}
                className="rounded-sm border border-destructive/50 px-4 py-2 text-sm text-destructive hover:bg-destructive/5"
              >
                Delete work
              </ConfirmSubmit>
            </form>
          </div>
        </aside>

        <div className={`${panelClass} lg:col-span-8`}>
          <ArtworkForm
            action={updateArtworkAction.bind(null, artwork.id)}
            collections={collections}
            values={values}
            isVideo={isVideo}
            requireFile={false}
            submitLabel="Save changes"
          />
        </div>
      </div>
    </div>
  );
}
