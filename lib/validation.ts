export const PHONE_RE = /^\+380 \(\d{2}\) \d{3}-\d{2}-\d{2}$/;
export const TG_RE = /^@[A-Za-z][A-Za-z0-9_]{3,31}$/;
export const WA_RE = /^\+[1-9]\d{9,14}$/;

/** "+380671234567" / "0671234567" -> "+380 (67) 123-45-67"; returns input if it can't. */
export function formatUaPhone(raw: string): string {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('380')) d = d.slice(3);
  else if (d.startsWith('0')) d = d.slice(1);
  if (d.length !== 9) return raw.trim();
  return `+380 (${d.slice(0, 2)}) ${d.slice(2, 5)}-${d.slice(5, 7)}-${d.slice(7, 9)}`;
}

export const authMessage = (m: string) =>
  m.includes('Invalid login') ? 'Невірний email або пароль'
  : m.includes('already registered') ? 'Цей email вже зареєстровано'
  : m.includes('Email not confirmed') ? 'Підтвердіть email: перевірте пошту'
  : m.toLowerCase().includes('password') ? 'Пароль має містити щонайменше 8 символів'
  : m.toLowerCase().includes('rate') ? 'Забагато спроб. Спробуйте пізніше'
  : 'Щось пішло не так. Спробуйте ще раз';
