// Every text colour on every surface, in both themes, meets WCAG AA for body text (4.5:1).
// The check runs on the design tokens, so it holds whatever a browser's accessibility tool reports.
import { readFileSync } from 'node:fs';

const tokens = JSON.parse(readFileSync('design/tokens.json', 'utf8')).color.tokens;
const value = (name, theme) => tokens.find((t) => t.name === name)?.value?.[theme];
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const TEXT = ['ink', 'ink-muted', 'ink-dim', 'brass'];
const SURFACES = ['surface-0', 'surface-1', 'surface-2'];
let fail = 0;
let lowest = Infinity;
for (const theme of ['dark', 'light']) {
  for (const fg of TEXT) for (const bg of SURFACES) {
    const r = ratio(value(fg, theme), value(bg, theme));
    lowest = Math.min(lowest, r);
    if (r < 4.5) { fail++; console.error(`contrast: ${fg} on ${bg} (${theme}) is ${r.toFixed(2)}:1, below 4.5:1`); }
  }
}
if (fail) process.exit(1);
console.log(`contrast: ${TEXT.length * SURFACES.length * 2} text/surface pairs meet 4.5:1 (lowest ${lowest.toFixed(2)}:1).`);
