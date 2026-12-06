import { createHash, randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase-server';
import { notifyNewLead } from '@/lib/telegram';
import { emailNewLead } from '@/lib/email';

export const runtime = 'nodejs';

const PHONE_RE = /^\+380 \(\d{2}\) \d{3}-\d{2}-\d{2}$/;
const TG_RE = /^@[A-Za-z][A-Za-z0-9_]{3,31}$/;

const opt = (n: number) => z.string().trim().max(n).optional().nullable();

const Body = z.object({
  name: z.string().trim().min(2).max(100),
  niche: z.enum(['barber', 'cafe', 'auto', 'other']),
  contact: z.string().trim().min(4).max(64),
  engraving: z.boolean().default(true),
  product: opt(300),
  utm_source: opt(100),
  utm_medium: opt(100),
  utm_campaign: opt(100),
  referrer: opt(300),
  website: z.string().optional(), // honeypot: must stay empty
});

const RATE_LIMIT = 5; // submissions per IP per 10 minutes
const WINDOW_MS = 10 * 60 * 1000;
const memoryHits = new Map<string, number[]>();

function isMemoryRateLimited(ipHash: string): boolean {
  const now = Date.now();
  const recent = (memoryHits.get(ipHash) ?? []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    memoryHits.set(ipHash, recent);
    return true;
  }
  recent.push(now);
  memoryHits.set(ipHash, recent);
  return false;
}

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = Body.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_input' }, { status: 400 });
  const d = parsed.data;

  // Bots fill hidden fields. Pretend success, store nothing.
  if (d.website) return NextResponse.json({ ok: true });

  const contactType = PHONE_RE.test(d.contact) ? 'phone' : TG_RE.test(d.contact) ? 'telegram' : null;
  if (!contactType) return NextResponse.json({ error: 'invalid_contact' }, { status: 400 });

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const ipHash = createHash('sha256')
    .update((process.env.IP_HASH_SALT ?? '') + ip)
    .digest('hex');

  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.SUPABASE_SECRET_KEY?.trim(),
  );

  let db: ReturnType<typeof supabaseAdmin> | null = null;
  let leadId: string | null = null;
  let savedToDb = false;

  if (hasSupabase) {
    try {
      db = supabaseAdmin();
      const since = new Date(Date.now() - WINDOW_MS).toISOString();
      const { count } = await db
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .eq('ip_hash', ipHash)
        .gte('created_at', since);
      if ((count ?? 0) >= RATE_LIMIT) {
        return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
      }

      const { data, error } = await db
        .from('leads')
        .insert({
          name: d.name,
          niche: d.niche,
          contact: d.contact,
          contact_type: contactType,
          engraving: d.engraving,
          product_context: d.product || null,
          utm_source: d.utm_source || null,
          utm_medium: d.utm_medium || null,
          utm_campaign: d.utm_campaign || null,
          referrer: d.referrer || null,
          ip_hash: ipHash,
          user_agent: req.headers.get('user-agent')?.slice(0, 300) ?? null,
        })
        .select('id')
        .single();
      if (error || !data) throw error ?? new Error('insert failed');
      leadId = data.id;
      savedToDb = true;
    } catch (e) {
      // Fall back to alerts so a DB issue never drops a lead.
      console.error('[leads] supabase failed, falling back to alerts', e);
    }
  }

  if (!savedToDb && isMemoryRateLimited(ipHash)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  const info = {
    id: leadId ?? randomUUID(),
    name: d.name,
    niche: d.niche,
    contact: d.contact,
    contactType,
    product: d.product,
    engraving: d.engraving,
    utmSource: d.utm_source,
    utmCampaign: d.utm_campaign,
  };

  const [tg, email] = await Promise.allSettled([
    notifyNewLead(info),
    emailNewLead({ ...info, utmMedium: d.utm_medium }),
  ]);

  const tgOk = tg.status === 'fulfilled' && tg.value;
  const emailOk = email.status === 'fulfilled' && email.value;

  if (savedToDb && db && leadId && tgOk) {
    try {
      await db.from('leads').update({ telegram_notified: true }).eq('id', leadId);
    } catch (e) {
      console.error('[leads] failed to update telegram_notified', e);
    }
  }

  if (!savedToDb && !tgOk && !emailOk) {
    console.error('[leads] neither DB nor alert channels delivered the lead');
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
