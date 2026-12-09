import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['/en/', '/fr/', '/en/work/', '/fr/parcours/', '/en/quantos/', '/fr/quantos/', '/en/research/', '/fr/recherche/', '/404.html'];
const THEMES = ['dark', 'light'] as const;

/** Fails on any console error, including Content-Security-Policy violations. */
function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  // A blocked inline script or style also fires this event, even where the console stays quiet.
  void page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP blocked ${e.blockedURI || 'inline'} (${e.violatedDirective})`));
  });
  return errors;
}

for (const path of PAGES) {
  for (const theme of THEMES) {
    test(`${path} (${theme}): no accessibility violations, no console errors`, async ({ page, browserName }) => {
      const errors = watchConsole(page);
      await page.addInitScript((t) => { try { localStorage.setItem('theme', t); } catch { /* ignore */ } }, theme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const axe = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']);
      // In WebKit, axe misreads the background behind text on the raised (surface-1) sections now and
      // then, and flags ink at 15:1 as failing. Contrast is checked by Chromium and Firefox here, and
      // for every colour pair of both themes by tools/check-contrast.mjs.
      if (browserName === 'webkit') axe.disableRules(['color-contrast']);
      const results = await axe.analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test('home: lang, hreflang, canonical and JSON-LD are right in both languages', async ({ page }) => {
  for (const lang of ['en', 'fr']) {
    await page.goto(`/${lang}/`);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://slimissa.github.io/${lang}/`);
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', 'https://slimissa.github.io/en/');
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}');
    expect(ld['@type']).toBe('Person');
    expect(ld.sameAs).toContain('https://github.com/slimissa');
    await expect(page.locator('meta[http-equiv="content-security-policy"]')).toHaveCount(1);
  }
});

test('no phone number on any page, and QuantOS is described as a project', async ({ page }) => {
  for (const path of ['/en/', '/fr/', '/en/work/', '/fr/parcours/', '/en/quantos/', '/fr/quantos/', '/en/research/', '/fr/recherche/']) {
    await page.goto(path);
    const text = (await page.locator('body').innerText()).toLowerCase();
    expect(text).not.toMatch(/\+216|\b\d{2}[ .]?\d{3}[ .]?\d{3}\b/); // no phone number, in any spacing
    // "startup" is allowed once on Work, for the freelance client; never next to QuantOS.
    expect(text).not.toMatch(/quantos[^.]*\b(startup|company|inc\.|customers|funding)\b/);
    expect(text).not.toMatch(/asset-identifiers-data|nsi-bna|v3\.2\.0/);
    for (const word of ['company', 'customers', 'funding', 'cto']) {
      expect(text).not.toMatch(new RegExp(`\\b${word}\\b`));
    }
  }
});

test('audit mode: the A key and the button show the source of every number', async ({ page }) => {
  await page.goto('/en/');
  const fig = page.locator('.fig').first();
  await expect(fig).toHaveAttribute('data-src', /^F\d{2} · /);
  await page.keyboard.press('a');
  await expect(page.locator('html')).toHaveAttribute('data-audit', 'on');
  await page.getByRole('button', { name: /audit mode/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-audit', 'off');
});

test('ticker: the pause button stops the tape and says so', async ({ page }) => {
  await page.goto('/en/');
  const btn = page.getByRole('button', { name: 'Pause the ticker' });
  await btn.click();
  await expect(page.locator('[data-ticker]')).toHaveAttribute('data-paused', 'true');
  await expect(page.getByRole('button', { name: 'Play the ticker' })).toHaveAttribute('aria-pressed', 'true');
});

test('theme: the toggle switches and remembers the theme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');
  await page.getByRole('button', { name: 'Switch to the light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('language switch keeps the page and the root redirects by language', async ({ browser }) => {
  const fr = await browser.newContext({ locale: 'fr-FR' });
  const p = await fr.newPage();
  await p.goto('/');
  await expect(p).toHaveURL(/\/fr\/$/);
  await p.getByRole('link', { name: /read this page in English/i }).click();
  await expect(p).toHaveURL(/\/en\/$/);
  await p.goto('/');
  await expect(p).toHaveURL(/\/en\/$/); // the explicit choice wins over the browser language
  await fr.close();
});

test('phone: nothing overflows the screen sideways', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'phone only');
  for (const [path, width] of [['/en/', 412], ['/fr/', 412], ['/en/work/', 360], ['/fr/parcours/', 360], ['/fr/recherche/', 360]] as const) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test('work: reachable from the nav and the home card, and the language switch keeps the page', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' }).click();
  await expect(page).toHaveURL(/\/en\/work\/$/);
  await expect(page.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: /lire cette page en français/i }).click();
  await expect(page).toHaveURL(/\/fr\/parcours\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Parcours');
  await page.goto('/fr/');
  await page.getByRole('link', { name: 'Parcours' }).last().click();
  await expect(page).toHaveURL(/\/fr\/parcours\/$/);
});

test('work: every CV link points at a PDF that exists', async ({ page, request }) => {
  await page.goto('/en/work/');
  const links = page.locator('a[href^="/cv/"]');
  await expect(links).toHaveCount(8);
  for (const h of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''))) {
    const r = await request.get(h);
    expect(r.status(), h).toBe(200);
    expect((await r.body()).subarray(0, 5).toString()).toBe('%PDF-');
  }
});

