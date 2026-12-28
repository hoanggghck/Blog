import { NextResponse } from 'next/server';

import type { NextRequest } from 'next/server';

import { BACKEND_URL } from '@/lib/backend-url';

export const config = { matcher: ['/api/:path*', '/dashboard/:path*'] };

/** In production, the Caddyfile passes `/api` on before it gets here. A change to that part belongs in both. */
export function proxy(request: NextRequest) {
  // Not always a path of the two above: the matcher also accepts "/api" alone, and encoded ones such as "/%61pi/x".
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    // Set through the URL, never joined as text: "/api@evil.com" after an address would change the host.
    const url = new URL(BACKEND_URL);
    url.pathname = pathname.slice('/api'.length);
    url.search = search;
    // Passing the headers on tells the backend the address of the visitor. `rewrites()` in next.config.ts would not.
    return NextResponse.rewrite(url, { request: { headers: request.headers } });
  }

  if (pathname.startsWith('/dashboard') && !request.cookies.has('signedIn')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}
