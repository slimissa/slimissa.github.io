// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const SITE = 'https://slimissa.github.io';
// Page slugs per language, as in src/lib/i18n.ts (PATHS), with the trailing slash.
const PAGES = [
  { en: '', fr: '' },
  { en: 'work/', fr: 'parcours/' },
  { en: 'quantos/', fr: 'quantos/' },
  { en: 'research/', fr: 'recherche/' },
];

/** @param {string} pkg @param {string} file */
const fsrc = (pkg, file) => `./node_modules/@fontsource/${pkg}/files/${file}`;

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  // No Markdown code blocks on this site; Shiki's inline styles would also clash with the CSP.
  markdown: { syntaxHighlight: false },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/404/') && page !== `${SITE}/`,
      // EN and FR slugs differ (/en/work/ and /fr/parcours/), so the alternates are listed by hand.
      serialize(item) {
        const pair = PAGES.find((p) => item.url === `${SITE}/en/${p.en}` || item.url === `${SITE}/fr/${p.fr}`);
        if (pair) {
          item.links = [
            { lang: 'en', url: `${SITE}/en/${pair.en}` },
            { lang: 'fr', url: `${SITE}/fr/${pair.fr}` },
            { lang: 'x-default', url: `${SITE}/en/${pair.en}` },
          ];
        }
        return item;
      },
    }),
  ],
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Libre Caslon Display',
      cssVariable: '--ff-display',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          { weight: 400, style: 'normal', src: [fsrc('libre-caslon-display', 'libre-caslon-display-latin-400-normal.woff2')] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Libre Caslon Text',
      cssVariable: '--ff-italic',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          { weight: 400, style: 'italic', src: [fsrc('libre-caslon-text', 'libre-caslon-text-latin-400-italic.woff2')] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'IBM Plex Sans',
      cssVariable: '--ff-sans',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          { weight: 400, style: 'normal', src: [fsrc('ibm-plex-sans', 'ibm-plex-sans-latin-400-normal.woff2')] },
          { weight: 500, style: 'normal', src: [fsrc('ibm-plex-sans', 'ibm-plex-sans-latin-500-normal.woff2')] },
          { weight: 600, style: 'normal', src: [fsrc('ibm-plex-sans', 'ibm-plex-sans-latin-600-normal.woff2')] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'IBM Plex Mono',
      cssVariable: '--ff-mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          { weight: 400, style: 'normal', src: [fsrc('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff2')] },
          { weight: 500, style: 'normal', src: [fsrc('ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff2')] },
        ],
      },
    },
  ],
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "manifest-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
        "object-src 'none'",
        // No upgrade-insecure-requests: GitHub Pages already serves only HTTPS and every resource is
        // same-origin, so it changed nothing live, while Safari applied it to http://localhost and
        // broke local previews and the WebKit tests.
      ],
    },
  },
});
