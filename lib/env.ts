/**
 * Central access to environment configuration.
 *
 * Values are read lazily (not at import time) so that `next build` works
 * without a running database or mail provider.
 */

function read(name: string, fallback = ''): string {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? fallback : value.trim();
}

function required(name: string): string {
  const value = read(name);
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export const env = {
  get databaseUrl() {
    return required('DATABASE_URL');
  },
  get siteUrl() {
    return read('PUBLIC_SITE_URL', 'http://localhost:3000').replace(/\/$/, '');
  },
  get contactEmail() {
    return read('CONTACT_EMAIL');
  },
  get contactPhone() {
    return read('CONTACT_PHONE');
  },
  get resendApiKey() {
    return read('RESEND_API_KEY');
  },
  get mailFrom() {
    return read('MAIL_FROM');
  },
  get originalsDir() {
    return read('MEDIA_ORIGINALS_DIR', './data/originals');
  },
  get derivedDir() {
    return read('MEDIA_DERIVED_DIR', './data/derived');
  },
  get sessionDays() {
    return Number(read('SESSION_DAYS', '14'));
  },
  get secureCookies() {
    return read('PUBLIC_SITE_URL').startsWith('https://');
  },
};
