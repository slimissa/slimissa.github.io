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
| `npm run check` | Types, the facts register, the EN/FR dictionaries (same keys, same placeholders, no bare numbers), security.txt not expiring, and AA contrast for every text colour on every surface in both themes |
| `node tools/build-tokens.mjs --check` | `tokens.css` matches `tokens.json` |
| `npm run test:html` | Every built page is valid HTML |
| `npm run test:a11y` | Playwright: axe (WCAG 2.2 AA) on every page in both themes, CSP violations, console errors, keyboard focus on every tab stop, the site without JavaScript, 200% zoom, forced colours, phone layout. `PW_ALL_BROWSERS=1` adds Firefox and WebKit (CI runs them in the `engines` job) |
| `npm run test:lighthouse` | Lighthouse: at least 95 in every category, under 50 KB of script, no third parties |
| `npm run og` | Re-renders the social preview images in `public/og/`, one per section and language (run after changing a title or lead) |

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

## Maintenance

**Add or update a number.** Add a line to [`src/data/facts.json`](src/data/facts.json): a label, the value (or `text` in both languages), the source and the date you read it. Use it in a dictionary as `{F50}` (prints the value) or `{F50|fifty}` (prints the words, keeps the source for audit mode). `npm run check` fails on an unknown fact, an unsourced fact, or a bare number in the copy. When a fact was read from a registry README ("registry 1.9.7"), the check warns as soon as that registry releases a new version, so you know to re-read it.

**Change the copy.** Edit [`src/i18n/en.ts`](src/i18n/en.ts) and [`src/i18n/fr.ts`](src/i18n/fr.ts) together: TypeScript and `check-i18n` fail if a key or a placeholder is missing on one side. Write French with plain spaces before `: ; ? !`; the build turns them into the right no-break spaces.

**Add a page.** Add its slug per language to `PATHS` in [`src/lib/i18n.ts`](src/lib/i18n.ts) and to `PAGES` in [`astro.config.mjs`](astro.config.mjs) (sitemap alternates), build it from `BaseLayout`, add it to the menu in `Header.astro`, then add its URLs to `PAGES` in the two test files and to both `lighthouserc*.json`. Run `npm run og` after adding a card for it in `tools/make-og.mjs`.

**Add a registry.** Once it is listed in the profile repository's `data/versions.json`, add its name to `REGISTRIES` in [`src/lib/versions.ts`](src/lib/versions.ts) (board and ticker), a card in `src/components/quantos/Registries.astro` with its facts, and a row in the roadmap.

**What runs by itself.**
- *Deploy*, every hour at minute 17 and on every push: rebuilds with the latest registry versions and publishes.
- *Keepalive*, weekly: re-enables the scheduled workflows, which GitHub turns off after 60 days without activity.
- *Monitor*, weekly: Lighthouse and the link checker on the live pages. Run it by hand with `gh workflow run monitor.yml`.
- *Security* (weekly and on every push), *Scorecard* (weekly), *Dependabot* (weekly, grouped).

**When the monitor opens an issue.** Open the run linked in the issue. A Lighthouse failure: download the `lighthouse` artifact of a CI run and read the failing page's report (`gh run download <id> -n lighthouse`). A broken link: fix or remove it, or add it to `lychee.toml` if the site blocks robots. Close the issue with the commit that fixes it.

**Once a year.** Renew `Expires` in [`public/.well-known/security.txt`](public/.well-known/security.txt) (the check fails 30 days before it lapses) and update the copyright year if the footer has not already.

## Licence

The code is under the [MIT licence](LICENSE). The words, the photograph and the CV PDFs are not: they are © Mohamed Salim Issa, all rights reserved.
