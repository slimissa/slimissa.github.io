// security.txt must not expire (RFC 9116). Fails 30 days before the Expires date, so the hourly
// deploy keeps working while there is still time to renew it: set a new date at most a year ahead.
import { readFileSync } from 'node:fs';

const txt = readFileSync('public/.well-known/security.txt', 'utf8');
const m = /^Expires:\s*(\S+)/m.exec(txt);
if (!m) { console.error('security.txt: no Expires line'); process.exit(1); }
const days = Math.floor((Date.parse(m[1]) - Date.now()) / 864e5);
if (!(days > 30)) {
  console.error(`security.txt: expires ${m[1]} (${days} days). Set Expires to a date within the next year.`);
  process.exit(1);
}
console.log(`security.txt: valid until ${m[1].slice(0, 10)} (${days} days).`);
