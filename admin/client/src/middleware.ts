import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Proxy API requests
  if (path.startsWith('/api/')) {
    const proxyUrl = process.env.API_PROXY_URL || 'http://localhost:3001';
    const targetUrl = new URL(path, proxyUrl);
    targetUrl.search = request.nextUrl.search;
    
    console.log(`[Middleware] Proxying ${path} to ${targetUrl.toString()}`);
    return NextResponse.rewrite(targetUrl);
  }

  // Define public paths
  const isPublicPath = path === '/login';

  // Check if admin_token cookie exists (don't verify JWT client-side for security)
  const hasToken = !!request.cookies.get('admin_token')?.value;

  if (isPublicPath && hasToken) {
    // Redirect to home if cookie exists (assuming logged in)
    return NextResponse.redirect(new URL('/', request.nextUrl));
  }

  if (!isPublicPath && !hasToken) {
    // Redirect to login if no cookie found
    return NextResponse.redirect(new URL('/login', request.nextUrl));
  }

  // For protected pages, the API will validate the JWT on each request
  // If the JWT is invalid/expired, API endpoints will return 401
}

export const config = {
  matcher: [
    '/',
    '/users',
    '/transactions',
    '/login',
    '/api/:path*',
  ],
};
