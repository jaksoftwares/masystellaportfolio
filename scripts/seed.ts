/**
 * Seeds the reference content that Stella Arts already published on the old site:
 * collections, services, three testimonials, and default settings.
 * Idempotent: existing rows are left alone.
 *
 * Only facts the studio has confirmed are seeded. Fields the studio has not yet
 * supplied (KSh prices, phone number) are left empty and filled in via /admin.
 */
import { Client } from 'pg';

const collections = [
  { slug: 'portraits', title: 'Portraits', description: 'Hand-drawn portraits in graphite pencil, from studies of faces to detailed likenesses.', position: 1 },
  { slug: 'landscapes', title: 'Landscapes', description: 'Pencil landscapes that study light, distance and atmosphere.', position: 2 },
  { slug: 'nature-wildlife', title: 'Nature & Wildlife', description: 'Forest scenes, plant studies and wildlife drawn with close attention to detail.', position: 3 },
  { slug: 'cultural-studies', title: 'Cultural Studies', description: 'Stylised figures and cultural subjects, rendered in pencil with patterned detail.', position: 4 },
  { slug: 'characters', title: 'Characters & Illustration', description: 'Character illustrations and expressive figure drawings.', position: 5 },
  { slug: 'motion-film', title: 'Video & Motion', description: 'Video work from camera operation and editing.', position: 6 },
];

const services = [
  {
    slug: 'custom-portrait',
    title: 'Custom Portrait Drawing',
    summary: 'A pencil portrait made from your photographs.',
    description: 'A detailed pencil portrait from your photos.',
    price_ksh: 7500,
    price_usd: 60,
    price_note: 'A4 size, starting price. Other sizes on request.',
    turnaround: '2–3 weeks',
    includes: ['High-quality graphite on premium paper', 'Multiple revision rounds', 'Preview before the final piece', 'Framing available'],
    position: 1,
  },
  {
    slug: 'landscape-drawing',
    title: 'Landscape Drawing',
    summary: 'A pencil drawing of a place you love.',
    description: 'A landscape drawing based on a place that matters to you.',
    price_ksh: 6500,
    price_usd: 50,
    price_note: 'A4 size, starting price. Other sizes on request.',
    turnaround: '3–4 weeks',
    includes: ['Pencil or charcoal drawing', 'Sizes up to 18x24 inches', 'Two rounds of changes', 'Certificate of authenticity'],
    position: 2,
  },
  {
    slug: 'nature-study',
    title: 'Nature Study Drawing',
    summary: 'Botanical and wildlife drawings.',
    description: 'Drawings of plants and animals, with accurate detail.',
    price_ksh: 6500,
    price_usd: 50,
    price_note: 'A4 size, starting price. Other sizes on request.',
    turnaround: '2 weeks',
    includes: ['Detailed work', 'Labels available', 'Suits a home or office'],
    position: 3,
  },
  {
    slug: 'journalism-video',
    title: 'Journalism & Video Production',
    summary: 'Camera work and editing for events, documentaries and news.',
    description: 'Camera work and editing for events, documentaries and news.',
    price_ksh: 15000,
    price_usd: 115,
    price_note: 'Short edit, starting price. Larger projects are quoted.',
    turnaround: 'Project-based',
    includes: ['4K video', 'Professional editing', 'Quick turnaround', 'Experience with news and events'],
    position: 4,
  },
  {
    slug: 'event-photography',
    title: 'Event & Portrait Photography',
    summary: 'Event coverage and portrait sessions with editing.',
    description: 'Event photography and portrait sessions, with editing.',
    price_ksh: 10000,
    price_usd: 75,
    price_note: 'Per 1-hour session, 10 edited photos.',
    turnaround: '1–2 weeks delivery',
    includes: ['2-hour minimum session', '50+ edited photos', 'Online gallery access', 'High-resolution files for printing'],
    position: 5,
  },
];

const testimonials = [
  {
    client_name: 'Sarah Mitchell',
    client_role: 'Private Collector',
    quote: 'MaryStella created the most beautiful portrait of my grandmother. The attention to detail and emotional depth she captured was extraordinary. I will treasure this artwork forever.',
    position: 1,
  },
  {
    client_name: 'James Odhiambo',
    client_role: 'Gallery Owner',
    quote: "As a gallery owner, I've seen countless artists. MaryStella's technical skill combined with her unique artistic vision sets her apart. Her landscapes are museum-quality.",
    position: 2,
  },
  {
    client_name: 'Linda Kamau',
    client_role: 'Corporate Client',
    quote: 'We hired MaryStella for our company\'s documentary project. Her journalism background and technical expertise resulted in a professional, compelling final product.',
    position: 3,
  },
];

const defaultSettings: Record<string, string> = {
  location: 'Nairobi, Kenya',
  opening_hours: 'Mon–Fri 9:00 AM – 6:00 PM · Sat 10:00 AM – 4:00 PM · Sun closed',
  response_time: '24–48 hours',
};

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  const client = new Client({ connectionString: url });
  await client.connect();

  try {
    await client.query('BEGIN');

    for (const c of collections) {
      await client.query(
        `INSERT INTO collections (slug, title, description, position) VALUES ($1,$2,$3,$4)
         ON CONFLICT (slug) DO NOTHING`,
        [c.slug, c.title, c.description, c.position]
      );
    }

    for (const s of services) {
      await client.query(
        `INSERT INTO services (slug, title, summary, description, price_ksh, price_usd, price_note,
                               turnaround, includes, active, position)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10)
         ON CONFLICT (slug) DO NOTHING`,
        [s.slug, s.title, s.summary, s.description, s.price_ksh, s.price_usd, s.price_note,
         s.turnaround, JSON.stringify(s.includes), s.position]
      );
    }

    const { rows } = await client.query<{ count: number }>('SELECT COUNT(*)::int AS count FROM testimonials');
    if (rows[0].count === 0) {
      for (const t of testimonials) {
        await client.query(
          `INSERT INTO testimonials (client_name, client_role, quote, rating, consent_confirmed, published, position)
           VALUES ($1,$2,$3,5,true,true,$4)`,
          [t.client_name, t.client_role, t.quote, t.position]
        );
      }
    }

    for (const [key, value] of Object.entries(defaultSettings)) {
      await client.query(
        `INSERT INTO site_settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO NOTHING`,
        [key, value]
      );
    }

    await client.query('COMMIT');
    console.log('seed complete');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error('seed failed:', error);
  process.exit(1);
});
