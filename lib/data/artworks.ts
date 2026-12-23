import { query, queryOne } from '@/lib/db';
import type { Artwork, Collection } from '@/lib/types';

const ARTWORK_SELECT = `
  SELECT a.id, a.slug, a.title, a.description, a.kind, a.collection_id,
         c.slug AS collection_slug, c.title AS collection_title,
         a.medium, a.year, a.dimensions, a.availability, a.price_ksh, a.price_usd,
         a.alt_text, a.original_path, a.width, a.height, a.featured, a.published,
         a.position, a.created_at
    FROM artworks a
    LEFT JOIN collections c ON c.id = a.collection_id
`;

export type ArtworkFilter = { collectionSlug?: string; kind?: 'image' | 'video' };

export async function listPublishedArtworks(filter: ArtworkFilter = {}): Promise<Artwork[]> {
  const where: string[] = ['a.published = true'];
  const params: unknown[] = [];
  if (filter.collectionSlug) {
    params.push(filter.collectionSlug);
    where.push(`c.slug = $${params.length}`);
  }
  if (filter.kind) {
    params.push(filter.kind);
    where.push(`a.kind = $${params.length}`);
  }
  return query<Artwork>(
    `${ARTWORK_SELECT} WHERE ${where.join(' AND ')}
     ORDER BY c.position NULLS LAST, a.position, a.id`,
    params
  );
}

export async function listFeaturedArtworks(limit = 6): Promise<Artwork[]> {
  return query<Artwork>(
    `${ARTWORK_SELECT} WHERE a.published = true AND a.featured = true
     ORDER BY a.position, a.id LIMIT $1`,
    [limit]
  );
}

export async function getPublishedArtworkBySlug(slug: string): Promise<Artwork | null> {
  return queryOne<Artwork>(`${ARTWORK_SELECT} WHERE a.slug = $1 AND a.published = true`, [slug]);
}

export async function listRelatedArtworks(artwork: Artwork, limit = 3): Promise<Artwork[]> {
  if (!artwork.collection_id) return [];
  return query<Artwork>(
    `${ARTWORK_SELECT}
     WHERE a.published = true AND a.collection_id = $1 AND a.id <> $2
     ORDER BY a.position, a.id LIMIT $3`,
    [artwork.collection_id, artwork.id, limit]
  );
}

export async function listAllArtworks(): Promise<Artwork[]> {
  return query<Artwork>(`${ARTWORK_SELECT} ORDER BY c.position NULLS LAST, a.position, a.id`);
}

export async function getArtworkById(id: number): Promise<Artwork | null> {
  return queryOne<Artwork>(`${ARTWORK_SELECT} WHERE a.id = $1`, [id]);
}

export async function getPublishedArtworkById(id: number): Promise<Artwork | null> {
  return queryOne<Artwork>(`${ARTWORK_SELECT} WHERE a.id = $1 AND a.published = true`, [id]);
}

export async function listCollections(): Promise<Collection[]> {
  return query<Collection>('SELECT * FROM collections ORDER BY position, id');
}

/** Collections that have at least one published work, with a cover image candidate. */
export async function listPublishedCollections(): Promise<
  (Collection & { work_count: number; cover_id: number | null })[]
> {
  return query(
    `SELECT c.id, c.slug, c.title, c.description, c.position, c.cover_artwork_id,
            COUNT(a.id)::int AS work_count,
            COALESCE(
              (SELECT p.id FROM artworks p
                WHERE p.id = c.cover_artwork_id AND p.published AND p.kind = 'image'),
              (SELECT a2.id FROM artworks a2
                WHERE a2.collection_id = c.id AND a2.published AND a2.kind = 'image'
                ORDER BY a2.featured DESC, a2.position, a2.id LIMIT 1)
            ) AS cover_id
       FROM collections c
       JOIN artworks a ON a.collection_id = c.id AND a.published = true
      GROUP BY c.id
      ORDER BY c.position, c.id`
  );
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  return queryOne<Collection>('SELECT * FROM collections WHERE slug = $1', [slug]);
}

export type ArtworkInput = {
  slug: string;
  title: string;
  description: string;
  kind: 'image' | 'video';
  collection_id: number | null;
  medium: string;
  year: string;
  dimensions: string;
  availability: Artwork['availability'];
  price_ksh: number | null;
  price_usd: number | null;
  alt_text: string;
  featured: boolean;
  published: boolean;
  position: number;
};

