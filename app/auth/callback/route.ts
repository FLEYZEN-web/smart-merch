import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

// Email-confirmation link lands here: exchange the code for a session.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  if (code) {
    const { error } = await (await supabaseServer()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL('/cabinet', url.origin));
  }
  return NextResponse.redirect(new URL('/login', url.origin));
}
