// Every fact has a number or a text per language, a source and a date, and every fact used in
// the dictionaries or the components exists. Unused facts are listed, not failed: pages arrive
// one session at a time.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const { facts } = JSON.parse(readFileSync('src/data/facts.json', 'utf8'));
const errors = [];
for (const [id, f] of Object.entries(facts)) {
  if (!/^F\d{2}$/.test(id)) errors.push(`${id}: id must look like F01`);
  if (!f.source || !f.source.trim()) errors.push(`${id}: no source`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.asOf ?? '')) errors.push(`${id}: asOf must be YYYY-MM-DD`);
  const hasValue = typeof f.value === 'number' && Number.isFinite(f.value);
  const hasText = f.text && typeof f.text.en === 'string' && typeof f.text.fr === 'string';
  if (!hasValue && !hasText) errors.push(`${id}: needs a numeric value or text.en and text.fr`);
}
const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const used = new Set();
for (const file of walk('src').filter((f) => /\.(ts|astro)$/.test(f))) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/\{(F\d{2})(?:\|[^}]*)?\}|['"](F\d{2})['"]/g)) {
    const id = m[1] ?? m[2];
    used.add(id);
    if (!facts[id]) errors.push(`${file}: uses ${id}, which is not in the register`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const unused = Object.keys(facts).filter((id) => !used.has(id));
console.log(`facts: ${Object.keys(facts).length} in the register, ${used.size} used, all sourced.`);
if (unused.length) console.log(`  not used yet: ${unused.join(' ')}`);

// A fact read from a registry README names the release it was read from. When the live version has
// moved on, the number may have too: warn (CI shows it) without failing, so someone re-reads it.
const versions = JSON.parse(readFileSync('src/data/versions.json', 'utf8')).repos ?? {};
for (const [id, f] of Object.entries(facts)) {
  const m = /^(\S+) README.*\(registry (\d+\.\d+\.\d+)\)/.exec(f.source);
  const live = m && versions[m[1]]?.version;
  if (live && live !== `v${m[2]}`) {
    console.log(`::warning title=Fact ${id} may be stale::${id} was read from ${m[1]} ${m[2]}; the registry is now at ${live}. Re-read it and update src/data/facts.json.`);
  }
}
