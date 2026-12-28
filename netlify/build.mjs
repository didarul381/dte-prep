// Copies the public files of the app to dist.
import { cp, mkdir, rm } from 'node:fs/promises';
await rm('dist', { recursive: true, force: true });
await mkdir('dist');
for (const f of ['index.html', 'manifest.json', 'style.css', 'sw.js', 'icons', 'img', 'js']) await cp(f, 'dist/' + f, { recursive: true });
