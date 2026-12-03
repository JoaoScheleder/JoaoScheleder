// Writes lib/jbm-ascii.css: JetBrains Mono (OFL), printable ASCII plus a few
// symbols in regular weight and digits in extra bold,
// as base64 @font-face rules. Scripts that run in CI, where neither
// the font files nor subset-font are installed, embed this file instead.
//   node lib/font-cache.mjs
import { writeFile } from 'node:fs/promises';
import { fontFaces } from './font.mjs';

const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const css = await fontFaces({ 400: ascii + '❯·●—↗', 800: '0123456789,.+-kd' });
await writeFile(new URL('./jbm-ascii.css', import.meta.url), css + '\n');
console.log(`jbm-ascii.css ${(Buffer.byteLength(css) / 1024).toFixed(1)} KB`);
