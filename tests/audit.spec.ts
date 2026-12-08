// Accessibility beyond axe: keyboard, focus, no JavaScript, zoom, forced colours.
import { test, expect, type Page } from '@playwright/test';

const PAGES = ['/en/', '/fr/', '/en/work/', '/fr/parcours/', '/en/quantos/', '/fr/quantos/', '/en/research/', '/fr/recherche/'];

/** True when the focused element draws a visible focus indicator. */
const focusVisible = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return { ok: false, what: 'body' };
    const cs = getComputedStyle(el);
    const ok = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2) || cs.boxShadow !== 'none';
    const r = el.getBoundingClientRect();
    return { ok: ok && r.width > 0 && r.height > 0, what: `${el.tagName.toLowerCase()} ${el.textContent?.trim().slice(0, 30) ?? ''}` };
  });

test.describe('keyboard', () => {
  test.skip(({ browserName }) => browserName === 'webkit', 'Safari tabs to links only when the user turns it on');

  test('the skip link is the first stop and jumps to the content', async ({ page }) => {
    await page.goto('/en/work/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });

  for (const path of PAGES) {
    test(`${path}: every tab stop shows where focus is`, async ({ page }) => {
      await page.goto(path);
      const stops = await page.locator('a[href], button, [tabindex="0"]').filter({ visible: true }).count();
      for (let i = 0; i < Math.min(stops, 40); i++) {
        await page.keyboard.press('Tab');
        const f = await focusVisible(page);
        expect(f.ok, `tab ${i + 1}: ${f.what}`).toBe(true);
      }
    });
  }

  test('ticker pause, theme toggle and audit mode work from the keyboard', async ({ page }) => {
    await page.goto('/en/');
    // The pause button exists only while the tape moves (it is static under reduced motion).
    await page.getByRole('button', { name: 'Pause the ticker' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-ticker]')).toHaveAttribute('data-paused', 'true');
    await page.getByRole('button', { name: 'Switch to the light theme' }).focus();
    await page.keyboard.press('Space');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light', { timeout: 3000 });
    await page.getByRole('button', { name: /audit mode/i }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-audit', 'on');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const path of PAGES) {
    test(`${path}: the content and the menu are all there`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByRole('navigation', { name: /Main|Principal/ }).getByRole('link')).toHaveCount(5);
      await expect(page.locator('footer a[href^="mailto:"]')).toHaveCount(1);
    });
  }

  test('the root page offers both languages', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'English' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Français' })).toBeVisible();
  });
});

test.describe('zoom and contrast', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'one engine is enough for layout checks');

  for (const path of PAGES) {
    test(`${path}: 200% zoom (640px wide) never scrolls sideways`, async ({ page }) => {
      await page.setViewportSize({ width: 640, height: 450 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('forced colours: focus is still visible and buttons keep a border', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/en/');
    await page.getByRole('button', { name: 'Switch to the light theme' }).focus();
    await page.keyboard.press('Tab');
    expect((await focusVisible(page)).ok).toBe(true);
    const border = await page.locator('.btn').first().evaluate((b) => getComputedStyle(b).borderTopStyle);
    expect(border).not.toBe('none');
  });
});
