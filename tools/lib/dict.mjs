// Loads the typed EN/FR dictionaries from plain Node: they are object literals, so strip the TypeScript and import them.
import { readFileSync } from 'node:fs';

export const loadDict = async (f) => {
  const src = readFileSync(f, 'utf8')
    .replace(/^import type .*$/gm, '')
    .replace(/^type .*$/gm, '')
    .replace(/^export type .*$/gm, '')
    .replace(/: Dict = /, ' = ')
    .replace(/ as const;/, ';');
  return import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
};
