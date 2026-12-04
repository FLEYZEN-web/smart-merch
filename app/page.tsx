import fs from 'node:fs';
import path from 'node:path';
import Script from 'next/script';

// The landing is served straight from the frontend team's index.html: it is read
// and wrapped at request/build time, NEVER edited. The only additions made here are
// (1) a hidden honeypot input inside the order form and (2) the backend script.
const raw = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8');

const body = raw
  .slice(raw.indexOf('<body>') + 6, raw.indexOf('</body>'))
  .replace(/\s*<script src="js\/[^"]+"><\/script>/g, '') // scripts are loaded via <Script> below
  .replace(
    '<form id="orderForm" novalidate>',
    '<form id="orderForm" novalidate><div aria-hidden="true" style="position:absolute;left:-9999px;height:0;overflow:hidden"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>',
  );

const SCRIPTS = ['main', 'modals', 'quiz', 'calculator', 'bot-demo', 'form', 'leads-client'];

export default function Home() {
  return (
    <>
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: body }} />
      {SCRIPTS.map((s) => (
        <Script key={s} src={`/js/${s}.js`} strategy="afterInteractive" />
      ))}
    </>
  );
}
