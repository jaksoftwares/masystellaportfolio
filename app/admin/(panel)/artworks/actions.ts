'use server';

import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import {
  deleteArtwork,
  getArtworkById,
  insertArtwork,
  nextArtworkPosition,
  setArtworkFlag,
  updateArtwork,
  type ArtworkInput,
} from '@/lib/data/artworks';
import { query, queryOne } from '@/lib/db';
import { processImage, processVideo, removeDerivatives } from '@/lib/media/process';
import {
  IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  VIDEO_MIME_TYPES,
  originalsRoot,
  removeOriginal,
  safeJoin,
  saveOriginal,
} from '@/lib/media/storage';
import {
  artworkSchema,
  fieldErrorsFrom,
  readArtworkForm,
  slugify,
  type FormState,
} from '@/lib/validation/admin';

type ParsedArtwork = ReturnType<typeof artworkSchema.parse>;

/** Returns `base`, or `base-2`, `base-3`… if another work already uses it. */
async function uniqueSlug(base: string, excludeId?: number): Promise<string> {
  const root = base || 'work';
  let candidate = root;
  for (let n = 2; ; n++) {
    const row = await queryOne<{ id: number }>('SELECT id FROM artworks WHERE slug = $1', [candidate]);
    if (!row || row.id === excludeId) return candidate;
    candidate = `${root}-${n}`;
  }
}

function toInput(parsed: ParsedArtwork, slug: string, kind: 'image' | 'video'): ArtworkInput {
  return {
    slug,
    title: parsed.title,
    description: parsed.description,
    kind,
    collection_id: parsed.collection_id,
    medium: parsed.medium,
    year: parsed.year,
    dimensions: parsed.dimensions,
    availability: parsed.availability,
    price_ksh: parsed.price_ksh,
    price_usd: parsed.price_usd,
    alt_text: parsed.alt_text,
    featured: parsed.featured,
    published: parsed.published,
    position: parsed.position,
  };
}

function echo(raw: Record<string, unknown>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, typeof v === 'boolean' ? (v ? 'on' : '') : String(v ?? '')])
  );
}

/** Creates a work from an uploaded image or video, and builds its watermarked copies. */
export async function createArtwork(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const raw = readArtworkForm(formData);
  if (!raw.position) raw.position = String(await nextArtworkPosition());
  const parsed = artworkSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fieldErrors: fieldErrorsFrom(parsed.error), values: echo(raw) };
  }

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: 'Choose an image or video file to upload.', values: echo(raw) };
  }

  const imageExt = IMAGE_MIME_TYPES[file.type];
  const videoExt = VIDEO_MIME_TYPES[file.type];
  if (!imageExt && !videoExt) {
    return { ok: false, error: 'Unsupported file type. Use JPG, PNG, WebP, TIFF, HEIC, MP4, MOV or WebM.', values: echo(raw) };
  }
  const kind: 'image' | 'video' = imageExt ? 'image' : 'video';
  if (kind === 'image' && file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: 'Image is larger than 60 MB.', values: echo(raw) };
  }
  if (kind === 'video' && file.size > MAX_VIDEO_BYTES) {
    return { ok: false, error: 'Video is larger than 400 MB.', values: echo(raw) };
  }

  const slug = await uniqueSlug(slugify(parsed.data.slug || parsed.data.title));
  const originalPath = await saveOriginal(Buffer.from(await file.arrayBuffer()), (imageExt ?? videoExt)!);

  const artworkId = await insertArtwork({
    ...toInput(parsed.data, slug, kind),
    original_path: originalPath,
    width: null,
    height: null,
  });

  try {
    const absolute = safeJoin(originalsRoot(), originalPath);
    const result =
      kind === 'image' ? await processImage(absolute, artworkId) : await processVideo(absolute, artworkId);
    await query('UPDATE artworks SET width = $2, height = $3 WHERE id = $1', [artworkId, result.width, result.height]);
  } catch (error) {
    console.error('[admin] media processing failed:', error);
    await removeDerivatives(artworkId);
    await deleteArtwork(artworkId);
    await removeOriginal(originalPath);
    const detail = error instanceof Error ? error.message.split('\n')[0] : '';
    return {
      ok: false,
      error: `The ${kind} could not be processed${detail ? ` (${detail})` : ''}. Check that the file opens normally and try again.`,
      values: echo(raw),
    };
  }

  redirect(`/admin/artworks/${artworkId}?created=1`);
}

export async function updateArtworkAction(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const existing = await getArtworkById(id);
  if (!existing) return { ok: false, error: 'This work no longer exists.' };

  const raw = readArtworkForm(formData);
  const parsed = artworkSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: 'Please check the highlighted fields.', fieldErrors: fieldErrorsFrom(parsed.error), values: echo(raw) };
  }

  const slug = await uniqueSlug(slugify(parsed.data.slug || parsed.data.title), id);
  await updateArtwork(id, toInput(parsed.data, slug, existing.kind));
  return { ok: true, message: 'Saved.' };
}

export async function deleteArtworkAction(id: number): Promise<void> {
  await requireAdmin();
  const originalPath = await deleteArtwork(id);
  await removeDerivatives(id);
  if (originalPath) await removeOriginal(originalPath);
  redirect('/admin/artworks?deleted=1');
}

export async function toggleArtworkFlag(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get('id'));
  const flag = formData.get('flag') === 'featured' ? 'featured' : 'published';
  const value = formData.get('value') === 'true';
  if (Number.isInteger(id) && id > 0) await setArtworkFlag(id, flag, value);
  redirect('/admin/artworks');
}
