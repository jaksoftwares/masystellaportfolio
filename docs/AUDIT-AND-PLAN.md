# Stella Arts — Portfolio Audit and Plan

Prepared for: Dovepeak Technologies, for MaryStella (Mary Stella) Knight
Written for: the Dovepeak team and Mary, to agree scope before implementation.

---

## 1. Executive summary

The current site is a working skeleton, not a portfolio. Its problems are not
only visual:

1. **It does not build from a clean checkout.** `next build` fails with
   `supabaseUrl is required` because there is no `.env` and every page calls
   Supabase at build time. Nothing can be deployed as things stand.
2. **It is tied to Supabase** (database, RLS policies, direct browser writes
   with the anon key). This must be replaced with a self-hosted stack.
3. **It contains content that cannot go live as-is.** Fake-looking testimonials,
   stock Pexels photos listed as artworks, placeholder phone and email, and
   unverified claims ("100+ artworks", "exhibitions", "24–48 hour reply").
4. **None of Mary's actual work is on the site.** The 59 files in
   `public/portfolio-images/` are not used anywhere.
5. **There is no admin, no email handling, and no way for Mary to manage content.**
   Inquiries go into a database table that nobody is notified about.
6. **Stack is outdated and static-only.** `next.config.js` uses `output: 'export'`,
   which rules out a server-side contact handler, an admin area, or email. Next.js
   13.5.1 is also several major versions behind.

Recommendation: rebuild on the same Next.js project (App Router), with a
self-hosted PostgreSQL database, a local media pipeline, an admin area behind
login, and SMTP email, deployed as Docker containers on the VPS. Keep the
existing shadcn/Tailwind foundation where it helps, and remove the rest.

---

## 2. Audit

### 2.1 Build and runtime

| Area | Finding | Severity |
|---|---|---|
| Build | `npm run build` fails: `supabaseUrl is required` on `/`, `/gallery`, `/services`, `/contact`. No `.env.example` exists. | Blocker |
| Config | `output: 'export'` makes it a static export. No server routes, no server actions, no admin, no email. | Blocker for the new scope |
| Config | `eslint.ignoreDuringBuilds: true` hides lint errors from the build. | Medium |
| Dependencies | `next@13.5.1`, `eslint@8`, `react@18.2`. Next 13 is end-of-life and has known security advisories. Upgrade to the current stable Next.js line during the rebuild. | High |
| Dependencies | `@supabase/supabase-js` is the only backend client. Remove it. | Required |
| Dependencies | `@next/swc-wasm-nodejs` is pinned as a dependency; this is normally unnecessary and should go. | Low |
| Repo | 50+ shadcn components in `components/ui/` are unused (accordion, carousel, menubar, etc.). Keep only what the new design uses. | Low |
| Repo | `public/portfolio-images/` (141 MB, 59 files, one 25 MB video) is untracked. Media should not be committed to git in this form. Store originals outside git and generate web-sized derivatives. | High |
| Repo | Filenames with spaces and brackets: `stella-photo2 (1).jpg`, `IMG-20250323-WA0025~2.jpg`, `image(1).jpg`. Rename on import. | Low |
| Repo | No tests, no CI, no `.env.example`, no README beyond a title line. | Medium |

### 2.2 Data layer (Supabase)

- `lib/supabase.ts` creates a browser client with the anon key. Every page
  queries Supabase directly from the client.
- The schema (`supabase/migrations/20251106195500_create_portfolio_schema.sql`)
  is reasonable as a starting point: `artwork`, `services`, `testimonials`,
  `contact_inquiries`. It needs changes (see §4.3).
- Public visitors can **insert** into `contact_inquiries` with no rate limit,
  no honeypot, and no server-side validation. This is a spam magnet.
- Form errors are swallowed: `if (!error) setSubmitted(true)` means a failed
  submission shows nothing to the user.
- The migration seeds **sample data that must not ship**:
  - Artwork rows use Pexels stock URLs. They are not Mary's work.
  - Three testimonials ("Sarah Mitchell", "James Odhiambo", "Linda Kamau") with
    specific claims. Nothing in the repo shows these are real clients. Treat as
    fabricated until Mary confirms each one in writing.
  - Services carry USD prices ("From $150") on a Kenya-based site. Currency
    needs a decision.

