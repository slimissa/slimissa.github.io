import { defineConfig, devices } from '@playwright/test';

// Chromium runs by default. PW_ALL_BROWSERS=1 adds Firefox and WebKit (CI's "engines" job,
// or locally after `npx playwright install firefox webkit`).
const allBrowsers = !!process.env['PW_ALL_BROWSERS'];
// Local runs may point at an installed Chromium; CI installs its own.
const chromiumLaunch = process.env['PW_CHROMIUM'] ? { launchOptions: { executablePath: process.env['PW_CHROMIUM'] } } : {};

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: 0,
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4321' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, ...chromiumLaunch } },
    { name: 'phone', use: { ...devices['Pixel 7'], ...chromiumLaunch } },
    ...(allBrowsers
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } } },
          { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
        ]
      : []),
  ],
  webServer: {
    command: 'npx astro preview --port 4321 --ignore-lock',
    url: 'http://localhost:4321/en/',
    reuseExistingServer: !process.env['CI'],
    timeout: 60_000,
  },
});
