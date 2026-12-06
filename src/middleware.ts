import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const userId = req.cookies.get('femora_user_id')?.value;
  const { pathname } = req.nextUrl;

  const isAuthPage = pathname === '/login' || pathname === '/register';
  const isPublicPage = pathname === '/privacy-policy' || pathname.startsWith('/privacy-policy/');

  if (!userId && !isAuthPage && !isPublicPage) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (userId && isAuthPage) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|manifest.json).*)'],
};