### 2.3 Content and claims

| Location | Content | Problem |
|---|---|---|
| Contact page, footer | `info@stellaarts.com`, `+254 (0) 700 000 000`, `tel:+254700000000` | Placeholder contact details. The phone number is a placeholder. |
| Contact page | "Business hours" Mon–Sat, Sunday closed | Not confirmed by Mary. |
| Contact page | "I'll get back to you within 24–48 hours" | A promise nothing in the system can keep yet. |
| Home | "100+ Artworks Created" | Unverified count. |
| About | "Over 100 commissioned artworks completed" | Unverified. Conflicts with "Artworks Created" (commissions vs. all work). |
| About | "Featured in local art exhibitions" | Unverified; no exhibitions listed. |
| About | "Trusted by private collectors and corporate clients" | Unverified. |
| About / Home | "Certified Journalist — KIPS & ICM"; "ICM (International College of Management)" | Institution names and credentials need checking against certificates. |
| Home | "Self-Taught Artist", "Pencil Specialist" | Fine if Mary confirms. |
| Services FAQ | "Rush orders available", "framing add-on", "Certificate of authenticity", "Eco-friendly materials", "2-hour minimum session", "50+ edited photos" | Policies and claims that need Mary's confirmation before publishing. |
| Services | "Photography Services" category | Not in the gallery filter; photography is not represented in the work library. |
| Global | Brand is inconsistent: "Stella Arts", "Stella Arts by MaryStella Knight", "MaryStella Knight", "Operating as Stella Arts" | Pick one name (see §6). |
| Global | No Dovepeak credit | Add a "Designed and built by Dovepeak Technologies" credit in the footer if that is wanted. |

### 2.4 Media library (what Mary has)

I sampled 6 of the 59 files. The library is real and good quality:

- **Pencil drawings** on paper, photographed on a phone: portraits, a lion with
  cub, a forest scene, a stylized figure study, a character illustration.
- **A studio portrait of Mary** (`public/stella-photo.jpg` and two variants at
  the root of `public/`). Three near-duplicates with inconsistent crops.
- The folder layout is: `Portait/` (22 images + 1 video), `Nature/` (18 images +
  5 videos), `Landscape/` (4), `African/` (3), `Animated Characters/` (6).
  `Portait` is misspelled. Folder names do not match gallery categories.
- The `pm_1756833…_cmp.jpg` files look like pre-processed or compressed exports.
  Check whether originals exist.
- Several drawings are photographed on desks, with pencils and paper edges in
  frame. Needs cropping and perspective correction, or a consistent presentation
  frame, for a professional look.
- Journalism and camera work are **not in the library**. The site says these are
  core services, so the site will look one-sided until samples are added.

Size profile: 28 files are over 1 MB; the largest is 25 MB (video); several
JPEGs are 4–5 MB. Full-size originals must never be served to visitors. The
site needs an image pipeline (see §4.4).

### 2.5 Front-end and UX

- **Client-rendered data.** Every page is `'use client'` and fetches in
  `useEffect`. Crawlers see empty shells, and every page flashes skeletons.
- **Metadata.** Only the root layout sets `title` and `description`. No
  per-page metadata, Open Graph, Twitter cards, canonical URLs, `sitemap.xml`,
  `robots.txt`, favicon, or structured data (`Person`, `VisualArtwork`,
  `Service`).
- **Gallery.** Category filtering is copied into state through `useEffect`
  (derived data should be computed, not stored). Filter buttons have no
  `aria-pressed`. No lightbox, no detail page per artwork, no sharing, no
  "enquire about this piece" link that pre-fills the contact form.
- **Hero.** The hero image is the same studio portrait used on the About page
  as well (two different files). There is a commented-out Pexels `src` inside
  the JSX.
- **Contact form.** No server validation, no honeypot, no success state for
  errors, no service/budget/timeline fields even though the page asks for them
  ("What to include: Timeline, Budget"). The form does not collect the service
  type, which is the most useful field for a commission.
- **Navigation.** Mobile menu does not set `aria-expanded`, and it does not close
  on route change except through the click handler. No skip link.
- **Alt text.** Hero alt is "Featured Artwork" on a photo of Mary. About image is
  "MaryStella Knight - Artist at Work", which is a claim about the image.
