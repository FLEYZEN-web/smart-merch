import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Refreshes the Supabase session cookie and guards /cabinet.
export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return res;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();

  const redirectWithCookies = (target: string) => {
    const redirectRes = NextResponse.redirect(new URL(target, req.url));
    res.cookies.getAll().forEach((cookie) => {
      redirectRes.cookies.set(cookie);
    });
    return redirectRes;
  };

  const path = req.nextUrl.pathname;
  if (!data.user && (path.startsWith('/cabinet') || path === '/onboarding')) {
    return redirectWithCookies('/login');
  }
  if (data.user && (path === '/login' || path === '/register')) {
    return redirectWithCookies('/cabinet');
  }
  return res;
}

export const config = { matcher: ['/cabinet/:path*', '/onboarding', '/login', '/register'] };
