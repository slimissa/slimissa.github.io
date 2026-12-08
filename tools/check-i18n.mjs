// Checks the EN and FR dictionaries beyond what TypeScript already enforces (same keys):
// no empty strings, the same {placeholders} on both sides, and no bare numbers.
// A number must come from the facts register ({F01}), be a year (20xx) or a month (09/2024, 2025–26),
// or sit inside a product or standard name listed in NAMES: those are names, not measurements.
import { loadDict as load } from './lib/dict.mjs';

const { en } = await load('src/i18n/en.ts');
const { fr } = await load('src/i18n/fr.ts');

const allow = ['404'];
const NAMES = [
  'Java 21', 'Spring Boot 3', 'Angular 17', 'Angular 18', 'PostgreSQL 16', 'Gradio 5',
  'SHA-256', 'Top 10', 'CodeClash v2.0', 'System Administration I',
  'ISO 4217', 'Apache 2.0',
  'Mersenne-64', '64-bit', '64 bits', 'x86-64', 'AES-256-GCM', 'v1.5.0',
];
const DATES = [/\b(0[1-9]|1[0-2])\/20\d\d\b/g, /\b20\d\d[–-]\d\d\b/g];
const strip = (s) => DATES.reduce((t, re) => t.replace(re, ' '), NAMES.reduce((t, n) => t.split(n).join(' '), s.replace(/\{[^}]*\}/g, ' ')));
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[p + k, v]] : flat(v, p + k + '.')));
const E = new Map(flat(en));
const F = new Map(flat(fr));
const errors = [];
const holes = (s) => [...s.matchAll(/\{([A-Za-z0-9_]+)(?:\|[^}]*)?\}/g)].map((m) => m[1]).sort().join(',');
const bare = (s) => (strip(s).match(/(?<![\p{L}\p{N}_])\d+(?![\p{L}\p{N}_])/gu) ?? []).filter((n) => !/^20\d\d$/.test(n) && !allow.includes(n));

for (const [k, v] of E) {
  if (!F.has(k)) errors.push(`fr is missing ${k}`);
  if (!v.trim()) errors.push(`en.${k} is empty`);
  const n = bare(v);
  if (n.length) errors.push(`en.${k} has bare number(s) ${n.join(', ')}: use a fact {Fxx}`);
}
for (const [k, v] of F) {
  if (!E.has(k)) errors.push(`fr has extra key ${k}`);
  if (!v.trim()) errors.push(`fr.${k} is empty`);
  const n = bare(v);
  if (n.length) errors.push(`fr.${k} has bare number(s) ${n.join(', ')}: use a fact {Fxx}`);
  if (E.has(k) && holes(E.get(k)) !== holes(v)) errors.push(`${k}: placeholders differ (en: ${holes(E.get(k))} / fr: ${holes(v)})`);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`i18n: ${E.size} strings in each language; keys and placeholders match; no bare numbers.`);
