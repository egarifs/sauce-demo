import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  retries: 2, // situs demo publik kadang lambat; retry tercatat sebagai 'flaky', bukan disembunyikan
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    // Jangan tunggu event 'load': resource pihak ketiga Sauce Demo sering lambat (penyebab flaky timeout).
    navigationTimeout: 20_000,
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    testIdAttribute: 'data-test', // getByTestId() membaca atribut data-test milik Sauce Demo
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
