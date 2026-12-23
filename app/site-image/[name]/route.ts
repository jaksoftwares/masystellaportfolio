import { isSiteImageName, readSiteImage } from '@/lib/site-images';

export const dynamic = 'force-dynamic';

/** Serves the photos uploaded in the admin (home and about pages). */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!isSiteImageName(name)) return new Response('Not found', { status: 404 });

  const data = await readSiteImage(name);
  if (!data) return new Response('Not found', { status: 404 });

  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
