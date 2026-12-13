import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import LandingScripts from '@/components/LandingScripts';
import { SITE_NAME, getSiteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: {
    absolute: 'SMART MERCH — Фізичний мерч × Цифрові можливості',
  },
  description:
    'Створюємо розумні фізичні речі з NFC та QR-технологіями: металевий гребінець, NFC-брелок відкривачка та автоароматизатор, які приводять клієнтів у ваш бізнес.',
  alternates: {
    canonical: '/',
  },
};

// Landing markup is kept as-is (ported 1:1 from the static site) and will be
// split into React components in a later step.
const html = fs.readFileSync(path.join(process.cwd(), 'content', 'page.html'), 'utf-8');

function buildJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: SITE_NAME,
        url: siteUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/icon-512.png`,
          width: 512,
          height: 512,
        },
        sameAs: ['https://t.me/SmartMerchOfficialBot'],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: SITE_NAME,
        inLanguage: 'uk',
        publisher: { '@id': `${siteUrl}/#organization` },
      },
      {
        '@type': 'ItemList',
        '@id': `${siteUrl}/#products`,
        name: 'Каталог розумного мерчу SMART MERCH',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            item: {
              '@type': 'Product',
              name: 'Металевий гребінець SMART MERCH',
              description:
                'Кишеньковий гребінець із матової нержавіючої сталі 316L із лазерним гравіюванням логотипу та QR-кодом.',
              image: `${siteUrl}/images/product-comb.jpg`,
              brand: { '@type': 'Brand', name: SITE_NAME },
              offers: {
                '@type': 'Offer',
                price: '850',
                priceCurrency: 'UAH',
                availability: 'https://schema.org/InStock',
                url: `${siteUrl}/#products`,
              },
            },
          },
          {
            '@type': 'ListItem',
            position: 2,
            item: {
              '@type': 'Product',
              name: 'Брелок-відкривачка SMART MERCH',
              description:
                'Сталевий брелок-відкривачка з вбудованим NFC-чіпом NTAG213 та QR-кодом для переходу у Telegram-бот бренду.',
              image: `${siteUrl}/images/product-opener.jpg`,
              brand: { '@type': 'Brand', name: SITE_NAME },
              offers: {
                '@type': 'Offer',
                price: '620',
                priceCurrency: 'UAH',
                availability: 'https://schema.org/InStock',
                url: `${siteUrl}/#products`,
              },
            },
          },
          {
            '@type': 'ListItem',
            position: 3,
            item: {
              '@type': 'Product',
              name: 'Автомобільний ароматизатор SMART MERCH',
              description:
                'Графітовий підвісний автоароматизатор із QR-кодом для автобізнесу, сервісів та повторного запису.',
              image: `${siteUrl}/images/product-freshener.jpg`,
              brand: { '@type': 'Brand', name: SITE_NAME },
              offers: {
                '@type': 'Offer',
                price: '390',
                priceCurrency: 'UAH',
                availability: 'https://schema.org/LimitedAvailability',
                url: `${siteUrl}/#products`,
              },
            },
          },
        ],
      },
    ],
  };
}

export default function Home() {
  const jsonLd = buildJsonLd();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
      <LandingScripts />
    </>
  );
}
