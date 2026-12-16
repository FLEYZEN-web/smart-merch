import Link from 'next/link';
import type { Metadata } from 'next';
import AuthShell from '@/components/AuthShell';

export const metadata: Metadata = {
  title: '404 — Сторінку не знайдено',
  description: 'Запитану сторінку не знайдено. Поверніться на головну сторінку SMART MERCH.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <AuthShell
      title="404 — Сторінку не знайдено"
      sub="Схоже, посилання застаріло або такої сторінки не існує."
    >
      <div className="state-actions">
        <Link href="/" className="btn btn--primary btn--full">
          Повернутися на головну →
        </Link>
        <Link href="/#products" className="btn btn--secondary btn--full">
          Переглянути каталог мерчу
        </Link>
      </div>
    </AuthShell>
  );
}
