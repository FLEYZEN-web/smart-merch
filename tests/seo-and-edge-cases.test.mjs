import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf-8');

test('SEO assets exist and og-image.png is 1200x630', () => {
  for (const rel of [
    'public/favicon.ico',
    'public/favicon.svg',
    'public/apple-touch-icon.png',
    'public/icon-192.png',
    'public/icon-512.png',
    'public/site.webmanifest',
    'public/images/og-image.png',
  ]) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing asset: ${rel}`);
  }

  // Verify PNG IHDR width & height bytes (bytes 16..23)
  const buf = fs.readFileSync(path.join(root, 'public/images/og-image.png'));
  assert.equal(buf.readUInt32BE(16), 1200, 'og-image width must be 1200px');
  assert.equal(buf.readUInt32BE(20), 630, 'og-image height must be 630px');

  const manifest = JSON.parse(read('public/site.webmanifest'));
  assert.equal(manifest.short_name, 'SMART MERCH');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
});

test('Landing HTML has exactly one <h1>, semantic landmarks, and alt on all images', () => {
  const html = read('content/page.html');
  const h1Matches = html.match(/<h1\b/gi) ?? [];
  assert.equal(h1Matches.length, 1, 'Landing page must have exactly one <h1>');

  for (const tag of ['<header', '<nav', '<main', '<footer', '<section']) {
    assert.ok(html.includes(tag), `Landing HTML must include ${tag}`);
  }

  const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
  assert.ok(imgTags.length >= 8, 'Expected at least 8 <img> elements');
  for (const img of imgTags) {
    assert.ok(/\balt="/i.test(img), `Image missing alt attribute: ${img}`);
  }
});

test('SEO technical routes and ErrorBoundaries exist', () => {
  for (const rel of [
    'app/robots.ts',
    'app/sitemap.ts',
    'app/not-found.tsx',
    'app/error.tsx',
    'app/global-error.tsx',
    'app/cabinet/loading.tsx',
    'app/login/layout.tsx',
    'app/register/layout.tsx',
  ]) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing route/boundary: ${rel}`);
  }

  const pageTsx = read('app/page.tsx');
  assert.ok(pageTsx.includes('application/ld+json'), 'Home page must include JSON-LD');
  assert.ok(pageTsx.includes('Organization') && pageTsx.includes('Product'));
});

test('iOS Safari and edge-case CSS rules are configured', () => {
  const sectionsCss = read('public/css/sections.css');
  const modalsCss = read('public/css/modals.css');
  const baseCss = read('public/css/base.css');

  // >= 16px on inputs to prevent iOS Safari focus auto-zoom
  assert.match(sectionsCss, /\.form-input,\s*\.form-select\s*\{[^}]*font-size:\s*16px/s);
  // 100dvh / 92dvh and smooth modal scrolling on iOS
  assert.ok(modalsCss.includes('100dvh'), 'Modal must use 100dvh');
  assert.ok(modalsCss.includes('92dvh'), 'Mobile bottom sheet must use 92dvh');
  assert.ok(modalsCss.includes('-webkit-overflow-scrolling: touch'));
  assert.ok(baseCss.includes('100dvh'), 'AuthShell must use 100dvh');
  assert.ok(baseCss.includes('overflow-x: clip'), 'Root must prevent horizontal overflow');
  assert.ok(sectionsCss.includes('overflow-wrap: anywhere'), 'Long text must wrap cleanly');
  assert.ok(sectionsCss.includes('text-overflow: ellipsis'), 'Context pill must truncate with ellipsis');
});