test('work: private projects have no repository link and offer an email instead', async ({ page }) => {
  await page.goto('/en/work/');
  for (const name of ['Tempus', 'LAS_Shell']) {
    const sheet = page.locator('article', { has: page.getByRole('heading', { name, exact: true }) });
    await expect(sheet.getByText('Private, in development')).toBeVisible();
    await expect(sheet.locator('a[href*="github.com"]')).toHaveCount(0);
    await expect(sheet.locator('a[href^="mailto:"]')).toHaveAttribute('href', new RegExp(`subject=${encodeURIComponent(name)}`));
  }
});

test('quantos: reachable from the nav and the home card, in both languages', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'QuantOS' }).click();
  await expect(page).toHaveURL(/\/en\/quantos\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('QuantOS (project)');
  await page.getByRole('link', { name: /lire cette page en français/i }).click();
  await expect(page).toHaveURL(/\/fr\/quantos\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('QuantOS (projet)');
});

test('quantos: seven repository cards with live data, and the release pattern is linked', async ({ page }) => {
  await page.goto('/en/quantos/');
  const cards = page.locator('#registries li');
  await expect(cards).toHaveCount(7);
  for (const name of ['iso4217', 'iso3166', 'iso10383', 'exchange-calendar', 'corporate-actions', 'asset-identifiers', 'qlf-sentinel']) {
    await expect(page.locator(`#registries a[href="https://github.com/slimissa/${name}"]`)).toHaveCount(1);
  }
  await expect(page.locator('#registries a[href$="iso4217/blob/main/RELEASE_PATTERN.md"]')).toHaveCount(1);
  await expect(cards.filter({ hasText: 'asset-identifiers' })).toContainText('Built, release pending');
  await expect(cards.filter({ hasText: 'qlf-sentinel' })).toContainText('In development');
});

test('quantos: private projects have no repository link and offer an email instead', async ({ page }) => {
  await page.goto('/en/quantos/');
  for (const name of ['Tempus', 'LAS_Shell', 'DeBou']) {
    const sheet = page.locator('#private article', { has: page.getByRole('heading', { name, exact: true }) });
    await expect(sheet.locator('a[href*="github.com"]')).toHaveCount(0);
    await expect(sheet.locator('a[href^="mailto:"]')).toHaveCount(1);
  }
  await expect(page.locator('#private article', { hasText: 'DeBou' })).toContainText('Private, planned');
});

test('research: the status is stated word for word, with the latest release', async ({ page }) => {
  await page.goto('/en/research/');
  await expect(page.getByRole('note')).toHaveText(
    'Manuscript in preparation; IACR ePrint preprint forthcoming (not peer-reviewed). Research only — not for production use.',
  );
  await expect(page.locator('main')).toContainText('Latest release: v3.1.0');
  expect(await page.locator('body').innerText()).not.toMatch(/cagoule-bench(?!-v2)/);
  for (const name of ['cagoule-pass', 'cagoule-bench-v2', 'cagoule-api']) {
    await expect(page.locator(`#tools a[href="https://github.com/slimissa/${name}"]`)).toHaveCount(1);
  }
  await page.getByRole('link', { name: /lire cette page en français/i }).click();
  await expect(page).toHaveURL(/\/fr\/recherche\/$/);
  await expect(page.getByRole('note')).toContainText('Manuscrit en préparation');
});

test('home: every entry card opens its page', async ({ page }) => {
  await page.goto('/en/');
  const cards = page.getByRole('region', { name: 'Where to go next' }).getByRole('link');
  await expect(cards).toHaveCount(3);
  await expect(page.getByText('Opening soon')).toHaveCount(0);
});

test('french typography: no-break space before the colon', async ({ page }) => {
  await page.goto('/fr/');
  const lead = await page.locator('.talk__lead').textContent();
  expect(lead).toContain('travaux\u00A0:');
});
