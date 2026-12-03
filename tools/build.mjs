// Regenerates every asset in ../assets.
//   npm run build            -> everything
//   node build.mjs hero      -> only files starting with "hero"
//   node build.mjs repos     -> the repo cards and the README block that links them
import { mkdir, writeFile } from 'node:fs/promises';
import { buildHero } from './hero.mjs';
import { buildRepoCard, REPOS, writeReposBlock } from './repos.mjs';
import { buildLinkedin } from './linkedin.mjs';
import { buildStack } from './stack.mjs';
import { buildStats } from './stats.mjs';

const out = new URL('../assets/', import.meta.url);
await mkdir(new URL('repos/', out), { recursive: true });

const jobs = { 'hero.svg': buildHero, 'linkedin-banner.svg': buildLinkedin, 'stack.svg': buildStack, 'stats.svg': buildStats };
for (const repo of REPOS) jobs[`repos/${repo[0]}.svg`] = () => buildRepoCard(repo);

const only = process.argv.slice(2);
for (const [file, fn] of Object.entries(jobs)) {
  if (only.length && !only.some((o) => file.startsWith(o))) continue;
  const data = await fn();
  await writeFile(new URL(file, out), data);
  console.log(`${file.padEnd(36)} ${(Buffer.byteLength(data) / 1024).toFixed(1)} KB`);
}
if (!only.length || only.some((o) => 'repos'.startsWith(o))) await writeReposBlock();
