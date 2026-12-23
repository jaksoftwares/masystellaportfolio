import { createReadStream, promises as fs } from 'node:fs';
import { Readable } from 'node:stream';
import { getAdmin } from '@/lib/auth';
import { getInquiry } from '@/lib/data/inquiries';
import { originalsRoot, safeJoin } from '@/lib/media/storage';

export const dynamic = 'force-dynamic';

/** Private reference files from enquiries. Admins only; never cached. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; index: string }> }) {
  if (!(await getAdmin())) return new Response('Unauthorised', { status: 401 });

  const { id: rawId, index: rawIndex } = await params;
  const id = Number(rawId);
  const index = Number(rawIndex);
  const inquiry = Number.isInteger(id) ? await getInquiry(id) : null;
  const file = inquiry?.attachments[index];
  if (!file) return new Response('Not found', { status: 404 });

  const full = safeJoin(originalsRoot(), file.stored);
  let size: number;
  try {
    size = (await fs.stat(full)).size;
  } catch {
    return new Response('Not found', { status: 404 });
  }

  const safeName = file.name.replace(/"/g, '');
  return new Response(Readable.toWeb(createReadStream(full)) as ReadableStream, {
    headers: {
      'Content-Type': file.mime,
      'Content-Length': String(size),
      'Content-Disposition': `attachment; filename="${safeName}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
