// Rewrites the curated repos table in ../README.md. The list and blurbs live
// here; language comes from the GitHub API so it stays current.
// No dependencies, so the workflow can run it with plain `node`.
//   PROFILE_USER=JoaoScheleder GITHUB_TOKEN=... node tools/repos.mjs
import { readFile, writeFile } from 'node:fs/promises';

const user = process.env.PROFILE_USER ?? 'JoaoScheleder';
const REPOS = [
  ['cuda', 'GPU kernels: memory coalescing, shared memory, reduce, scan, streams'],
  ['vulkan_api_learning', 'Vulkan from scratch: swapchain, render passes, pipelines, sync'],
  ['golang-goroutines', 'Go concurrency: channels, select, mutexes, classic sync problems'],
  ['subscription_service', 'Go web service with background workers, PostgreSQL and Redis'],
  ['farmtech-iot', 'ESP32 irrigation controller: tested C++ firmware + Python'],
];

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'profile-readme' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const rows = [];
for (const [name, about] of REPOS) {
  const res = await fetch(`https://api.github.com/repos/${user}/${name}`, { headers });
  if (!res.ok) {
    console.warn(`skip ${name}: ${res.status}`);
    continue;
  }
  const r = await res.json();
  if (r.private) continue;
  const lang = r.language ? `\`${r.language}\`` : '';
  rows.push(`| [**${r.name}**](${r.html_url}) | ${about} | ${lang} |`);
}
const table = ['| repo | what | lang |', '|:--|:--|:--|', ...rows].join('\n');

const url = new URL('../README.md', import.meta.url);
const readme = await readFile(url, 'utf8');
const next = readme.replace(/<!-- repos:start -->[\s\S]*?<!-- repos:end -->/, `<!-- repos:start -->\n${table}\n<!-- repos:end -->`);
if (next !== readme) await writeFile(url, next);
console.log(`repos: ${rows.length}/${REPOS.length}`);
