'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { authMessage } from '@/lib/validation';

export default function LoginPage() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [canRetry, setCanRetry] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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
      // Retry makes sense for a transient/server/network error, not for a
      // wrong password — there the user needs to type something different.
      setCanRetry(error.message === 'network' || !error.message.includes('Invalid login'));
      return;
    }
    router.replace('/cabinet');
    router.refresh();
  }

  return (
    <main className="auth-login">
      <header className="auth-login__header">
        <Link href="/" className="auth-login__logo">
          SMART MERCH<span>.</span>
        </Link>
        <span className="auth-login__tag">БІЗНЕС-КАБІНЕТ</span>
      </header>

      <div className="auth-login__grid">
        <div className="auth-login__card">
          <p className="auth-login__eyebrow">01 / ДОСТУП</p>
          <h1 className="auth-login__title">Вхід до кабінету бізнесу</h1>
          <p className="auth-login__subtitle">
            Керуйте своїм мерчем, переглядайте статистику та отримуйте нові заявки в одному місці
          </p>

          <form ref={formRef} onSubmit={onSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="email" className="form-label">Логін або email</label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                placeholder="name@company.ua"
                autoComplete="email"
              />
            </div>

            <div className="form-field">
              <label htmlFor="password" className="form-label">Пароль</label>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Введіть пароль"
                autoComplete="current-password"
              />
            </div>

            <button
              type="button"
              className="auth-login__toggle"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? 'Приховати пароль' : 'Показати пароль'}
            </button>

            <label className="auth-login__checkbox">
              <input type="checkbox" name="remember" />
              Запам&rsquo;ятати мене
            </label>

            <Link href="/#contacts" className="auth-login__forgot">
              Забули пароль?
            </Link>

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
              {busy ? 'Входимо...' : 'Увійти до кабінету →'}
            </button>

            <Link href="/register" className="btn btn--secondary btn--full" style={{ marginTop: 10 }}>
              Зареєструвати компанію
            </Link>

            <p className="auth-login__footnote">
              Виникли проблеми зі входом? Зверніться до команди SMART MERCH
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
