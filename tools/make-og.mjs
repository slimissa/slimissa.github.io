// Renders the Open Graph cards (1200×630), one per section and language, into public/og/.
// Run by hand when a title or lead changes: `npm run og`. The PNGs are committed,
// so the build and CI never need a browser for this.
// PW_CHROMIUM=/path/to/chrome overrides the browser Playwright launches.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { loadDict } from './lib/dict.mjs';

const font = (pkg, file) =>
  `url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${pkg}/files/${file}`).toString('base64')}) format('woff2')`;
const faces = `
@font-face{font-family:D;src:${font('libre-caslon-display', 'libre-caslon-display-latin-400-normal.woff2')}}
@font-face{font-family:I;font-style:italic;src:${font('libre-caslon-text', 'libre-caslon-text-latin-400-italic.woff2')}}
@font-face{font-family:S;src:${font('ibm-plex-sans', 'ibm-plex-sans-latin-400-normal.woff2')}}
@font-face{font-family:S;font-weight:500;src:${font('ibm-plex-sans', 'ibm-plex-sans-latin-500-normal.woff2')}}
@font-face{font-family:M;src:${font('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff2')}}`;

const tokens = JSON.parse(readFileSync('design/tokens.json', 'utf8'));
const dark = Object.fromEntries(tokens.color.tokens.map((t) => [t.name, t.value?.dark]));
const c = (k, fallback) => (typeof dark[k] === 'string' && dark[k].startsWith('#') ? dark[k] : fallback);
const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

/** One card: a title, a body (HTML, already escaped), and an italic line in brass. */
const card = ({ title, body, tag, tagLang }) => `<!doctype html><html><head><meta charset="utf-8"><style>${faces}
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px}
body{background:${c('surface-0', '#14100D')};color:${c('ink', '#EDE6D6')};font-family:S;position:relative;overflow:hidden}
body::before{content:"";position:absolute;inset:0;background:radial-gradient(60% 80% at 82% 18%,rgba(201,164,92,.18),transparent 70%)}
.frame{position:absolute;inset:40px;border:1px solid ${c('line', '#3A3128')};border-radius:6px;padding:64px 72px;display:flex;flex-direction:column}
h1{font:400 104px/.92 D;letter-spacing:-.01em;max-width:960px}
.rule{width:220px;height:2px;background:${c('brass', '#C9A45C')};margin:36px 0 28px}
.role{font:400 28px/1.4 S;color:${c('ink-muted', '#B9AF9C')};max-width:900px}
.role b{font-weight:500;color:${c('ink', '#EDE6D6')}}
.tag{font:italic 400 30px/1.3 I;color:${c('brass', '#C9A45C')};margin-top:auto;max-width:760px}
.url{position:absolute;right:72px;bottom:64px;font:400 20px M;color:${c('ink-dim', '#8C8273')};letter-spacing:.02em}
</style></head><body><div class="frame">
<h1>${esc(title)}</h1><div class="rule"></div>
<p class="role">${body}</p>
${tag ? `<p class="tag"${tagLang ? ` lang="${tagLang}"` : ''}>${esc(tag)}</p>` : ''}
<p class="url">slimissa.github.io</p></div></body></html>`;

/** The four sections, from the same dictionaries the pages use. */
const cards = (d) => ({
  home: { title: d.person.name, body: `${esc(d.home.hero.role)}<br><b>${esc(d.home.hero.founder)}</b>`, tag: d.home.hero.tagline, tagLang: 'en' },
  work: { title: d.work.title, body: `<b>${esc(d.person.name)}</b><br>${esc(d.work.lead)}` },
  quantos: { title: d.qos.title, body: `<b>${esc(d.person.name)}</b><br>${esc(d.meta.quantos.desc)}`, tag: d.qos.principle },
  research: { title: d.res.title, body: `<b>${esc(d.person.name)}</b><br>${esc(d.res.lead)}`, tag: d.res.stamp },
});

const exe = process.env.PW_CHROMIUM;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
mkdirSync('public/og', { recursive: true });
for (const lang of ['en', 'fr']) {
  const mod = await loadDict(`src/i18n/${lang}.ts`);
  for (const [name, content] of Object.entries(cards(mod[lang]))) {
    await page.setContent(card(content), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const out = `public/og/${name}-${lang}.png`;
    writeFileSync(out, await page.screenshot({ type: 'png' }));
    console.log(`og: ${out}`);
  }
}
await browser.close();
