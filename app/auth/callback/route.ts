import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

// Email-confirmation links and Google OAuth both land here: exchange the code for a
// session, then go to /cabinet (which sends unfinished profiles to /onboarding).
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  if (code) {
    try {
      const { error } = await (await supabaseServer()).auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL('/cabinet', url.origin));
    } catch (e) {
      console.error('[auth/callback] exchange failed', e);
    }
  }
  const failed = url.searchParams.has('error') || Boolean(code);
  return NextResponse.redirect(new URL(failed ? '/login?error=oauth' : '/login', url.origin));
}
