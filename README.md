# slimissa.github.io

[![CI](https://github.com/slimissa/slimissa.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/slimissa/slimissa.github.io/actions/workflows/ci.yml)
[![Deploy](https://github.com/slimissa/slimissa.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/slimissa/slimissa.github.io/actions/workflows/deploy.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/slimissa/slimissa.github.io/badge)](https://scorecard.dev/viewer/?uri=github.com/slimissa/slimissa.github.io)

Personal website of Mohamed Salim Issa, in English and French: <https://slimissa.github.io>.

It has three readers. Recruiters read **Work**. Partners and contributors read **QuantOS**, a project of open reference-data registries for quantitative finance. Researchers read **Research**, on the CAGOULE cryptosystem.

## How the site keeps its word

- **Every number has a source.** Figures live in [`src/data/facts.json`](src/data/facts.json), each with where it comes from and when. Pages refer to them as `{F24}`; the checker fails the build on a bare number in the copy. Press <kbd>A</kbd> on any page (or the *Audit mode* button) to see the source next to each figure.
- **Versions are read, not typed.** Every build fetches `data/versions.json` from [slimissa/slimissa](https://github.com/slimissa/slimissa), validates it, and falls back to the committed copy if GitHub is unreachable. The site rebuilds every hour, so the release board follows the registries on its own.
- **No trackers, no cookies, no third-party requests.** Fonts and images are served from this site. A strict Content-Security-Policy (hashes, no `unsafe-inline`) is part of every page, and the tests fail on any violation.

## Stack

| Part | Choice |
| --- | --- |
| Framework | [Astro](https://astro.build) 7, static output, TypeScript (strictest) |
| Motion | Native View Transitions between pages, CSS animation, a few small scripts; `prefers-reduced-motion` is honoured everywhere |
| Design system | *After the Close*: tokens in [`design/tokens.json`](design/tokens.json), compiled to CSS by `tools/build-tokens.mjs` |
| Type | Libre Caslon Display and Text, IBM Plex Sans and Mono, self-hosted |
| Hosting | GitHub Pages, deployed by Actions with OIDC |

## Run it

Needs Node 22 (see `.nvmrc`).

```sh
npm ci
npm run dev          # http://localhost:4321
npm run build        # into dist/
npm run preview
```

## Checks

| Command | What it checks |
| --- | --- |
| `npm run check` | Types, the facts register, and the EN/FR dictionaries (same keys, same placeholders, no bare numbers) |
| `node tools/build-tokens.mjs --check` | `tokens.css` matches `tokens.json` |
| `npm run test:html` | Every built page is valid HTML |
| `npm run test:a11y` | Playwright: axe (WCAG 2.2 AA) on every page in both themes, CSP violations, console errors, keyboard behaviour, phone layout |
| `npm run test:lighthouse` | Lighthouse: at least 95 in every category, under 50 KB of script, no third parties |
| `npm run og` | Re-renders the social preview images in `public/og/` (run after changing the name, role or tagline) |

CI runs all of them, plus a link check. Security scanning runs gitleaks, CodeQL, zizmor on the workflows, and dependency review on pull requests. A weekly job re-checks the live site and opens an issue if anything drops.

## Layout

```
design/            design tokens (source of truth)
public/            files served as they are (favicon, robots.txt, security.txt, og images, CV PDFs)
src/data/          facts register and registry versions
src/i18n/          English and French dictionaries
src/lib/           i18n helpers and page slugs, contact details, versions, CSP-hashed inline scripts
src/components/    header, ticker, footer, theme toggle, and the home, work, quantos and research sections
src/pages/         home, quantos, [slug] (work/parcours, research/recherche), the root redirect, the 404 page
tools/             token compiler, version fetcher, checkers, OG renderer
tests/             Playwright tests
scripts/protect.sh branch protection for main
```

## Licence

The code is under the [MIT licence](LICENSE). The words and the photograph are not: they are © Mohamed Salim Issa, all rights reserved.
