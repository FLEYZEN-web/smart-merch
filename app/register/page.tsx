'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import AuthShell, { Field } from '@/components/AuthShell';
import NicheFields, { readNiche } from '@/components/NicheFields';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { PHONE_RE, authMessage, formatUaPhone, maskUaPhoneInput } from '@/lib/validation';

export default function RegisterPage() {
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [alreadyExists, setAlreadyExists] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    const company = String(f.get('company')).trim();
    const name = String(f.get('name')).trim();
    const email = String(f.get('email')).trim();
    const password = String(f.get('password'));
    const phone = formatUaPhone(String(f.get('phone')));
    const nicheData = readNiche(f);

    const v: Record<string, string> = { ...nicheData.errors };
    if (company.length < 2) v.company = 'Вкажіть назву компанії';
    else if (company.length > 120) v.company = 'Максимум 120 символів';
    if (name.length < 2) v.name = "Вкажіть ім'я контактної особи";
    else if (name.length > 100) v.name = 'Максимум 100 символів';
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) v.email = 'Введіть коректний email';
    if (!PHONE_RE.test(phone)) v.phone = 'Формат: +380 (XX) XXX-XX-XX';
    if (password.length < 8) v.password = 'Щонайменше 8 символів';
    else if (password.length > 128) v.password = 'Максимум 128 символів';
    setErr(v);
    if (Object.keys(v).length) return;

    setBusy(true);
    let error: { message: string } | null;
    let identitiesCount: number | null = null;
    try {
      const res = await supabaseBrowser().auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${location.origin}/auth/callback`,
          data: {
            company_name: company,
            contact_name: name,
            phone,
            niche: nicheData.niche,
            niche_other: nicheData.niche_other,
          },
        },
      });
      error = res.error;
      identitiesCount = res.data.user?.identities?.length ?? null;
    } catch {
      error = { message: 'network' };
    }
    setBusy(false);

    if (error) {
      if (error.message.toLowerCase().includes('already')) return setAlreadyExists(true);
      return setErr({ form: authMessage(error.message) });
    }
    // Supabase does not surface an error for an email that is already
    // registered and confirmed (to avoid leaking which emails exist) — a
    // user object with an empty identities list is the documented signal.
    if (identitiesCount === 0) return setAlreadyExists(true);
    setDone(true);
  }

  if (alreadyExists)
    return (
      <AuthShell title="Акаунт вже існує" sub="Користувач із таким email вже зареєстрований.">
        <p className="form-card__sub">
          Спробуйте увійти з вашим паролем, або скористайтесь відновленням доступу на сторінці входу.
        </p>
        <Link href="/login" className="btn btn--primary btn--full" style={{ marginTop: 16 }}>
          До входу →
        </Link>
      </AuthShell>
    );

  if (done)
    return (
      <AuthShell title="Перевірте пошту" sub="Ми надіслали лист із посиланням для підтвердження.">
        <p className="form-card__sub">Після підтвердження email ви потрапите в особистий кабінет.</p>
        <Link href="/login" className="btn btn--secondary btn--sm" style={{ marginTop: 16 }}>До входу</Link>
      </AuthShell>
    );

  return (
    <AuthShell title="Реєстрація компанії" sub="Створіть кабінет, щоб отримувати сповіщення та аналітику.">
      <form ref={formRef} onSubmit={onSubmit} noValidate>
        <Field id="company" label="Назва компанії" error={err.company}>
          <input id="company" name="company" className="form-input" autoComplete="organization" maxLength={120} />
        </Field>
        <NicheFields errors={err} />
        <Field id="name" label="Контактна особа" error={err.name}>
          <input id="name" name="name" className="form-input" autoComplete="name" maxLength={100} />
        </Field>
        <Field id="email" label="Email" error={err.email}>
          <input id="email" name="email" type="email" className="form-input" autoComplete="email" maxLength={254} />
        </Field>
        <Field id="phone" label="Телефон" error={err.phone}>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            className="form-input"
            placeholder="+380 (__) ___-__-__"
            autoComplete="tel"
            maxLength={20}
            onInput={(e) => {
              e.currentTarget.value = maskUaPhoneInput(e.currentTarget.value);
            }}
          />
        </Field>
        <Field id="password" label="Пароль" error={err.password}>
          <input id="password" name="password" type="password" className="form-input" autoComplete="new-password" maxLength={128} />
        </Field>
        {err.form && (
          <div className="state-banner state-banner--error state-banner--compact" role="alert">
            <p className="state-banner__text">{err.form}</p>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              disabled={busy}
              onClick={() => formRef.current?.requestSubmit()}
            >
              Спробувати ще раз
            </button>
          </div>
        )}
        <button
          type="submit"
          className={`btn btn--primary btn--full${busy ? ' btn--loading' : ''}`}
          disabled={busy}
          aria-busy={busy}
        >
          {busy ? 'Створюємо...' : 'Зареєструватися →'}
        </button>
        <p className="form-footnote">Вже є акаунт? <Link href="/login">Увійти</Link></p>
      </form>
    </AuthShell>
  );
}
