import { NextResponse, type NextRequest } from 'next/server';

/**
 * First line of defence for /admin: requests without a session cookie are sent to sign-in.
 * The cookie is only checked for presence here. Each admin page and action still validates
 * the session against the database (requireAdmin), so a forged cookie is useless.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === '/admin/login';
  const hasSession = Boolean(request.cookies.get('sa_admin')?.value);

  if (!isLogin && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  const response = NextResponse.next();
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};
