'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

export default function RetryButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className={`btn btn--primary btn--sm${pending ? ' btn--loading' : ''}`}
      disabled={pending}
      aria-busy={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {pending ? 'Оновлюємо...' : 'Спробувати ще раз'}
    </button>
  );
}
