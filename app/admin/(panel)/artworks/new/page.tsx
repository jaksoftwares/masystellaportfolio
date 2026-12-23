import Link from 'next/link';
import { ArtworkForm } from '@/components/admin/artwork-form';
import { panelClass } from '@/components/admin/field';
import { listCollections } from '@/lib/data/artworks';
import { createArtwork } from '../actions';

export const dynamic = 'force-dynamic';

export default async function NewArtworkPage() {
  const collections = await listCollections();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <Link href="/admin/artworks" className="text-sm text-muted-foreground hover:text-foreground">← Back to work</Link>
        <h1 className="mt-3 text-4xl">Upload work</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The file is processed into watermarked web versions. Originals are stored privately and are never published.
          Choose <strong>Published</strong> to show it on the website straight away.
        </p>
      </div>
      <div className={panelClass}>
        <ArtworkForm
          action={createArtwork}
          collections={collections}
          values={{ availability: 'not_for_sale', published: '' }}
          isVideo={false}
          requireFile
          submitLabel="Upload and save"
        />
      </div>
    </div>
  );
}
