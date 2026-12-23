import { promises as fs } from 'node:fs';
import path from 'node:path';
import { query, queryOne } from '@/lib/db';
import { derivedRoot } from '@/lib/media/storage';

/** Photos the admin can replace. Each has a built-in photo used until one is uploaded. */
export const SITE_IMAGES = {
  hero: { label: 'Home page photo', fallback: '/brand/hero-portrait.jpg' },
  about: { label: 'About page photo', fallback: '/brand/about-portrait.jpg' },
} as const;

export type SiteImageName = keyof typeof SITE_IMAGES;

export function isSiteImageName(value: string): value is SiteImageName {
  return Object.prototype.hasOwnProperty.call(SITE_IMAGES, value);
}

function imageFile(name: SiteImageName): string {
  return path.join(derivedRoot(), 'site', `${name}.jpg`);
}

/** Path the page should use. Uploaded photos get a version number so browsers pick up changes. */
export async function getSiteImageSrc(name: SiteImageName): Promise<string> {
  const row = await queryOne<{ value: string }>('SELECT value FROM site_settings WHERE key = $1', [`image.${name}`]);
  return row?.value ? `/site-image/${name}?v=${encodeURIComponent(row.value)}` : SITE_IMAGES[name].fallback;
}

export async function hasUploadedSiteImage(name: SiteImageName): Promise<boolean> {
  const row = await queryOne<{ value: string }>('SELECT value FROM site_settings WHERE key = $1', [`image.${name}`]);
  return Boolean(row?.value);
}

export async function saveSiteImage(name: SiteImageName, jpeg: Buffer): Promise<void> {
  const file = imageFile(name);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, jpeg);
  await query(
    `INSERT INTO site_settings (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [`image.${name}`, String(Date.now())]
  );
}

export async function removeSiteImage(name: SiteImageName): Promise<void> {
  await query('DELETE FROM site_settings WHERE key = $1', [`image.${name}`]);
  await fs.rm(imageFile(name), { force: true });
}

export async function readSiteImage(name: SiteImageName): Promise<Buffer | null> {
  try {
    return await fs.readFile(imageFile(name));
  } catch {
    return null;
  }
}
