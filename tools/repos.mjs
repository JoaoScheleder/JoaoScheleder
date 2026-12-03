// Rewrites the "latest repos" table in ../README.md from the GitHub API.
// No dependencies, so the workflow can run it with plain `node`.
//   PROFILE_USER=JoaoScheleder GITHUB_TOKEN=... node tools/repos.mjs
import { readFile, writeFile } from 'node:fs/promises';

const user = process.env.PROFILE_USER ?? 'JoaoScheleder';
const LIMIT = 6;
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'profile-readme' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const res = await fetch(`https://api.github.com/users/${user}/repos?type=owner&sort=pushed&per_page=50`, { headers });
if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
const repos = (await res.json())
  .filter((r) => !r.fork && !r.archived && !r.private && r.name.toLowerCase() !== user.toLowerCase())
  .slice(0, LIMIT);

const cell = (s) => s.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const rows = repos.map((r) => {
  const about = r.description ? `<br><sub>${cell(r.description)}</sub>` : '';
  const lang = r.language ? `\`${r.language}\`` : '';
  return `| [**${r.name}**](${r.html_url})${about} | ${lang} | ${r.pushed_at.slice(0, 10)} |`;
});
const table = ['| repo | lang | last push |', '|:--|:--|:--|', ...rows].join('\n');

const url = new URL('../README.md', import.meta.url);
const readme = await readFile(url, 'utf8');
const next = readme.replace(/<!-- repos:start -->[\s\S]*?<!-- repos:end -->/, `<!-- repos:start -->\n${table}\n<!-- repos:end -->`);
if (next !== readme) await writeFile(url, next);
console.log(`repos: ${repos.map((r) => r.name).join(', ')}`);
