import { en, type Dict } from '../i18n/en';
import { fr } from '../i18n/fr';
import factsFile from '../data/facts.json';

export const LANGS = ['en', 'fr'] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (x: unknown): x is Lang => x === 'en' || x === 'fr';
export const other = (lang: Lang): Lang => (lang === 'en' ? 'fr' : 'en');

/**
 * French typography, applied once to the French dictionary so the source stays easy to edit:
 * a no-break space before ":" and a narrow no-break space before ";", "?" and "!", so the mark
 * never starts a line; the same inside « guillemets ».
 */
const frTypo = (s: string): string =>
  s
    .replace(/ :/g, '\u00A0:')
    .replace(/ ([;?!])/g, '\u202F$1')
    .replace(/« /g, '«\u00A0')
    .replace(/ »/g, '\u00A0»');
const deepMap = <T,>(o: T, f: (s: string) => string): T =>
  (typeof o === 'string'
    ? f(o)
    : Array.isArray(o)
      ? o.map((x) => deepMap(x, f))
      : Object.fromEntries(Object.entries(o as object).map(([k, v]) => [k, deepMap(v, f)]))) as T;

const dicts: Record<Lang, Dict> = { en, fr: deepMap(fr, frTypo) };
export const dict = (lang: Lang): Dict => dicts[lang];

type Fact = {
  label: string;
  value?: number;
  prefix?: string;
  suffix?: string;
  text?: Record<Lang, string>;
  source: string;
  asOf: string;
};
export const FACTS = (factsFile as { facts: Record<string, Fact> }).facts;

const nf: Record<Lang, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-GB'),
  fr: new Intl.NumberFormat('fr-FR'),
};

export function factText(id: string, lang: Lang): string {
  const f = FACTS[id];
  if (!f) throw new Error(`Unknown fact ${id}`);
  if (f.text) return f.text[lang];
  if (typeof f.value !== 'number') throw new Error(`Fact ${id} has neither value nor text`);
  // fr-FR groups with a narrow no-break space: keep it, it is correct French typography.
  return `${f.prefix ?? ''}${nf[lang].format(f.value)}${f.suffix ?? ''}`;
}

export function factSource(id: string): string {
  const f = FACTS[id];
  if (!f) throw new Error(`Unknown fact ${id}`);
  return `${id} · ${f.source}`;
}

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Turns a dictionary string into safe HTML. {F12} prints a fact, {F12|words} prints the words;
 * both become <span class="fig" data-src="..."> so audit mode can show the source.
 * Other {name} placeholders are filled from `vars` (escaped).
 */
export function rich(lang: Lang, s: string, vars: Record<string, string | number> = {}): string {
  return esc(s).replace(/\{([A-Za-z0-9_]+)(?:\|([^}]*))?\}/g, (_m, key: string, words?: string) => {
    if (/^F\d{2}$/.test(key)) {
      const shown = words ?? esc(factText(key, lang));
      return `<span class="fig" data-src="${esc(factSource(key))}">${shown}</span>`;
    }
    if (key in vars) return esc(String(vars[key]));
    throw new Error(`Missing variable {${key}} in "${s}"`);
  });
}

/** Plain-text version of a dictionary string (for attributes, titles, aria labels). */
export function plain(lang: Lang, s: string, vars: Record<string, string | number> = {}): string {
  return s.replace(/\{([A-Za-z0-9_]+)(?:\|([^}]*))?\}/g, (_m, key: string, words?: string) => {
    if (/^F\d{2}$/.test(key)) return words ?? factText(key, lang);
    if (key in vars) return String(vars[key]);
    throw new Error(`Missing variable {${key}} in "${s}"`);
  });
}

const months: Record<Lang, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
  fr: new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
};
/** "28 Nov" / "28 nov." from an ISO date (UTC, so the day never shifts). */
export const shortDate = (iso: string, lang: Lang): string => months[lang].format(new Date(`${iso}T00:00:00Z`));

/** "2026-12-07 23:45 UTC" from an ISO timestamp, identical in both languages. */
export const stamp = (iso: string): string => `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;

/** Each page's slug per language. French slugs are French words, so the URL reads naturally. */
export const PATHS = {
  home: { en: '', fr: '' },
  work: { en: 'work', fr: 'parcours' },
  quantos: { en: 'quantos', fr: 'quantos' },
  research: { en: 'research', fr: 'recherche' },
} as const satisfies Record<string, Record<Lang, string>>;
export type PageKey = keyof typeof PATHS;
export const href = (lang: Lang, page: PageKey): string => {
  const slug = PATHS[page][lang];
  return `/${lang}/${slug ? slug + '/' : ''}`;
};
