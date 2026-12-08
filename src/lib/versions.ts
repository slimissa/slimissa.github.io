import data from '../data/versions.json';
import type { Lang } from './i18n';

type Repo = { version: string | null; since: string | null; from: string | null; status: string | null; pushed_days_ago: number };
type Bump = { date: string; repo: string; from: string | null; to: string };
type Versions = { generated_at: string; repos: Record<string, Repo>; bumps: Bump[] };

const v = data as unknown as Versions;
const metaFiles = import.meta.glob<{ default: { live: boolean; reason: string } }>('../data/versions.meta.json', { eager: true });
const meta = Object.values(metaFiles)[0]?.default ?? { live: false, reason: 'no fetch this build' };

/** Days a release counts as "new" (▲ on the ticker and the board). */
export const NEW_WINDOW_DAYS = 7;

export const generatedAt = v.generated_at;
export const isLive = meta.live;

/** The six registries shown on the board, in reading order. */
export const REGISTRIES = ['iso4217', 'iso3166', 'iso10383', 'exchange-calendar', 'corporate-actions', 'asset-identifiers'] as const;

export function repo(name: string): Repo {
  const r = v.repos[name];
  if (!r) throw new Error(`versions.json has no repo "${name}"`);
  return r;
}

/** True when the repo got a new version within NEW_WINDOW_DAYS of the data's own timestamp. */
export function isNew(name: string): boolean {
  const ref = Date.parse(v.generated_at);
  return v.bumps.some((b) => b.repo === name && ref - Date.parse(`${b.date}T00:00:00Z`) <= NEW_WINDOW_DAYS * 864e5);
}

/** Most recent version changes, newest first. */
export function latestBumps(n: number): Bump[] {
  return [...v.bumps].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n);
}

export type { Lang };
