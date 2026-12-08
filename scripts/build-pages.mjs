import { build } from 'esbuild';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = join(root, 'out');
const temp = await mkdtemp(join(tmpdir(), 'javni-uvid-pages-'));
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '/javni-uvid';
if (!/^([/][\w.-]+)*$/.test(base)) throw new Error('Neispravna osnovna putanja.');
const options = {
  absWorkingDir: root,
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  alias: { 'next/navigation': resolve(root, 'scripts/pages/navigation.ts') },
  define: { 'process.env.NEXT_PUBLIC_BASE_PATH': JSON.stringify(base), 'process.env.NODE_ENV': '"production"' }
};
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
function document(title, content) {
  return '<!doctype html><html lang="sr-Latn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + escape(title) + '</title><meta name="description" content="Pretražite zahteve za informacije, odgovore javnih institucija i dokumente iz Srbije.">' +
    '<link rel="icon" href="' + base + '/favicon.svg"><link rel="stylesheet" href="' + base + '/assets/arhiva.css">' +
    '<script type="module" src="' + base + '/assets/arhiva.js"></script></head><body><div id="archive">' + content + '</div></body></html>';
}
async function save(path, text) {
  const target = join(out, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, text);
}

try {
  await rm(out, { recursive: true, force: true });
  await cp(join(root, 'public'), out, { recursive: true });
  const css = (await readFile(join(root, 'app/globals.css'), 'utf8')).replaceAll("url('/font/", "url('../font/");
  await save('assets/arhiva.css', css + '\n#archive{min-height:100vh;display:flex;flex-direction:column}\n');
  await build({ ...options, entryPoints: ['scripts/pages/client.tsx'], platform: 'browser', minify: true, outfile: join(out, 'assets/arhiva.js') });
  await build({ ...options, entryPoints: ['scripts/pages/server.tsx'], platform: 'node', format: 'cjs', outfile: join(temp, 'render.cjs') });
  const { staticPage } = await import(pathToFileURL(join(temp, 'render.cjs')).href);
  const records = JSON.parse(await readFile(join(root, 'data/predmeti.json'), 'utf8'));
  const routes = ['/', '/institucije', '/doprinesi', '/o-arhivi', ...records.map(r => '/predmet/' + r.id)];
  for (const route of routes) {
    const { title, html } = await staticPage(route);
    await save(join(route, 'index.html'), document(title, html));
  }
  const missing = await staticPage('/404');
  await save('404.html', document(missing.title, missing.html));
  await save('api/indeks/index.html', document('Spisak dokumenata · Javni uvid',
    '<main class="shell subpage"><h1>Spisak dokumenata</h1><a id="csv-link" href="' + base + '/api/indeks/">Preuzmi CSV</a></main>'));
  await save('.nojekyll', '');
  console.log('GitHub Pages: ' + routes.length + ' stranica.');
} finally {
  await rm(temp, { recursive: true, force: true });
}
