/**
 * Creates or updates the single admin login.
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run admin:create
 * Passwords must be at least 12 characters.
 */
import { Client } from 'pg';
import { hashPassword } from '@/lib/auth';

async function main() {
  const url = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';

  if (!url) throw new Error('DATABASE_URL is not set');
  if (!email || !email.includes('@')) throw new Error('ADMIN_EMAIL must be a valid email');
  if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters');

  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    const hash = await hashPassword(password);
    await client.query(
      `INSERT INTO admin_users (email, password_hash) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [email, hash]
    );
    // Changing the password signs out every existing session.
    await client.query(
      'DELETE FROM admin_sessions WHERE admin_id IN (SELECT id FROM admin_users WHERE email = $1)',
      [email]
    );
    console.log(`admin account ready for ${email}`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
