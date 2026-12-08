import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['/en/', '/fr/', '/404.html'];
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
    test(`${path} (${theme}): no accessibility violations, no console errors`, async ({ page }) => {
      const errors = watchConsole(page);
      await page.addInitScript((t) => { try { localStorage.setItem('theme', t); } catch { /* ignore */ } }, theme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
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

test('home: no phone number, and QuantOS is described as a project', async ({ page }) => {
  for (const lang of ['en', 'fr']) {
    await page.goto(`/${lang}/`);
    const text = (await page.locator('body').innerText()).toLowerCase();
    expect(text).not.toMatch(/\+216|\b\d{2}[ .]?\d{3}[ .]?\d{3}\b/); // no phone number, in any spacing
    for (const word of ['startup', 'company', 'customers', 'funding', 'cto']) {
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
  for (const path of ['/en/', '/fr/']) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  }
});
