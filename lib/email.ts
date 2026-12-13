import 'server-only';

// Email via Resend's HTTP API (https://resend.com). No SDK needed.
// Free tier is enough for lead alerts. Without a verified domain Resend only
// allows sending FROM onboarding@resend.dev TO the account owner's own email.

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export type SendEmailInput = { to: string | string[]; subject: string; html: string; text?: string };

/** Returns true if accepted by Resend. Never throws. */
export async function sendEmail(input: SendEmailInput): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'SMART MERCH <onboarding@resend.dev>';
  if (!key) return false;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from, ...input }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('[email] resend error', res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error('[email] failed', e);
    return false;
  }
}

export type LeadEmail = {
  id: string;
  name: string;
  niche: string;
  contact: string;
  contactType: string;
  product?: string | null;
  engraving: boolean;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
};

const NICHES: Record<string, string> = {
  barber: 'Барбершоп / салон',
  cafe: 'Кафе / бар / магазин',
  auto: 'Автобізнес / сервіс',
  other: 'Інше',
};

export async function emailNewLead(l: LeadEmail): Promise<boolean> {
  const to = (process.env.TEAM_EMAIL ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!to.length) return false;

  const rows: [string, string][] = [
    ["Ім'я", l.name],
    ['Ніша', NICHES[l.niche] ?? l.niche],
    [l.contactType === 'phone' ? 'Телефон' : 'Telegram', l.contact],
    ['Обраний товар / розрахунок', l.product ?? '—'],
    ['Гравіювання та бот', l.engraving ? 'так' : 'ні'],
    ['Джерело', [l.utmSource, l.utmMedium, l.utmCampaign].filter(Boolean).join(' / ') || 'пряме / невідоме'],
  ];
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px">
<h2 style="margin:0 0 12px">Нова заявка SMART MERCH</h2>
<table style="border-collapse:collapse;width:100%">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;color:#666">${esc(k)}</td><td style="padding:6px 10px;border-bottom:1px solid #eee"><b>${esc(v)}</b></td></tr>`,
    )
    .join('')}</table>
<p style="color:#999;font-size:12px">ID: ${esc(l.id)}</p></div>`;

  const cleanHeader = (s: string) => s.replace(/[\r\n]+/g, ' ').trim();

  return sendEmail({
    to,
    subject: `Нова заявка: ${cleanHeader(l.name)} (${cleanHeader(NICHES[l.niche] ?? l.niche)})`,
    html,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
  });
}
