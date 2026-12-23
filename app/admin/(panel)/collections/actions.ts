'use server';

import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import {
  collectionSlugTaken,
  deleteCollection,
  insertCollection,
  updateCollection,
} from '@/lib/data/artworks';
import { slugify } from '@/lib/validation/admin';

type Input = {
  title: string;
  slug: string;
  description: string;
  position: number;
  cover_artwork_id: number | null;
};

function readInput(formData: FormData): Input | string {
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim().slice(0, 1000);
  const slug = slugify(String(formData.get('slug') ?? '').trim() || title);
  const positionRaw = String(formData.get('position') ?? '').trim();
  const position = positionRaw === '' ? 0 : Number(positionRaw);
  const coverRaw = String(formData.get('cover_artwork_id') ?? '');
  const cover_artwork_id = coverRaw === '' ? null : Number(coverRaw);

  if (title.length < 2) return 'Add a name for the collection.';
  if (!slug) return 'The web address (slug) needs letters or numbers.';
  if (!Number.isInteger(position)) return 'Position must be a whole number.';
  if (cover_artwork_id !== null && !Number.isInteger(cover_artwork_id)) return 'Choose a valid cover picture.';
  return { title, slug, description, position, cover_artwork_id };
}

export async function createCollectionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const input = readInput(formData);
  if (typeof input === 'string') redirect(`/admin/collections?error=${encodeURIComponent(input)}`);
  if (await collectionSlugTaken(input.slug)) {
    redirect(`/admin/collections?error=${encodeURIComponent('Another collection already uses that web address.')}`);
  }
  await insertCollection(input);
  redirect('/admin/collections?saved=created');
}

export async function updateCollectionAction(id: number, formData: FormData): Promise<void> {
  await requireAdmin();
  const input = readInput(formData);
  if (typeof input === 'string') redirect(`/admin/collections?error=${encodeURIComponent(input)}`);
  if (await collectionSlugTaken(input.slug, id)) {
    redirect(`/admin/collections?error=${encodeURIComponent('Another collection already uses that web address.')}`);
  }
  await updateCollection(id, input);
  redirect('/admin/collections?saved=updated');
}

export async function deleteCollectionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (Number.isInteger(id)) await deleteCollection(id);
  redirect('/admin/collections?saved=deleted');
}
