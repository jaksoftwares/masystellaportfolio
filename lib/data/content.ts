import { query, queryOne } from '@/lib/db';
import type { Service, Testimonial } from '@/lib/types';

// ---------- Services ----------

export async function listActiveServices(): Promise<Service[]> {
  return query<Service>('SELECT * FROM services WHERE active = true ORDER BY position, id');
}

export async function listAllServices(): Promise<Service[]> {
  return query<Service>('SELECT * FROM services ORDER BY position, id');
}

export type ServiceInput = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  price_ksh: number | null;
  price_usd: number | null;
  price_note: string;
  turnaround: string;
  includes: string[];
  active: boolean;
  position: number;
};

export async function upsertService(id: number | null, input: ServiceInput): Promise<void> {
  const values = [
    input.slug, input.title, input.summary, input.description, input.price_ksh, input.price_usd,
    input.price_note, input.turnaround, JSON.stringify(input.includes), input.active, input.position,
  ];
  if (id === null) {
    await query(
      `INSERT INTO services (slug, title, summary, description, price_ksh, price_usd, price_note,
                             turnaround, includes, active, position)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      values
    );
  } else {
    await query(
      `UPDATE services SET slug=$1, title=$2, summary=$3, description=$4, price_ksh=$5, price_usd=$6,
              price_note=$7, turnaround=$8, includes=$9, active=$10, position=$11
        WHERE id = $12`,
      [...values, id]
    );
  }
}

export async function deleteService(id: number): Promise<void> {
  await query('DELETE FROM services WHERE id = $1', [id]);
}

export async function getServiceById(id: number): Promise<Service | null> {
  return queryOne<Service>('SELECT * FROM services WHERE id = $1', [id]);
}

// ---------- Testimonials ----------

export async function listPublishedTestimonials(limit = 6): Promise<Testimonial[]> {
  return query<Testimonial>(
    `SELECT * FROM testimonials WHERE published = true AND consent_confirmed = true
     ORDER BY position, id LIMIT $1`,
    [limit]
  );
}

export async function listAllTestimonials(): Promise<Testimonial[]> {
  return query<Testimonial>('SELECT * FROM testimonials ORDER BY position, id');
}

export async function insertTestimonial(input: {
  client_name: string;
  client_role: string;
  quote: string;
  rating: number;
  consent_confirmed: boolean;
  published: boolean;
}): Promise<void> {
  await query(
    `INSERT INTO testimonials (client_name, client_role, quote, rating, consent_confirmed, published, position)
     VALUES ($1,$2,$3,$4,$5,$6,(SELECT COALESCE(MAX(position),0)+1 FROM testimonials))`,
    [input.client_name, input.client_role, input.quote, input.rating, input.consent_confirmed, input.published]
  );
}

export async function setTestimonialPublished(id: number, published: boolean): Promise<void> {
  // The table constraint blocks publishing without consent; the caller checks first for a clear message.
  await query('UPDATE testimonials SET published = $2 WHERE id = $1', [id, published]);
}

export async function updateTestimonial(
  id: number,
  input: {
    client_name: string;
    client_role: string;
    quote: string;
    rating: number;
    consent_confirmed: boolean;
    published: boolean;
  }
): Promise<void> {
  await query(
    `UPDATE testimonials SET client_name = $2, client_role = $3, quote = $4, rating = $5,
            consent_confirmed = $6, published = $7
      WHERE id = $1`,
    [id, input.client_name, input.client_role, input.quote, input.rating, input.consent_confirmed, input.published]
  );
}

export async function deleteTestimonial(id: number): Promise<void> {
  await query('DELETE FROM testimonials WHERE id = $1', [id]);
}

export async function getTestimonialById(id: number): Promise<Testimonial | null> {
  return queryOne<Testimonial>('SELECT * FROM testimonials WHERE id = $1', [id]);
}

// ---------- Site settings ----------

export const SETTING_KEYS = ['location', 'opening_hours', 'response_time'] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await query<{ key: string; value: string }>('SELECT key, value FROM site_settings');
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function saveSettings(values: Record<SettingKey, string>): Promise<void> {
  for (const key of SETTING_KEYS) {
    await query(
      `INSERT INTO site_settings (key, value, updated_at) VALUES ($1, $2, now())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
      [key, values[key]]
    );
  }
}
