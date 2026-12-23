# Stella Arts

Portfolio and admin for **MaryStella Knight** (Stella Arts), built by Dovepeak Technologies.

- Public site: pencil portraits, landscapes, nature and wildlife, cultural studies, video and journalism, services in KSh and USD, and a contact form.
- Protected admin: upload and manage work, collections and cover pictures, services and pricing, testimonials (published only with consent), all website wording and the home and about photos, and an enquiry inbox with replies by email.
- Pricing proposal for review: docs/PRICING-MODEL.md.
- Every public image and video is watermarked. Originals are stored privately and never served.

Full audit and plan: [docs/AUDIT-AND-PLAN.md](docs/AUDIT-AND-PLAN.md).

## Stack

| Concern | Implementation |
|---|---|
| Web app | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS |
| Database | PostgreSQL 16 (`pg`, plain SQL migrations in `db/migrations/`) |
| Media | `sharp` for watermarked images, `ffmpeg` for watermarked video |
| Email | Resend (enquiry notifications, confirmations, replies) |
| Auth | Single admin account, scrypt password hashes, database-backed sessions |
| Deployment | Docker image + `docker-compose.yml` (app + database) |

No third-party backend services are used. Supabase has been removed.

## Repository layout

```
app/                 routes: public site (app/(public)), admin (app/admin/(panel)), media and download handlers
components/          shared UI (site navigation, artwork card, contact form, admin forms)
lib/
  data/              database queries by domain (artworks, content, inquiries)
  media/             storage paths, watermark, image and video processing
  validation/        zod schemas shared by forms and actions
  auth.ts mail.ts env.ts db.ts rate-limit.ts
db/migrations/       SQL schema, applied in order
scripts/             migrate, seed, create-admin, import-portfolio
docker/entrypoint.sh runs migrations, then starts the server
```

## Configuration

Copy `.env.example` to `.env` and set every value. `.env` is never committed.

| Variable | Purpose |
|---|---|
| `PUBLIC_SITE_URL` | Public address of the site |
| `POSTGRES_*` | Database name, user and password (used by Compose) |
| `CONTACT_EMAIL` | Email address for enquiries. Shown on the site and receives messages from the contact form |
| `CONTACT_PHONE` | Phone number shown on the site. Leave blank to hide it |
| `RESEND_API_KEY`, `MAIL_FROM` | Resend key and sender address (domain must be verified in Resend) |
| `SESSION_DAYS` | Admin session length |
| `MEDIA_ORIGINALS_DIR`, `MEDIA_DERIVED_DIR` | Media locations (set by the container to `/data/...`) |

## Run with Docker

```bash
cp .env.example .env          # then edit every value
docker compose up -d --build
docker compose exec app ./node_modules/.bin/tsx scripts/seed.ts
docker compose exec -e ADMIN_EMAIL=you@example.com -e ADMIN_PASSWORD='at-least-12-chars' app ./node_modules/.bin/tsx scripts/create-admin.ts
```

The app listens on `127.0.0.1:${APP_PORT}` (default 3000). Put a TLS reverse proxy in front of it, for example Caddy pointing at `127.0.0.1:3000`. Health check: `GET /api/health`.

Migrations run automatically on every container start.

## Importing the existing work library

Copy the image folders to the host, then run the importer inside the app container (or locally with the same `DATABASE_URL` and media paths):

```bash
npm run portfolio:import -- <path-to-folder> --publish
```

The importer maps the folders to collections (`Portait`, `Landscape`, `Nature`, `African`, `Animated Characters`; videos go to Video & Motion). It skips items already imported, so it is safe to re-run. Titles are working titles (for example "Portrait 01") until renamed in the admin.

## Local development

```bash
npm install
cp .env.example .env          # set DATABASE_URL and media paths for local use
npm run db:migrate
npm run db:seed
npm run dev
npm run typecheck
npm run build
```

Local development needs a PostgreSQL database and, for video processing, `ffmpeg` on the PATH.

## Operations

- **Backups:** back up the `db-data` volume (`pg_dump` recommended, nightly) and the `media-originals` volume. The `media-derived` volume can be regenerated from originals.
- **Watermark:** applied server-side at processing time. It cannot be removed from the page in a browser.
- **Downloads:** `/download/<slug>` serves only the watermarked version.
- **Rate limits:** contact form and sign-in are rate-limited in memory. This is correct for the single app container; move the limiter to the database if the app is ever run as several instances.
- **Build note:** the build fetches the Inter and Cormorant Garamond fonts from Google Fonts, so builds need outbound internet access.
