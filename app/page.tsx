import fs from 'node:fs';
import path from 'node:path';
import LandingScripts from '@/components/LandingScripts';

// Landing markup is kept as-is (ported 1:1 from the static site) and will be
// split into React components in a later step.
const html = fs.readFileSync(path.join(process.cwd(), 'content', 'page.html'), 'utf-8');

export default function Home() {
  return (
    <>
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
      <LandingScripts />
    </>
  );
}
