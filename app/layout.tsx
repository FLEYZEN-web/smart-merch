import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SMART MERCH — Фізичний мерч × Цифрові можливості',
  description:
    'Створюємо розумні фізичні речі з NFC та QR-технологіями, які перетворюють звичайний подарунок на новий канал залучення клієнтів.',
  openGraph: {
    type: 'website',
    title: 'SMART MERCH — Фізичний мерч × Цифрові можливості',
    description:
      'Розумні фізичні речі з NFC та QR-технологіями, які перетворюють подарунок на новий канал залучення клієнтів.',
    images: ['/images/hero-nfc.jpg'],
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23080a08'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' font-family='Inter,sans-serif' font-weight='800' font-size='28' fill='%23c6ff36'%3ESM%3C/text%3E%3C/svg%3E",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/css/tokens.css" />
        <link rel="stylesheet" href="/css/base.css" />
        <link rel="stylesheet" href="/css/sections.css" />
        <link rel="stylesheet" href="/css/modals.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