- **Content gaps.** No process photos, no "work in progress" stories, no
  exhibitions or press, no client logos, no video reel, no FAQ schema.
- **Visual design.** Everything is neutral grey with black buttons. Strong
  enough as a base, but it is generic and does not showcase the work (artwork is
  small, inside grey cards on a white page; the hero is a portrait with an
  overlaid "100+" badge).

### 2.6 Security

- Anon key used from the browser; RLS is the only guard. Safe for reads only.
- Anyone can insert inquiries. No rate limit, no bot protection.
- No admin means no current risk, but the plan adds one: it needs hardened
  auth (see §4.5).
- Next 13.5.1 has known advisories. Upgrade is part of the work.
- No secrets handling documented; `.env*` is gitignored, which is correct.

### 2.7 What is already good

- Clear sitemap: Home, About, Gallery, Services, Contact.
- Sensible palette and typography base (Inter), a consistent component library,
  and a dark footer that gives the site structure.
- Schema that already models artwork (category, status, featured, display order),
  services (features as JSON, active flag), and inquiries (status).
- The commission process section on the Services page is a good idea and should
  stay.

---

## 3. Target experience

### 3.1 Goal

A portfolio that Mary can send to a gallery, a collector, or a company, and
that wins commissions without a conversation first. Visitors should understand
in under 10 seconds: who she is, what she makes, how much it costs roughly, and
how to start.

### 3.2 Positioning (to confirm with Mary)

Artist and journalist. Pencil portraits, landscapes, nature and wildlife drawings;
camera operation and video for news and events. Positioning sentence to be
agreed, e.g. "Hand-drawn portraits and visual stories — from pencil to lens."

### 3.3 Pages

