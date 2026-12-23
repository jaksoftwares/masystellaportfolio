import Image from 'next/image';
import Link from 'next/link';
import { PlayCircle } from 'lucide-react';
import { AVAILABILITY_LABEL } from '@/lib/format';
import type { Artwork } from '@/lib/types';

export function ArtworkCard({ artwork }: { artwork: Artwork }) {
  const isVideo = artwork.kind === 'video';
  const ratio = artwork.width && artwork.height ? artwork.width / artwork.height : 4 / 5;
  const href = isVideo ? `/journalism#video-${artwork.slug}` : `/work/${artwork.slug}`;
  const src = isVideo ? `/media/${artwork.id}/poster.jpg` : `/media/${artwork.id}/thumb.webp`;

  return (
    <article className="group">
      <Link href={href} className="block focus-visible:outline-none">
        <div className="relative overflow-hidden rounded-sm bg-muted shadow-sm ring-1 ring-black/5" style={{ aspectRatio: String(ratio) }}>
          <Image
            src={src}
            alt={artwork.alt_text || artwork.title}
            fill
            unoptimized
            sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
          {isVideo && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/10">
              <PlayCircle className="h-14 w-14 text-white/90 drop-shadow" aria-hidden />
            </span>
          )}
          {artwork.availability === 'sold' && (
            <span className="absolute left-3 top-3 rounded-sm bg-black/70 px-2 py-1 text-xs text-white">Sold</span>
          )}
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h3 className="font-serif text-xl leading-snug group-hover:underline decoration-accent underline-offset-4">
            {artwork.title}
          </h3>
          {artwork.year && <span className="shrink-0 text-xs text-muted-foreground">{artwork.year}</span>}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {artwork.collection_title}
          {artwork.availability !== 'not_for_sale' && (
            <span className="ml-2 text-foreground/70">· {AVAILABILITY_LABEL[artwork.availability]}</span>
          )}
        </p>
      </Link>
    </article>
  );
}
