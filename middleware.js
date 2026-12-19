import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(req) {
  if (req.nextUrl.pathname === '/admin/login') return NextResponse.next();
  try {
    await jwtVerify(req.cookies.get('hx_session')?.value, new TextEncoder().encode(process.env.AUTH_SECRET));
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }
}
export const config = { matcher: ['/admin/:path*'] };
