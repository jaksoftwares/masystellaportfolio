import { cookies, headers } from 'next/headers';

export type Currency = 'KES' | 'USD';

export const CURRENCY_COOKIE = 'sa_currency';

/**
 * Which currency to show.
 *  1. The visitor's own choice (the KSh / USD switch), stored in a cookie.
 *  2. Otherwise, the country from the request: Kenya shows KSh, anywhere else shows USD.
 *     The country comes from the CDN header (cf-ipcountry) when present, or from the browser's language setting.
 *  3. If neither says anything, KSh, because the studio is based in Kenya.
 */
export async function getCurrency(): Promise<Currency> {
  const store = await cookies();
  const saved = store.get(CURRENCY_COOKIE)?.value;
  if (saved === 'KES' || saved === 'USD') return saved;

  const h = await headers();
  const country = (h.get('cf-ipcountry') ?? '').toUpperCase();
  if (country) return country === 'KE' ? 'KES' : 'USD';

  const language = h.get('accept-language') ?? '';
  const region = /-(\w{2})\b/i.exec(language)?.[1]?.toUpperCase();
  if (region) return region === 'KE' ? 'KES' : 'USD';

  return 'KES';
}
