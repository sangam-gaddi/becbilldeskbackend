import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// This is the proxy function (previously called middleware)
// Next.js 16 requires either a default export or named "proxy" export

export function proxy(request: NextRequest) {
  // For now, just pass through all requests
  // You can add custom logic here if needed
  
  return NextResponse.next();
}

// Optional: Configure which paths this proxy should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
