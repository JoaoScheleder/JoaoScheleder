// Regenerates every asset in ../assets.
//   npm run build            -> everything
//   node build.mjs hero      -> only files starting with "hero"
import { mkdir, writeFile } from 'node:fs/promises';
import { buildHero } from './hero.mjs';
import { buildScene } from './scene.mjs';
import { buildTerminal } from './terminal.mjs';

const out = new URL('../assets/', import.meta.url);
await mkdir(out, { recursive: true });

const jobs = { 'hero.svg': buildHero, 'bedroom.svg': buildScene, 'terminal.svg': buildTerminal };
const only = process.argv.slice(2);
for (const [file, fn] of Object.entries(jobs)) {
  if (only.length && !only.some((o) => file.startsWith(o))) continue;
  const data = await fn();
  await writeFile(new URL(file, out), data);
  console.log(`${file.padEnd(16)} ${(Buffer.byteLength(data) / 1024).toFixed(1)} KB`);
}

