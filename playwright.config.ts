import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:' + (process.env.PORT || '4173');

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: true,
  workers: 2,
  reporter: [['list']],
  use: {
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    baseURL,
    launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
  },
  webServer: { command: 'node scripts/serve.mjs', url: baseURL + '/v4/', reuseExistingServer: true },
});
