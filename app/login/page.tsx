'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import AuthShell, { Field } from '@/components/AuthShell';
import GoogleButton from '@/components/GoogleButton';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { authMessage } from '@/lib/validation';

export default function LoginPage() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [canRetry, setCanRetry] = useState(false);

  // /auth/callback sends ?error=oauth when Google sign-in was cancelled or failed.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('error') === 'oauth') {
      setErr('Вхід через Google не вдався або був скасований. Спробуйте ще раз.');
    }
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setErr('');
    setCanRetry(false);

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
    if (error) {
      setErr(authMessage(error.message));
      setCanRetry(error.message === 'network' || !error.message.includes('Invalid login'));
      return;
    }
    router.replace('/cabinet');
    router.refresh();
  }

  return (
    <AuthShell title="Вхід до кабінету" sub="Увійдіть, щоб керувати сповіщеннями вашої компанії.">
      <GoogleButton label="Увійти через Google" />
      <form ref={formRef} onSubmit={onSubmit} noValidate>
        <Field id="email" label="Email">
          <input id="email" name="email" type="email" className="form-input" autoComplete="email" maxLength={254} />
        </Field>
        <Field id="password" label="Пароль">
          <input id="password" name="password" type="password" className="form-input" autoComplete="current-password" maxLength={128} />
        </Field>
        {err && (
          <div className="state-banner state-banner--error state-banner--compact" role="alert">
            <p className="state-banner__text">{err}</p>
            {canRetry && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                disabled={busy}
                onClick={() => formRef.current?.requestSubmit()}
              >
                Спробувати ще раз
              </button>
            )}
          </div>
        )}
        <button
          type="submit"
          className={`btn btn--primary btn--full${busy ? ' btn--loading' : ''}`}
          disabled={busy}
          aria-busy={busy}
        >
          {busy ? 'Входимо...' : 'Увійти →'}
        </button>
        <p className="form-footnote">Немає акаунта? <Link href="/register">Зареєструватися</Link></p>
      </form>
    </AuthShell>
  );
}
