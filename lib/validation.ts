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

/** Progressively builds "+380 (XX) XXX-XX-XX" from whatever digits are typed so far. */
function buildUaPhoneMask(d: string): string {
  if (!d) return '';
  let out = `+380 (${d.slice(0, 2)}`;
  if (d.length >= 2) out += ')';
  if (d.length > 2) out += ` ${d.slice(2, 5)}`;
  if (d.length > 5) out += `-${d.slice(5, 7)}`;
  if (d.length > 7) out += `-${d.slice(7, 9)}`;
  return out;
}

/**
 * Live input mask for a UA phone <input>: call from onInput/onChange with the
 * input's current value, assign the result back to e.target.value. Strips
 * everything but digits, drops a leading 380 or 0 the user may type/paste,
 * caps the subscriber number at 9 digits, and re-renders the +380 (XX)
 * XXX-XX-XX mask as they type — so only a valid-shaped UA number fits.
 */
export function maskUaPhoneInput(raw: string): string {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('380')) d = d.slice(3);
  else if (d.startsWith('0')) d = d.slice(1);
  d = d.slice(0, 9);
  return buildUaPhoneMask(d);
}

export const authMessage = (m: string) =>
  m.includes('Invalid login') ? 'Невірний email або пароль'
  : m.includes('already registered') ? 'Цей email вже зареєстровано'
  : m.includes('Email not confirmed') ? 'Підтвердіть email: перевірте пошту'
  : m.toLowerCase().includes('password') ? 'Пароль має містити щонайменше 8 символів'
  : m.toLowerCase().includes('rate') ? 'Забагато спроб. Спробуйте пізніше'
  : 'Щось пішло не так. Спробуйте ще раз';
