/**
 * Imports the studio's existing work library into the database and media store.
 *
 *   npm run portfolio:import -- <folder> [--publish]
 *
 * Folder layout (the names used by the studio today):
 *   Portait/                -> portraits
 *   Landscape/              -> landscapes
 *   Nature/                 -> nature-wildlife
 *   African/                -> cultural-studies
 *   Animated Characters/    -> characters
 *   any *.mp4 / *.mov       -> motion-film (video)
 *
 * Titles are working titles ("Portrait 01") until the studio renames them in
 * /admin. Without --publish, items are imported unpublished.
 * Re-running is safe: items whose slug already exists are skipped.
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { query, queryOne } from '@/lib/db';
import { saveOriginal, originalsRoot, safeJoin } from '@/lib/media/storage';
import { processImage, processVideo, removeDerivatives } from '@/lib/media/process';
import { insertArtwork } from '@/lib/data/artworks';

type FolderRule = { folder: string; collection: string; label: string };

const RULES: FolderRule[] = [
  { folder: 'Portait', collection: 'portraits', label: 'Portrait' },
  { folder: 'Landscape', collection: 'landscapes', label: 'Landscape' },
  { folder: 'Nature', collection: 'nature-wildlife', label: 'Nature Study' },
  { folder: 'African', collection: 'cultural-studies', label: 'Cultural Study' },
  { folder: 'Animated Characters', collection: 'characters', label: 'Character' },
];

const IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'tif', 'tiff', 'heic']);
const VIDEO_EXT = new Set(['mp4', 'mov', 'webm']);

type Item = {
  file: string;
  collection: string;
  label: string;
  kind: 'image' | 'video';
};

async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listFiles(full)));
    else out.push(full);
  }
  return out;
}

/** Year from camera-style names such as IMG_20250902_223808.jpg. */
function yearFromName(name: string): string {
  const match = name.match(/(20\d{2})(\d{2})(\d{2})/);
  return match ? match[1] : '';
}

function classify(source: string, file: string): Item | null {
  const name = path.basename(file);
  if (name.startsWith('.') || name.toLowerCase() === 'thumbs.db') return null;
  const ext = path.extname(name).slice(1).toLowerCase();
  const topFolder = path.relative(source, path.dirname(file)).split(path.sep)[0];

  if (VIDEO_EXT.has(ext)) {
    return { file, collection: 'motion-film', label: 'Video', kind: 'video' };
  }
  if (IMAGE_EXT.has(ext)) {
    const rule = RULES.find((r) => r.folder === topFolder);
    if (!rule) {
      console.warn(`skip (no rule for folder "${topFolder}"): ${name}`);
      return null;
    }
    return { file, collection: rule.collection, label: rule.label, kind: 'image' };
  }
  return null;
}

async function main() {
  const args = process.argv.slice(2);
  const publish = args.includes('--publish');
  const folder = args.find((a) => !a.startsWith('--')) ?? process.env.PORTFOLIO_SOURCE ?? 'public/portfolio-images';
  const source = path.resolve(folder);
  console.log(`importing from ${source} (publish: ${publish})`);

  const collections = await query<{ id: number; slug: string; position: number }>(
    'SELECT id, slug, position FROM collections'
  );
  if (collections.length === 0) throw new Error('No collections found. Run `npm run db:seed` first.');
  const byslug = new Map(collections.map((c) => [c.slug, c]));

  const groups = new Map<string, Item[]>();
  for (const file of await listFiles(source)) {
    const item = classify(source, file);
    if (!item) continue;
    if (!groups.has(item.collection)) groups.set(item.collection, []);
    groups.get(item.collection)!.push(item);
  }

  let created = 0;
  let skipped = 0;
  let failed = 0;

  for (const [collection, items] of Array.from(groups.entries()) as [string, Item[]][]) {
    const target = byslug.get(collection);
    if (!target) {
      console.warn(`collection "${collection}" missing; skipping ${items.length} items`);
      continue;
    }
    items.sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }));

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const number = String(i + 1).padStart(2, '0');
      const slug = `${collection}-${number}`;

      if (await queryOne('SELECT 1 FROM artworks WHERE slug = $1', [slug])) {
        skipped++;
        continue;
      }

      const name = path.basename(item.file);
      const ext = path.extname(name).slice(1).toLowerCase();
      const bytes = await readFile(item.file);
      console.log(`[${created + failed + 1}] ${slug} <- ${path.relative(source, item.file)}`);

      const originalPath = await saveOriginal(bytes, ext);
      const artworkId = await insertArtwork({
        slug,
        title: `${item.label} ${number}`,
        description: '',
        kind: item.kind,
        collection_id: target.id,
        medium: item.kind === 'video' ? 'Video' : '',
        year: yearFromName(name),
        dimensions: '',
        availability: 'commission_only',
        price_ksh: null,
        price_usd: null,
        alt_text: `${item.label} ${number}`,
        // The first work of each collection is featured so the homepage is populated.
        featured: i === 0 && item.kind === 'image',
        published: publish,
        position: target.position * 1000 + i,
        original_path: originalPath,
        width: null,
        height: null,
      });

      try {
        const absolute = safeJoin(originalsRoot(), originalPath);
        const result =
          item.kind === 'video'
            ? await processVideo(absolute, artworkId)
            : await processImage(absolute, artworkId);
        await query('UPDATE artworks SET width = $2, height = $3 WHERE id = $1', [
          artworkId,
          result.width,
          result.height,
        ]);
        created++;
      } catch (error) {
        failed++;
        console.error(`  failed ${slug}:`, error instanceof Error ? error.message : error);
        await removeDerivatives(artworkId);
        await query('DELETE FROM artworks WHERE id = $1', [artworkId]);
      }
    }
  }

  console.log(`done: created ${created}, skipped ${skipped} (already imported), failed ${failed}`);
}

main().catch((error) => {
  console.error('import failed:', error);
  process.exit(1);
});
