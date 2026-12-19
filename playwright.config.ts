import { defineConfig } from '@playwright/test'

// Serve the production output at the project path used by GitHub Pages.
const path = '/WindowIntoTheWorld/'
const baseURL = 'http://127.0.0.1:4173' + path
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  forbidOnly: Boolean(process.env.CI),
  workers: 1,
  use: {
    baseURL,
    launchOptions: executablePath ? { executablePath } : {},
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `vite preview --host 127.0.0.1 --port 4173 --strictPort --base ${path}`,
    url: baseURL,
  },
})
