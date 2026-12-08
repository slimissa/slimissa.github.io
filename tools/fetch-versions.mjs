// Fetches the live registry versions from the GitHub profile repo at build time.
// On any failure (network, HTTP, shape) it keeps the committed copy and never fails the build.
// Writes src/data/versions.meta.json so the footer can say whether the data is live or saved.
import { readFileSync, writeFileSync } from 'node:fs';

const URL_ = 'https://raw.githubusercontent.com/slimissa/slimissa/master/data/versions.json';
const OUT = 'src/data/versions.json';
const META = 'src/data/versions.meta.json';

const REPO_KEYS = ['version', 'since', 'from', 'status', 'pushed_days_ago'];
const isIsoDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const isStamp = (s) => typeof s === 'string' && !Number.isNaN(Date.parse(s)) && /^\d{4}-\d{2}-\d{2}T/.test(s);

export function validate(d) {
  const errors = [];
  if (!d || typeof d !== 'object') return ['not an object'];
  if (!isStamp(d.generated_at)) errors.push('generated_at missing or not ISO-8601');
  if (!d.repos || typeof d.repos !== 'object') errors.push('repos missing');
  else {
    for (const [name, r] of Object.entries(d.repos)) {
      for (const k of REPO_KEYS) if (!(k in r)) errors.push(`repos.${name}.${k} missing`);
      if (r.version !== null && !/^v\d+\.\d+\.\d+$/.test(r.version)) errors.push(`repos.${name}.version malformed`);
      if (r.since !== null && !isIsoDate(r.since)) errors.push(`repos.${name}.since malformed`);
      if (!Number.isInteger(r.pushed_days_ago) || r.pushed_days_ago < 0) errors.push(`repos.${name}.pushed_days_ago malformed`);
    }
  }
  if (!Array.isArray(d.bumps)) errors.push('bumps missing');
  else d.bumps.forEach((b, i) => {
    if (!b || !isIsoDate(b.date) || typeof b.repo !== 'string' || typeof b.to !== 'string') errors.push(`bumps[${i}] malformed`);
  });
  return errors;
}

async function main() {
  const meta = { live: false, fetched_at: new Date().toISOString(), reason: '' };
  try {
    const res = await fetch(URL_, { signal: AbortSignal.timeout(10_000), headers: { 'cache-control': 'no-cache' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const errors = validate(data);
    if (errors.length) throw new Error(`invalid shape: ${errors.slice(0, 5).join('; ')}`);
    writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');
    meta.live = true;
    console.log(`versions.json: live data, generated ${data.generated_at}.`);
  } catch (err) {
    meta.reason = String(err && err.message ? err.message : err);
    const saved = JSON.parse(readFileSync(OUT, 'utf8'));
    const errors = validate(saved);
    if (errors.length) {
      console.error(`versions.json: fetch failed (${meta.reason}) AND the committed copy is invalid: ${errors.join('; ')}`);
      process.exit(1);
    }
    console.warn(`versions.json: fetch failed (${meta.reason}); building with the committed copy from ${saved.generated_at}.`);
  }
  writeFileSync(META, JSON.stringify(meta, null, 2) + '\n');
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
