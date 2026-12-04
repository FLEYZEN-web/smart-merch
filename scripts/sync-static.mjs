// Copies the frontend team's original folders (css/, js/, images/) into public/
// so Next.js can serve them. The originals are never modified; public/ is git-ignored.
import { cpSync, mkdirSync, rmSync } from 'node:fs';

rmSync('public', { recursive: true, force: true });
mkdirSync('public', { recursive: true });
for (const dir of ['css', 'js', 'images']) cpSync(dir, `public/${dir}`, { recursive: true });
// Backend-only script that connects the existing order form to the API:
cpSync('backend/leads-client.js', 'public/js/leads-client.js');
