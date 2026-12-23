import { NextResponse } from 'next/server';
import { CURRENCY_COOKIE } from '@/lib/currency';

export const dynamic = 'force-dynamic';

/** Saves the visitor's currency choice, then sends them back to the page they were on. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const to = url.searchParams.get('to') === 'USD' ? 'USD' : 'KES';
  const next = url.searchParams.get('next') ?? '/';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/';

  const response = NextResponse.redirect(new URL(safeNext, url.origin), 303);
  response.cookies.set(CURRENCY_COOKIE, to, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  });
  return response;
}
