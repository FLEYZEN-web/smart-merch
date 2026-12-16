import type { Metadata, Viewport } from 'next';
import { SITE_NAME, getSiteUrl } from '@/lib/site';

const siteUrl = getSiteUrl();
const defaultTitle = 'SMART MERCH — Фізичний мерч × Цифрові можливості';
const defaultDescription =
  'Створюємо розумні фізичні речі з NFC та QR-технологіями, які перетворюють звичайний подарунок на новий канал залучення клієнтів.';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#080a08',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: '%s — SMART MERCH',
  },
  description: defaultDescription,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    url: '/',
    siteName: SITE_NAME,
    title: defaultTitle,
    description: defaultDescription,
    images: [
      {
        url: '/images/og-image.png',
        width: 1200,
        height: 630,
        alt: defaultTitle,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: defaultTitle,
    description: defaultDescription,
    images: ['/images/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
  verification: {
    google: 'FNAW_Yd0TLrHZL-wrMkCFXq1uVKhxV0tgev3wNZTzGA',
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
