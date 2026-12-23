import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { env } from '@/lib/env';

/**
 * Two storage roots:
 *  - originals: full-resolution files. PRIVATE. Never served over HTTP.
 *  - derived:   watermarked web versions. The only media the public can reach.
 */

export function originalsRoot(): string {
  return path.resolve(env.originalsDir);
}

export function derivedRoot(): string {
  return path.resolve(env.derivedDir);
}

/** Resolve a relative path under a root, refusing anything that escapes it. */
export function safeJoin(root: string, relative: string): string {
  const full = path.resolve(root, relative);
  if (full !== root && !full.startsWith(root + path.sep)) {
    throw new Error('Path escapes storage root');
  }
  return full;
}

export function derivedDirFor(artworkId: number): string {
  return safeJoin(derivedRoot(), String(artworkId));
}

export async function saveOriginal(data: Buffer, extension: string): Promise<string> {
  const now = new Date();
  const relative = path.posix.join(
    String(now.getFullYear()),
    String(now.getMonth() + 1).padStart(2, '0'),
    `${randomUUID()}.${extension.replace(/[^a-z0-9]/gi, '').toLowerCase()}`
  );
  const full = safeJoin(originalsRoot(), relative);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
  return relative;
}

/** Deletes a private original. Path is validated to stay inside the originals root. */
export async function removeOriginal(relative: string): Promise<void> {
  await rm(safeJoin(originalsRoot(), relative), { force: true });
}

export async function ensureDerivedDir(artworkId: number): Promise<string> {
  const dir = derivedDirFor(artworkId);
  await mkdir(dir, { recursive: true });
  return dir;
}

export const IMAGE_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/tiff': 'tif',
  'image/heic': 'heic',
};

export const VIDEO_MIME_TYPES: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
};

export const MAX_IMAGE_BYTES = 60 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 400 * 1024 * 1024;
