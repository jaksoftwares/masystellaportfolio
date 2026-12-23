import type { MetadataRoute } from 'next';
import { listPublishedArtworks } from '@/lib/data/artworks';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.siteUrl;
  const works = await listPublishedArtworks({ kind: 'image' });
  const staticPages = ['', '/work', '/services', '/journalism', '/about', '/contact'];

  return [
    ...staticPages.map((path) => ({ url: `${base}${path}`, changeFrequency: 'weekly' as const, priority: path === '' ? 1 : 0.7 })),
    ...works.map((w) => ({ url: `${base}/work/${w.slug}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
  ];
}
