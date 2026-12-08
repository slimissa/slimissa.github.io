// Generates src/styles/tokens.css from design/tokens.json (the "After the Close" design system).
// `node tools/build-tokens.mjs --check` exits 1 if the committed file is out of date.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const SRC = 'design/tokens.json';
const OUT = 'src/styles/tokens.css';
const t = JSON.parse(readFileSync(SRC, 'utf8'));
const themes = t.color.themes.map((x) => x.id);
const first = themes[0];

const val = (v) => {
  const m = /^\{(.+)\}$/.exec(v);
  return m ? `var(--${m[1]})` : v;
};
const themed = (tokens, theme) =>
  tokens.map((tok) => {
    const raw = typeof tok.value === 'string' ? tok.value : tok.value[theme] ?? tok.value[first];
    return `  --${tok.name}: ${val(raw)};`;
  });

const lines = [`/* Generated from ${SRC} by tools/build-tokens.mjs. Do not edit by hand. */`];
for (const theme of themes) {
  const sel = theme === first ? `:root,\n[data-theme="${theme}"]` : `[data-theme="${theme}"]`;
  lines.push(`${sel} {`, `  color-scheme: ${theme === 'light' ? 'light' : 'dark'};`);
  lines.push(...themed(t.color.tokens, theme), ...themed(t.shadow.tokens, theme), '}');
}
lines.push(':root {');
for (const fam of ['spacing', 'radius', 'duration', 'easing']) {
  for (const tok of t[fam].tokens) lines.push(`  --${tok.name}: ${tok.value};`);
}
for (const [key, stack] of Object.entries(t.type.families)) {
  lines.push(`  --font-${key}: var(--ff-${key}), ${stack};`);
}
lines.push('}');
for (const group of t.type.groups) {
  for (const s of group.styles) {
    const family = s.family ?? group.family;
    const lh = typeof s.lineHeight === 'number' ? String(s.lineHeight) : s.lineHeight;
    lines.push(`.t-${s.name} {`);
    lines.push(`  font-family: var(--font-${family});`);
    lines.push(`  font-size: ${s.fontSize};`);
    lines.push(`  line-height: ${lh};`);
    lines.push(`  font-weight: ${s.fontWeight};`);
    if (s.letterSpacing) lines.push(`  letter-spacing: ${s.letterSpacing};`);
    if (family === 'mono') lines.push('  font-variant-numeric: tabular-nums;');
    lines.push('}');
  }
}
const css = lines.join('\n') + '\n';

if (process.argv.includes('--check')) {
  const current = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
  if (current !== css) {
    console.error(`${OUT} is out of date. Run: npm run tokens`);
    process.exit(1);
  }
  console.log(`${OUT} matches ${SRC}.`);
} else {
  writeFileSync(OUT, css);
  console.log(`Wrote ${OUT} (${themes.length} themes, ${t.color.tokens.length} colours).`);
}
