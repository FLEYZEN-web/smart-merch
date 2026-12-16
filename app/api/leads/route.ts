import { createHash, randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase-server';
import { notifyNewLead } from '@/lib/telegram';
import { emailNewLead } from '@/lib/email';
import { PHONE_RE, TG_RE } from '@/lib/validation';
import { NICHES, NICHE_OTHER_MAX, validateNicheOther } from '@/lib/niches';

export const runtime = 'nodejs';

const opt = (n: number) => z.string().trim().max(n).optional().nullable();

const Body = z.object({
  name: z.string().trim().min(2).max(100),
  niche: z.enum(NICHES),
  niche_other: z.string().trim().max(NICHE_OTHER_MAX).optional().nullable(),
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
const MAX_MEMORY_KEYS = 5000;
const PRUNE_INTERVAL_MS = 5 * 60 * 1000;

const memoryHits = new Map<string, number[]>();
let lastPruneAt = Date.now();

function pruneMemoryHits(now: number): void {
  if (now - lastPruneAt < PRUNE_INTERVAL_MS && memoryHits.size < MAX_MEMORY_KEYS) return;
  lastPruneAt = now;
  for (const [key, timestamps] of memoryHits) {
    const recent = timestamps.filter((ts) => now - ts < WINDOW_MS);
    if (recent.length === 0) {
      memoryHits.delete(key);
    } else {
      memoryHits.set(key, recent);
    }
  }
  while (memoryHits.size >= MAX_MEMORY_KEYS) {
    const oldestKey = memoryHits.keys().next().value;
    if (!oldestKey) break;
    memoryHits.delete(oldestKey);
  }
}

function isMemoryRateLimited(ipHash: string): boolean {
  const now = Date.now();
  pruneMemoryHits(now);
  const recent = (memoryHits.get(ipHash) ?? []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    memoryHits.set(ipHash, recent);
    return true;
  }
  recent.push(now);
  memoryHits.set(ipHash, recent);
  return false;
}

function extractClientIp(req: Request): string {
  // Prefer proxy-controlled single-IP headers over client-spoofable x-forwarded-for head.
  const trusted =
    req.headers.get('x-vercel-forwarded-for') ??
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-real-ip');
  if (trusted?.trim()) {
    return trusted.split(',').map((s) => s.trim()).filter(Boolean).at(-1) ?? 'unknown';
  }
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    // Use rightmost IP appended by the reverse proxy rather than the client-controlled leftmost value.
    return xff.split(',').map((s) => s.trim()).filter(Boolean).at(-1) ?? 'unknown';
  }
  return 'unknown';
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

  const nicheOther = d.niche === 'other' ? (d.niche_other ?? '').trim() : null;
  if (validateNicheOther(d.niche, nicheOther ?? '')) {
    return NextResponse.json({ error: 'invalid_niche_other' }, { status: 400 });
  }

  const ip = extractClientIp(req);
  const ipHash = createHash('sha256')
    .update((process.env.IP_HASH_SALT ?? '') + ip)
    .digest('hex');

  // Synchronous in-memory gate runs before any async DB work to prevent burst race conditions
  // and protect the endpoint even if Supabase is unavailable or errors on count.
  if (isMemoryRateLimited(ipHash)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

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
      const { count, error: countError } = await db
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .eq('ip_hash', ipHash)
        .gte('created_at', since);

      if (countError || count === null) {
        throw countError ?? new Error('rate_limit_count_failed');
      }
      if (count >= RATE_LIMIT) {
        return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
      }

      const { data, error } = await db
        .from('leads')
        .insert({
          name: d.name,
          niche: d.niche,
          // Only sent when used, so older DBs without the column keep accepting other niches.
          ...(nicheOther ? { niche_other: nicheOther } : {}),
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
      // Fall back to alerts so a DB issue never drops a lead (memory rate limit already enforced above).
      console.error('[leads] supabase failed, falling back to alerts', e);
    }
  }

  const info = {
    id: leadId ?? randomUUID(),
    name: d.name,
    niche: d.niche,
    nicheOther,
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
