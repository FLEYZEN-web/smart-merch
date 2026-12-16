// Single source of truth for business niches (landing form, API, cabinet, alerts).
// Keep in sync with: content/page.html (#orderNiche), public/js/quiz.js,
// and the CHECK constraints in supabase/migrations/20261216000000_niches_school_other.sql.

export const NICHES = ['barber', 'cafe', 'auto', 'school', 'online_school', 'other'] as const;
export type Niche = (typeof NICHES)[number];

export const NICHE_LABELS: Record<Niche, string> = {
  barber: 'Барбершоп / салон',
  cafe: 'Кафе / бар / магазин',
  auto: 'Автобізнес / сервіс',
  school: 'Школа / навчальний заклад',
  online_school: 'Онлайн-школа',
  other: 'Інше',
};

export const NICHE_OTHER_MIN = 2;
export const NICHE_OTHER_MAX = 80;

export const isNiche = (v: unknown): v is Niche =>
  typeof v === 'string' && (NICHES as readonly string[]).includes(v);

/** "Інше: Фітнес-клуб" for other, plain label otherwise. */
export function nicheLabel(niche: string, other?: string | null): string {
  const base = isNiche(niche) ? NICHE_LABELS[niche] : niche;
  return niche === 'other' && other?.trim() ? `${base}: ${other.trim()}` : base;
}

/** Returns an error message, or null if valid. */
export function validateNicheOther(niche: string, other: string): string | null {
  if (niche !== 'other') return null;
  const t = other.trim();
  if (t.length < NICHE_OTHER_MIN) return 'Коротко опишіть ваш бізнес (мінімум 2 символи)';
  if (t.length > NICHE_OTHER_MAX) return `Максимум ${NICHE_OTHER_MAX} символів`;
  return null;
}
