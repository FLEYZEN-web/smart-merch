import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Daily ping (see vercel.json "crons"). Supabase Free pauses a project after ~7 days
 * without activity; one tiny query per day keeps it awake. Returns no data.
 * If CRON_SECRET is set in Vercel, Vercel sends it as "Authorization: Bearer ...".
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  try {
    const { error } = await supabaseAdmin()
      .from('leads')
      .select('id', { count: 'exact', head: true });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[keepalive] supabase unreachable (paused?)', e);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
