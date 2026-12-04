import fs from 'node:fs';
import path from 'node:path';
import Script from 'next/script';

// Landing markup is kept as-is (ported 1:1 from the static site) and will be
// split into React components in a later step.
const html = fs.readFileSync(path.join(process.cwd(), 'content', 'page.html'), 'utf-8');

const SCRIPTS = ['main', 'modals', 'quiz', 'calculator', 'bot-demo', 'form'];

export default function Home() {
  return (
    <>
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
      {SCRIPTS.map((s) => (
        <Script key={s} src={`/js/${s}.js`} strategy="afterInteractive" />
      ))}
    </>
  );
}
