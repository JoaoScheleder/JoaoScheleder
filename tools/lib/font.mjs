// Embeds a subset of JetBrains Mono (OFL) into an SVG as a base64 WOFF2 @font-face,
// so visitors see the same typeface even without the font installed
// (SVGs shown through <img> cannot load external fonts).
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import subsetFont from 'subset-font';

const FONT_DIR = process.env.FONT_DIR ?? join(homedir(), '.local/share/fonts/JetBrainsMono');
const FILES = {
  400: 'JetBrainsMonoNerdFontMono-Regular.ttf',
  700: 'JetBrainsMonoNerdFontMono-Bold.ttf',
  800: 'JetBrainsMonoNerdFontMono-ExtraBold.ttf',
};

export const FONT_STACK = `'JBM', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

/** @param {Record<number, string>} textByWeight characters each weight must cover */
export async function fontFaces(textByWeight) {
  const rules = [];
  for (const [weight, text] of Object.entries(textByWeight)) {
    const ttf = await readFile(join(FONT_DIR, FILES[weight]));
    const woff2 = await subsetFont(ttf, [...new Set(text)].join('') + ' ', { targetFormat: 'woff2' });
    rules.push(
      `@font-face{font-family:'JBM';font-weight:${weight};` +
        `src:url(data:font/woff2;base64,${woff2.toString('base64')}) format('woff2');}`,
    );
  }
  return rules.join('\n');
}
