import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: 'e2e/**/*.spec.ts', testIgnore: 'e2e/speed.spec.ts',
  workers: 4,                                // 16 browsers at once crashed them
  fullyParallel: true,
  reporter: [['line']],
  webServer: { command: 'node tools/serve.ts dist-test --port 4173', url: 'http://localhost:4173/lab.html', reuseExistingServer: false },
  use: { baseURL: 'http://localhost:4173', locale: 'en-US', serviceWorkers: 'block' },
  projects: [
    { name: 'chrome', testMatch: '{e2e,pdf}/**/*.spec.ts', use: devices['Desktop Chrome'] },
    { name: 'safari', testMatch: '{e2e,pdf}/**/*.spec.ts', use: devices['Desktop Safari'] },
    { name: 'android', use: devices['Pixel 7'] },
    { name: 'iphone', use: devices['iPhone 14'] },
    /* after all others and one by one, because it measures. Alone: npm run speed */
    { name: 'speed', testMatch: 'e2e/speed.spec.ts', testIgnore: [], fullyParallel: false, workers: 1, dependencies: ['chrome', 'safari', 'android', 'iphone'], use: devices['Pixel 7'] }
  ]
});
