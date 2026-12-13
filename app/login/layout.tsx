import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Вхід до кабінету',
  description: 'Увійдіть до особистого кабінету компанії SMART MERCH для керування сповіщеннями та заявками.',
  alternates: { canonical: '/login' },
  robots: { index: false, follow: true },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
