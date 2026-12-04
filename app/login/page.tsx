'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import AuthShell, { Field } from '@/components/AuthShell';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { authMessage } from '@/lib/validation';

export default function LoginPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email')).trim();
    const password = String(f.get('password'));
    if (!email || !password) return setErr('Введіть email і пароль');
    setBusy(true);
    let error: { message: string } | null;
    try {
      ({ error } = await supabaseBrowser().auth.signInWithPassword({ email, password }));
    } catch {
      error = { message: 'network' };
    }
    setBusy(false);
    if (error) return setErr(authMessage(error.message));
    router.replace('/cabinet');
    router.refresh();
  }

  return (
    <AuthShell title="Вхід до кабінету" sub="Увійдіть, щоб керувати сповіщеннями вашої компанії.">
      <form onSubmit={onSubmit} noValidate>
        <Field id="email" label="Email"><input id="email" name="email" type="email" className="form-input" autoComplete="email" /></Field>
        <Field id="password" label="Пароль"><input id="password" name="password" type="password" className="form-input" autoComplete="current-password" /></Field>
        {err && <p className="form-error" role="alert" style={{ display: 'block' }}>{err}</p>}
        <button type="submit" className="btn btn--primary btn--full" disabled={busy}>{busy ? 'Входимо...' : 'Увійти →'}</button>
        <p className="form-footnote">Немає акаунта? <Link href="/register">Зареєструватися</Link></p>
      </form>
    </AuthShell>
  );
}
