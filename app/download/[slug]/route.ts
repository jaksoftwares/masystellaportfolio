import { createReadStream, promises as fs } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { getPublishedArtworkBySlug } from '@/lib/data/artworks';
import { derivedDirFor } from '@/lib/media/storage';

export const dynamic = 'force-dynamic';

/**
 * Serves the watermarked derivative only. Originals are never reachable from here.
 * Images download as the 2200px watermarked JPEG; videos as the watermarked MP4.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const artwork = await getPublishedArtworkBySlug(slug);
  if (!artwork) return new Response('Not found', { status: 404 });

  const file = artwork.kind === 'video' ? 'web.mp4' : 'large.jpg';
  const full = path.join(derivedDirFor(artwork.id), file);

  let size: number;
  try {
    size = (await fs.stat(full)).size;
  } catch {
    return new Response('Not found', { status: 404 });
  }

  const extension = artwork.kind === 'video' ? 'mp4' : 'jpg';
  const contentType = artwork.kind === 'video' ? 'video/mp4' : 'image/jpeg';
  const body = Readable.toWeb(createReadStream(full)) as ReadableStream;

  return new Response(body, {
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(size),
      'Content-Disposition': `attachment; filename="stella-arts-${artwork.slug}.${extension}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
