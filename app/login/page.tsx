'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { authMessage } from '@/lib/validation';

const MERCH_TYPES = [
  { num: '01', name: 'Пахучки' },
  { num: '02', name: 'Мікрофібра' },
  { num: '03', name: 'Ручки' },
];

export default function LoginPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [showPassword, setShowPassword] = useState(false);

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

          <form onSubmit={onSubmit} noValidate>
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

            {err && <p className="form-error" role="alert" style={{ display: 'block' }}>{err}</p>}

            <button type="submit" className="btn btn--primary btn--full" disabled={busy}>
              {busy ? 'Входимо...' : 'Увійти до кабінету →'}
            </button>

            <p className="auth-login__footnote">
              Ще не маєте доступу? Зверніться до команди SMART MERCH для отримання доступу
            </p>
          </form>
        </div>

        <aside className="auth-login__panel">
          <p className="auth-login__panel-eyebrow">SMART MERCH / BUSINESS</p>
          <h2 className="auth-login__panel-title">Від сканування до нового клієнта</h2>
          <p className="auth-login__panel-text">
            Три види мерчу. Три окремі джерела. Один кабінет для керування.
          </p>
          {MERCH_TYPES.map((item) => (
            <div className="auth-login__panel-item" key={item.num}>
              <span className="auth-login__panel-item-num">{item.num}</span>
              <span className="auth-login__panel-item-name">{item.name}</span>
            </div>
          ))}
          <p className="auth-login__panel-footnote">
            Доступ надає команда SMART MERCH після оплати.
          </p>
        </aside>
      </div>
    </main>
  );
}
