// Regenerates every asset in ../assets and the STL block inside ../README.md.
//   npm run build            -> everything
//   node build.mjs hero      -> only files starting with "hero"
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { buildHero } from './hero.mjs';
import { buildScene } from './scene.mjs';
import { buildStl } from './stl.mjs';

const out = new URL('../assets/', import.meta.url);
await mkdir(out, { recursive: true });

const jobs = { 'hero.svg': buildHero, 'bedroom.svg': buildScene, 'jg-core.stl': buildStl };
const only = process.argv.slice(2);
for (const [file, fn] of Object.entries(jobs)) {
  if (only.length && !only.some((o) => file.startsWith(o))) continue;
  const data = await fn();
  await writeFile(new URL(file, out), data);
  console.log(`${file.padEnd(16)} ${(Buffer.byteLength(data) / 1024).toFixed(1)} KB`);
}

// Keep the README's interactive model in sync with assets/jg-core.stl.
const readmeUrl = new URL('../README.md', import.meta.url);
const readme = await readFile(readmeUrl, 'utf8');
const block = '<!-- stl:start -->\n```stl\n' + buildStl() + '```\n<!-- stl:end -->';
const next = readme.replace(/<!-- stl:start -->[\s\S]*?<!-- stl:end -->/, block);
if (next !== readme) {
  await writeFile(readmeUrl, next);
  console.log('README.md        STL block updated');
}