| Route | Purpose | Key content |
|---|---|---|
| `/` | Convert | Full-bleed hero with her best drawing and a one-line promise; three disciplines (Art, Portraits on commission, Journalism/Video); selected work grid; process in 4 steps; verified testimonials only; "Commission a piece" CTA |
| `/work` | Browse | Filterable masonry grid by discipline and subject; each item opens a detail view |
| `/work/[slug]` | Sell one piece | Large image, title, year, medium, size, story, "Enquire about this piece" (pre-fills contact form), related works |
| `/series/[slug]` (optional) | Case study | e.g. "Wildlife", "Portrait studies" — short editorial intro plus work |
| `/services` | Price and scope | Commission types, starting prices (currency TBC), turnaround, what's included, FAQs |
| `/services/[slug]` (optional) | Service detail | Each service gets its own page for search |
| `/journalism` | Video and camera | Reel (video embed/poster), reports or projects, clients and credentials |
| `/about` | Trust | Portrait, bio, education (verified), exhibitions and press (if any), approach |
| `/contact` | Enquiry | Structured commission brief (see §4.6); direct email/phone; response time (only if Mary commits to it) |
| `/admin/*` | Manage | Private (see §4.5) |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image` | Discovery | Generated |

### 3.4 Design direction

- Art-first. Images fill the layout with generous space; text is restrained.
  Reference points: gallery websites and editorial portfolio layouts (not
  template-style agency sites).
- Palette: a warm off-white base (paper), charcoal text, and one accent that
  echoes graphite. Keep one accent only.
- Typography: a high-contrast serif for headings (e.g. Fraunces or Playfair
  Display) and Inter for UI text. Self-host both (see §4.2).
- Images: consistent frames for drawings (shadow box, paper texture option),
  full-bleed for photography. Lightbox on click with keyboard navigation.
- Motion: subtle fades only. Respect `prefers-reduced-motion`.
- Mobile first. Single-column work grid on phones; masonry on desktop.
- Dark mode: not needed for v1.
- Footer: name, contact, social links, "© Stella Arts. Designed and built by
  Dovepeak Technologies" (if approved).

---

## 4. Technical plan

### 4.1 Stack (proposed)

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js (current stable, App Router), TypeScript | Keeps the existing project; SSR/ISR for SEO; route handlers and server actions for forms and admin |
| Styling | Tailwind CSS (keep), shadcn components that are actually used | Already in place |
| Database | PostgreSQL 16 in Docker on the VPS | Standalone, backed up, no vendor |
| ORM | Drizzle ORM (or Prisma if the team prefers) | Typed schema, SQL migrations, small footprint. Decide before phase 2 |
| Auth (admin) | Single admin account; email + password (Argon2id); httpOnly secure session cookie stored in Postgres; optional TOTP 2FA | No third-party identity provider |
| Media | Originals in a private volume (`/data/media/originals`); derivatives generated by `sharp` (AVIF + WebP + JPEG fallback, 3 widths) into `/data/media/public`; video transcoded with ffmpeg to H.264 MP4 720p plus poster | Local, cheap, fast. Can move to S3-compatible storage later with the same API |
| Email | SMTP via Nodemailer. Outbound notifications to Mary; replies sent from admin | Works with any SMTP provider or her own mailbox |
| Email queue | `outbox` table; worker retries failed sends | Contact form never loses a message |
| Spam protection | Honeypot field, minimum fill time, per-IP rate limit (Postgres or in-memory), optional Cloudflare Turnstile | No third-party tracking |
| Fonts | Self-hosted via `next/font/local` | No external font request at build |
| Hosting | Docker Compose on the VPS: `app` (Next.js standalone), `db` (Postgres), `proxy` (Caddy with automatic TLS), `backup` (cron) | One command to deploy; reproducible |
| Backups | Nightly `pg_dump` + media rsync to an off-VPS location; restore tested once | Non-negotiable for a portfolio with an archive |
| Analytics | Optional self-hosted Plausible or none | Privacy-friendly, no Google dependency |
| Tests | Vitest for data/validation; Playwright smoke test for the main flows | Enough to keep it safe without over-building |
| CI | GitHub Actions: lint, typecheck, test, build | Catches the build failure found in this audit |

### 4.2 Configuration

Single `.env` (never committed) with an `.env.example` committed:

```
DATABASE_URL=postgres://...
SESSION_SECRET=...
ADMIN_EMAIL=...
MEDIA_ROOT=/data/media
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
MAIL_FROM="Stella Arts <hello@...>"
MAIL_TO=...              # Mary's inbox for enquiries
PUBLIC_SITE_URL=https://...
TURNSTILE_SITE_KEY=      # optional
TURNSTILE_SECRET=        # optional
```

No `NEXT_PUBLIC_SUPABASE_*` variables remain.

### 4.3 Data model (v1)

- `artworks` — id, slug (unique), title, description, story, discipline
  (`art | journalism`), subject (`portrait | landscape | nature | wildlife |
  character | cultural | video | photography`), medium, year, dimensions,
  availability (`available | commissioned | sold | not_for_sale`), featured,
  display_order, published, created_at, updated_at
- `artwork_media` — id, artwork_id, kind (`image | video`), original_path,
  derivative paths, width, height, alt_text, position, poster_path
- `services` — id, slug, title, summary, description, starting_price,
  currency, price_note, turnaround, includes (text array), active,
  display_order
- `testimonials` — id, client_name, client_role, quote, rating, consent_confirmed
  (boolean, required to publish), published, display_order
  *(Publish only with written consent from the client.)*
- `inquiries` — id, name, email, phone (optional), service_id (optional),
  artwork_id (optional, from "enquire about this piece"), budget_range,
  timeline, message, reference_upload_path (optional), status
  (`new | read | replied | archived`), source_page, ip_hash, user_agent,
  created_at, replied_at
- `inquiry_messages` — id, inquiry_id, direction (`in | out`), subject, body,
  sent_at, smtp_message_id (for threading)
- `outbox` — id, kind, payload, status, attempts, last_error, created_at
- `site_settings` — key/value: bio, headline, contact email/phone, location,
  business hours, response time, social links, footer text, SEO defaults
- `admin_users`, `sessions` — for auth
- `audit_log` — who changed what, when (admin actions)

Migrations live in the repo (`db/migrations`). The old Supabase migration is
kept for history and marked as superseded.

### 4.4 Image and video pipeline

1. Mary (or Dovepeak) uploads through admin, or we bulk-import the folder.
2. Each file is checked (type, size limit, dimensions). Rejects video over the
   limit and reports why.
3. `sharp` writes: thumbnail (600px), card (1200px), large (2000px), each as
   AVIF and WebP with JPEG fallback. EXIF is stripped (location privacy).
4. Original stays on the private volume. Admin can re-generate derivatives.
5. Drawings get an optional crop/straighten step in admin (simple rotate +
   crop, not a full editor).
6. Videos: ffmpeg to 720p H.264 MP4 and a poster frame. Stored and served
   through the app with range requests, or via Caddy static.
7. Import script for the current folder: reads `public/portfolio-images/`,
   generates records from a CSV that Mary fills in (title, year, medium, subject,
   discipline, availability, featured, order). Nothing is published until she
   has reviewed it.

Removing `public/portfolio-images/` from git: add it to `.gitignore` and move the
originals to the VPS media volume; keep a copy in Dovepeak's backup.

### 4.5 Admin area

Routes under `/admin`, all server-side protected (middleware plus a check in
each handler; not client-only):

- **Login** — email + password, rate-limited, lockout after repeated failures,
  optional 2FA.
- **Dashboard** — new enquiries count, last 7 days, featured work status,
  missing-alt-text warnings.
- **Inquiries (inbox)** — list with status filters and search; detail view with
  the brief, service, artwork link and reference files. Actions: mark read,
  reply by email (template picker, preview, send), archive, add internal note.
  Replies are stored in `inquiry_messages` and sent with proper `Reply-To` so
  the client's reply goes to Mary's inbox.
- **Artwork** — create/edit/delete, drag-to-reorder, drag-drop upload with
  progress, feature toggle, publish/draft, availability, bulk edit.
- **Services** — edit title, description, starting price, currency, includes,
  order, active.
- **Testimonials** — add, edit, publish only with consent confirmed.
- **Site settings** — bio, headline, contact details, hours, response time,
  social links, SEO defaults.
- **Email settings** — SMTP test button; send test email; show last 20 outbox
  events.

Email notifications: on every new enquiry, Mary gets an email with the brief and
a link to the admin inbox. Optional auto-reply to the client with the
confirmation text and the response time from site settings.

### 4.6 Contact and commission brief

The form becomes a structured brief, which is what makes it useful:

- Name, email, phone (optional), location
- Service type (select from `services`), or "Not sure"
- Subject: portrait / landscape / nature / wildlife / video / other
- Size, format, and deadline (optional)
- Budget range (select, currency aligned with services)
- Reference images (up to 5, max 10 MB each, image types only)
- Message
- Honeypot + minimum fill time + rate limit
- Server-side validation (zod) and clear per-field errors
- On success: a confirmation panel that states exactly what happens next

Enquire-about-this-piece buttons pre-fill subject and artwork.

### 4.7 SEO and performance

- Server-rendered pages with per-page metadata; OG images for work and services.
- `sitemap.xml` from published content; `robots.txt`; canonical URLs.
- JSON-LD: `Person` on About, `VisualArtwork` on work detail, `Service` on
  services, `ContactPoint` on contact.
- Core Web Vitals target: LCP under 2.5 s on mobile, using AVIF/WebP and
  `next/image` with explicit sizes. Lazy video.
- Local business presence (Google Business Profile) is a manual task for
  Mary; list it in the handover.

### 4.8 Accessibility

- WCAG 2.2 AA contrast; visible focus states; keyboard-only navigation for the
  lightbox and mobile menu.
- Real alt text on every image (required field in admin; default to title and
  medium).
- Forms: labels, error messages linked with `aria-describedby`, status messages
  in a live region.

### 4.9 Deployment

- `docker-compose.yml`: `app`, `db`, `proxy` (Caddy), `backup`; volumes for
  Postgres data and media.
- Build the app image from the repo; run migrations on container start.
- Health endpoint `/api/health`.
- Environment from `.env` on the VPS; secrets never in git.
- Deploy script: `git pull && docker compose up -d --build`, with a rollback to the
  previous image tag.
- Basic monitoring: uptime check on `/` and `/api/health`; disk usage alert
  (media grows).
- Runbook in `docs/RUNBOOK.md`: restore from backup, rotate SMTP password,
  reset admin password.

---

## 5. Phased delivery

Each phase ends in a working, deployable state.

**Phase 0 — Stabilize (1–2 days)**
- Fix the build: `.env.example`, remove the build-time Supabase dependency,
  re-enable lint in build, delete unused dependencies.
- Decide content blockers (see §6) and collect Mary's facts.
- Move `public/portfolio-images/` out of git; add to `.gitignore`.
- Rename files with spaces/brackets (in the copy used for import).

**Phase 1 — Foundation (3–5 days)**
- Upgrade Next.js and dependencies; keep the existing pages temporarily on the
  new base.
- Postgres via Docker Compose; Drizzle schema and migrations; seed script with
  placeholder-free data (Mary's real records only).
- Data access layer (`lib/data/*`) so pages never talk to the database directly.
- Self-hosted fonts; design tokens (colors, type scale, spacing).

**Phase 2 — Public site (1–2 weeks)**
- Home, Work (grid + detail + lightbox), Series (optional), Services (+ detail),
  Journalism, About, Contact (brief form with server handling).
- Media pipeline and import script; derivatives generated.
- SEO: metadata, sitemap, robots, JSON-LD, OG images.
- Accessibility pass; responsive QA on iPhone and Android sizes.

**Phase 3 — Admin and email (1–2 weeks)**
- Auth (login, sessions, rate limit, 2FA optional).
- Artwork, services, testimonials, settings editors; upload pipeline in admin.
- Inquiry inbox, status, reply by email, internal notes.
- Outbox queue, notification emails, auto-reply, SMTP test.

**Phase 4 — Launch (3–5 days)**
- VPS setup (Docker, Caddy TLS, firewall, SSH keys only).
- Backups tested with a restore drill.
- Playwright smoke tests; Lighthouse and accessibility checks; content review
  with Mary.
- Handover: Mary's admin guide (one page, with screenshots), runbook, domain and
  DNS notes, Google Business Profile checklist.

Total: roughly 4–6 weeks of focused work, depending on how much content
Mary can supply quickly.

---

## 6. Decisions and inputs needed from Mary / Dovepeak

These block implementation. Without them, Phase 2 cannot publish real content.

1. **Name and brand.** "Stella Arts", "MaryStella Knight", "Mary Stella Knight",
   or another? One name for the site, the footer and the domain.
2. **Domain.** Which domain (and does it point at the VPS already)?
3. **Contact details.** Real public email, phone number, location shown to the
   public, and whether to show the phone at all.
4. **Mailboxes.** Which address receives enquiries, and which SMTP provider or
   mailbox the site should send from.
5. **Currency and prices.** KES, USD or both? Confirm the starting prices (the
   current USD numbers are placeholders from the seed data).
6. **Testimonials.** Who are the three seeded clients? If they are not real,
   they are removed. Real ones need written consent to publish.
7. **Claims to verify:** number of artworks, exhibitions, press, "trusted by
   corporate clients", KIPS and ICM credentials and exact names, the "Certified
   Journalist" wording, response time promise, business hours, service policies
   (rush orders, framing, revisions, certificate of authenticity).
8. **Work selection.** Which of the 59 files are public, which are for sale,
   and for each: title, year, medium, subject, featured yes/no. Mary is the
   right person for this, and it is the biggest task in the project.
9. **Journalism and video.** Any reel, clips or project list she can share.
   Without these, the journalism side will look thin.
10. **Photos.** Which studio photo is the main portrait (three near-duplicates
    are in `public/`).
11. **VPS details.** OS, whether Docker is installed, domain DNS access, and
    where the offsite backup should go.
12. **Admin owner.** Mary's login email, and whether 2FA is required.

---

## 7. Immediate actions (before any redesign)

1. Add `.env.example` and make the build pass without Supabase (temporary stub
   or delete the dependency with Phase 1).
2. Stop publishing the seeded testimonials and Pexels artwork.
3. Replace the placeholder phone and email with real values or remove them.
4. Remove the "100+", "exhibitions" and "24–48 hours" claims until Mary confirms.
5. Keep `public/portfolio-images/` out of git.

---

## 8. Out of scope for v1

- Online payment and deposits (add later with a provider; not needed to win
  enquiries).
- Print shop or e-commerce checkout for prints.
- Client gallery login for work-in-progress proofs (a good v2 feature).
- Multi-language (English first; Swahili can follow).
- Blog. A "journal" section can be added once there is regular content.
