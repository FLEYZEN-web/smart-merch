import { createHash } from 'node:crypto';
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

  try {
    const db = supabaseAdmin();

    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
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

    // Alerts are best-effort and independent: one failing never blocks the other
    // or the lead (already saved). Awaited so serverless hosts don't cut them off.
    const info = {
      id: data.id,
      name: d.name,
      niche: d.niche,
      contact: d.contact,
      contactType,
      product: d.product,
      engraving: d.engraving,
      utmSource: d.utm_source,
      utmCampaign: d.utm_campaign,
    };
    const [tg] = await Promise.allSettled([
      notifyNewLead(info),
      emailNewLead({ ...info, utmMedium: d.utm_medium }),
    ]);
    if (tg.status === 'fulfilled' && tg.value) {
      await db.from('leads').update({ telegram_notified: true }).eq('id', data.id);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[leads] failed', e);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
