import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from '@/lib/auth/jwt';
import { paths } from '@/lib/paths';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const slug = pathname.split('/')[1];
  const loginPath = paths.orgAdminLogin(slug);

  if (pathname === loginPath) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get('session')?.value;
  const session = await decrypt(cookie);

  if (!session?.adminId) {
    return NextResponse.redirect(new URL(loginPath, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/:slug/admin/:path*',
};
