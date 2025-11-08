// Simplified middleware for minimal overhead

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Only add essential security headers
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');

  return response;
}

// Only run on API routes to minimize overhead
export const config = {
  matcher: ['/api/:path*'],
};