export async function insertArtwork(
  input: ArtworkInput & { original_path: string; width: number | null; height: number | null }
): Promise<number> {
  const rows = await query<{ id: number }>(
    `INSERT INTO artworks
       (slug, title, description, kind, collection_id, medium, year, dimensions, availability,
        price_ksh, price_usd, alt_text, original_path, width, height, featured, published, position)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
     RETURNING id`,
    [
      input.slug, input.title, input.description, input.kind, input.collection_id,
      input.medium, input.year, input.dimensions, input.availability,
      input.price_ksh, input.price_usd, input.alt_text, input.original_path,
      input.width, input.height, input.featured, input.published, input.position,
    ]
  );
  return rows[0].id;
}

export async function updateArtwork(id: number, input: ArtworkInput): Promise<void> {
  await query(
    `UPDATE artworks SET
       slug = $2, title = $3, description = $4, collection_id = $5, medium = $6, year = $7,
       dimensions = $8, availability = $9, price_ksh = $10, price_usd = $11, alt_text = $12,
       featured = $13, published = $14, position = $15, updated_at = now()
     WHERE id = $1`,
    [
      id, input.slug, input.title, input.description, input.collection_id, input.medium,
      input.year, input.dimensions, input.availability, input.price_ksh, input.price_usd,
      input.alt_text, input.featured, input.published, input.position,
    ]
  );
}

export async function deleteArtwork(id: number): Promise<string | null> {
  const rows = await query<{ original_path: string }>(
    'DELETE FROM artworks WHERE id = $1 RETURNING original_path',
    [id]
  );
  return rows[0]?.original_path ?? null;
}

export async function setArtworkFlag(
  id: number,
  flag: 'published' | 'featured',
  value: boolean
): Promise<void> {
  // Column name comes from a fixed union, never from user input.
  const column = flag === 'published' ? 'published' : 'featured';
  await query(`UPDATE artworks SET ${column} = $2, updated_at = now() WHERE id = $1`, [id, value]);
}

export async function nextArtworkPosition(): Promise<number> {
  const row = await queryOne<{ max: number | null }>('SELECT MAX(position) AS max FROM artworks');
  return (row?.max ?? 0) + 1;
}

export async function createCollection(input: {
  slug: string;
  title: string;
  description: string;
  position: number;
}): Promise<number> {
  const rows = await query<{ id: number }>(
    `INSERT INTO collections (slug, title, description, position)
     VALUES ($1,$2,$3,$4)
     ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title
     RETURNING id`,
    [input.slug, input.title, input.description, input.position]
  );
  return rows[0].id;
}

export type AdminCollection = Collection & { cover_artwork_id: number | null; work_count: number };

/** All collections with their work counts, for the admin. */
export async function listAdminCollections(): Promise<AdminCollection[]> {
  return query<AdminCollection>(
    `SELECT c.id, c.slug, c.title, c.description, c.position, c.cover_artwork_id,
            COUNT(a.id)::int AS work_count
       FROM collections c
       LEFT JOIN artworks a ON a.collection_id = c.id
      GROUP BY c.id
      ORDER BY c.position, c.id`
  );
}

export async function getCollectionById(id: number): Promise<Collection | null> {
  return queryOne<Collection>('SELECT * FROM collections WHERE id = $1', [id]);
}

export async function collectionSlugTaken(slug: string, exceptId?: number): Promise<boolean> {
  const row = await queryOne<{ id: number }>('SELECT id FROM collections WHERE slug = $1', [slug]);
  return Boolean(row && row.id !== exceptId);
}

export async function insertCollection(input: {
  slug: string;
  title: string;
  description: string;
  position: number;
  cover_artwork_id: number | null;
}): Promise<void> {
  await query(
    `INSERT INTO collections (slug, title, description, position, cover_artwork_id)
     VALUES ($1,$2,$3,$4,$5)`,
    [input.slug, input.title, input.description, input.position, input.cover_artwork_id]
  );
}

export async function updateCollection(
  id: number,
  input: { slug: string; title: string; description: string; position: number; cover_artwork_id: number | null }
): Promise<void> {
  await query(
    `UPDATE collections SET slug = $2, title = $3, description = $4, position = $5, cover_artwork_id = $6
      WHERE id = $1`,
    [id, input.slug, input.title, input.description, input.position, input.cover_artwork_id]
  );
}

/** Works in the collection are kept; they just lose the collection. */
export async function deleteCollection(id: number): Promise<void> {
  await query('DELETE FROM collections WHERE id = $1', [id]);
}
