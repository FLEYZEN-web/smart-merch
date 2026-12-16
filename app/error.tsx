'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import AuthShell from '@/components/AuthShell';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[ErrorBoundary]', error);
  }, [error]);

  return (
    <AuthShell
      title="Щось пішло не так"
      sub="Виникла неочікувана помилка під час завантаження сторінки."
    >
      <div className="state-banner state-banner--error" role="alert">
        <p className="state-banner__title">Не вдалося відобразити вміст</p>
        <p className="state-banner__text">
          Спробуйте повторити дію або поверніться на головну сторінку.
        </p>
      </div>
      <div className="state-actions">
        <button type="button" className="btn btn--primary btn--full" onClick={() => reset()}>
          Спробувати ще раз
        </button>
        <Link href="/" className="btn btn--secondary btn--full">
          На головну
        </Link>
      </div>
    </AuthShell>
  );
}
