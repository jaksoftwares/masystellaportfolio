import { createReadStream, promises as fs } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { getArtworkById, getPublishedArtworkById } from '@/lib/data/artworks';
import { getAdmin } from '@/lib/auth';
import { derivedDirFor } from '@/lib/media/storage';

export const dynamic = 'force-dynamic';

/** The only public media names. Anything else is refused. */
const TYPES: Record<string, string> = {
  'thumb.webp': 'image/webp',
  'card.webp': 'image/webp',
  'large.jpg': 'image/jpeg',
  'poster.jpg': 'image/jpeg',
  'web.mp4': 'video/mp4',
};

/**
 * Streams watermarked derivatives for published works only. Supports HTTP
 * Range requests so video can be seeked in the browser.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string; file: string }> }
) {
  const { id: rawId, file } = await params;
  const id = Number(rawId);
  const type = TYPES[file];
  if (!Number.isInteger(id) || id <= 0 || !type) return new Response('Not found', { status: 404 });

  // Published works are public. Drafts are only shown to a signed-in admin (for previews) and never cached.
  const published = await getPublishedArtworkById(id);
  if (!published) {
    const admin = await getAdmin();
    if (!admin || !(await getArtworkById(id))) return new Response('Not found', { status: 404 });
  }

  const full = path.join(derivedDirFor(id), path.basename(file));
  let size: number;
  try {
    size = (await fs.stat(full)).size;
  } catch {
    return new Response('Not found', { status: 404 });
  }

  const headers: Record<string, string> = {
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Cache-Control': published ? 'public, max-age=86400' : 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  };

  const range = req.headers.get('range');
  if (range && type === 'video/mp4') {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    if (match) {
      const start = match[1] === '' ? Math.max(0, size - Number(match[2])) : Number(match[1]);
      const end = match[2] === '' || match[1] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
      if (start > end || start >= size) {
        return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
      }
      const stream = createReadStream(full, { start, end });
      return new Response(Readable.toWeb(stream) as ReadableStream, {
        status: 206,
        headers: {
          ...headers,
          'Content-Range': `bytes ${start}-${end}/${size}`,
          'Content-Length': String(end - start + 1),
        },
      });
    }
  }

  headers['Content-Length'] = String(size);
  return new Response(Readable.toWeb(createReadStream(full)) as ReadableStream, { headers });
}
