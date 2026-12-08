import { build } from 'esbuild';
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = join(root, 'out');
const child = spawnSync(process.execPath, ['scripts/build-pages.mjs'], {
  cwd: root, stdio: 'inherit', env: { ...process.env, NEXT_PUBLIC_BASE_PATH: '' }
});
if (child.status !== 0) process.exit(child.status || 1);

const temp = await mkdtemp(join(tmpdir(), 'javni-uvid-csv-'));
try {
  const modulePath = join(temp, 'index.cjs');
  await build({ absWorkingDir: root, entryPoints: ['hosting/csv-index.ts'], bundle: true,
    format: 'cjs', platform: 'node', outfile: modulePath, define: { 'process.env.NEXT_PUBLIC_BASE_PATH': '""' } });
  const { csvIndex } = await import(pathToFileURL(modulePath).href);
  await writeFile(join(out, 'api/indeks/spisak.json'), JSON.stringify(csvIndex()));
  await cp(join(root, 'hosting/indeks.php'), join(out, 'api/indeks/index.php'));
  await cp(join(root, 'hosting/projekat.php'), join(out, 'projekat/index.php'));
  await mkdir(join(out, 'api/projekat-evidencija'), { recursive: true });
  await writeFile(join(out, 'api/projekat-evidencija/index.php'), "<?php define('JAVNI_UVID_PODACI', true); require __DIR__.'/../../projekat/index.php';\n");
  await cp(join(root, 'hosting/site.htaccess'), join(out, '.htaccess'));
} finally {
  await rm(temp, { recursive: true, force: true });
}
