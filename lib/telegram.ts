import 'server-only';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export type LeadAlert = {
  id: string;
  name: string;
  niche: string;
  contact: string;
  contactType: string;
  product?: string | null;
  engraving: boolean;
  utmSource?: string | null;
  utmCampaign?: string | null;
};

const NICHES: Record<string, string> = {
  barber: 'Барбершоп / салон',
  cafe: 'Кафе / бар / магазин',
  auto: 'Автобізнес / сервіс',
  other: 'Інше',
};

/** Returns true if delivered. Never throws: a failed alert must not fail the lead. */
export async function notifyNewLead(l: LeadAlert): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return false;

  const lines = [
    '🆕 <b>Нова заявка SMART MERCH</b>',
    `👤 ${esc(l.name)}`,
    `🏷 ${esc(NICHES[l.niche] ?? l.niche)}`,
    `📞 ${esc(l.contact)} (${l.contactType})`,
    l.product ? `🛍 ${esc(l.product)}` : '',
    `✍️ Гравіювання/бот: ${l.engraving ? 'так' : 'ні'}`,
    l.utmSource ? `📈 Джерело: ${esc(l.utmSource)}${l.utmCampaign ? ' / ' + esc(l.utmCampaign) : ''}` : '',
    `#${l.id.slice(0, 8)}`,
  ].filter(Boolean);

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: lines.join('\n'), parse_mode: 'HTML' }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error('[telegram] sendMessage error', res.status, await res.text());
    }
    return res.ok;
  } catch (e) {
    console.error('[telegram] failed', e);
    return false;
  }
}
