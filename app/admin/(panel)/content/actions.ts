'use server';

import { redirect } from 'next/navigation';
import sharp from 'sharp';
import { requireAdmin } from '@/lib/auth';
import { removeSiteImage, saveSiteImage, isSiteImageName } from '@/lib/site-images';
import { saveSiteText, TEXT_FIELDS } from '@/lib/site-text';

const MAX_PHOTO_BYTES = 25 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function photoError(message: string): never {
  redirect(`/admin/content?error=${encodeURIComponent(message)}#photos`);
}

export async function saveSiteTextAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const values = Object.fromEntries(TEXT_FIELDS.map((f) => [f.key, String(formData.get(f.key) ?? '')]));
  await saveSiteText(values);
  redirect('/admin/content?saved=text');
}

export async function uploadSiteImageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const name = String(formData.get('name') ?? '');
  if (!isSiteImageName(name)) photoError('Unknown photo.');

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) photoError('Choose a photo first.');
  if (!PHOTO_TYPES.includes(file.type)) photoError('Use a JPG, PNG or WebP photo.');
  if (file.size > MAX_PHOTO_BYTES) photoError('The photo is larger than 25 MB.');

  let jpeg: Buffer;
  try {
    // Re-encoding strips camera metadata and keeps the file a sensible size for the web.
    jpeg = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 86, mozjpeg: true })
      .toBuffer();
  } catch {
    photoError('That photo could not be read. Try a different file.');
  }

  await saveSiteImage(name, jpeg);
  redirect('/admin/content?saved=photo#photos');
}

export async function resetSiteImageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const name = String(formData.get('name') ?? '');
  if (isSiteImageName(name)) await removeSiteImage(name);
  redirect('/admin/content?saved=reset#photos');
}
