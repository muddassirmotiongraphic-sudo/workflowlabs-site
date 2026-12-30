import { defineConfig, devices } from '@playwright/test';

// Public-site tests run without any service keys. Account, download and payment
// flows that need Supabase/Lemon Squeezy are covered by unit tests and the
// manual checklist in README (see "Testing with real services").
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: { baseURL: 'http://localhost:3200', trace: 'off' },
  webServer: { command: 'npx next start -p 3200', url: 'http://localhost:3200', reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
