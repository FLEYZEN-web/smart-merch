import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Реєстрація компанії',
  description: 'Створіть кабінет компанії в SMART MERCH, щоб отримувати сповіщення про нових клієнтів та аналітику.',
  alternates: { canonical: '/register' },
  robots: { index: false, follow: true },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
