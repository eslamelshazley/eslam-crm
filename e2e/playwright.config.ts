import { defineConfig, devices } from '@playwright/test';
import fs from 'fs';
import path from 'path';

/* .env is read here so nobody needs an extra dependency. The file itself is gitignored. */
for (const envName of ['.env', '.env.hos']) {
  const envFile = path.join(__dirname, envName);
  if (!fs.existsSync(envFile)) continue;
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    if (process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const BASE_URL = process.env.E2E_BASE_URL || 'https://eslam-crm.vercel.app';

export default defineConfig({
  /* the rows the oracle's table read-backs stand on, seeded once before the run and removed
     after it. Without this a read-back on an empty table goes red for the harness's reason. */
  globalSetup: require.resolve('./global-seed.ts'),
  globalTeardown: require.resolve('./global-reset.ts'),
  /* Any spec anywhere under e2e/ runs, in whatever folder it was dropped. */
  testDir: './',
  testMatch: '**/*.spec.ts',
  testIgnore: ['**/node_modules/**', '**/e2e-report/**', '**/test-results/**', '**/playwright-report/**'],
  outputDir: './e2e-report/artifacts',
  timeout: 90_000,
  expect: { timeout: 20_000 },
  fullyParallel: true,
  /* The tests sign in as one shared QA account, so they run one at a time by default. */
  workers: Number(process.env.E2E_WORKERS || 1),
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'e2e-report/html', open: 'never' }],
    ['json', { outputFile: 'e2e-report/results.json' }],
  ],
  use: {
    baseURL: BASE_URL,
    headless: !process.env.E2E_HEADED,
    viewport: { width: 1400, height: 950 },
    locale: 'ar-EG',
    timezoneId: 'Africa/Cairo',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'off',
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
  },
  /* The login card's own cases run as a step of their own, after everything else. The file is
     named for the twenty failed sign-ins it drives: a locked account in the middle of the suite
     leaves every case after it red on sign-in, which reads as a product failure and is the
     harness's own doing. As its own project with the suite as a dependency, the lockout happens
     once, at the end, and no case is scheduled behind it. */
  projects: [
    {
      name: 'suite',
      testIgnore: /20-login-hardening\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'login-hardening',
      testMatch: /20-login-hardening\.spec\.ts/,
      dependencies: ['suite'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
