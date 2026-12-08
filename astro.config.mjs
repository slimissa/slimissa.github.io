// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/** @param {string} pkg @param {string} file */
const fsrc = (pkg, file) => `./node_modules/@fontsource/${pkg}/files/${file}`;

export default defineConfig({
  site: 'https://slimissa.github.io',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  // No Markdown code blocks on this site; Shiki's inline styles would also clash with the CSP.
  markdown: { syntaxHighlight: false },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', fr: 'fr' } },
      filter: (page) => !page.endsWith('/404/') && page !== 'https://slimissa.github.io/',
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
        'upgrade-insecure-requests',
      ],
    },
  },
});
