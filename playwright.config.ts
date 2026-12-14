import { existsSync } from 'node:fs'
import { loadEnvFile } from 'node:process'
import { defineConfig, devices } from '@playwright/test'

if (existsSync('backend/.env')) loadEnvFile('backend/.env')

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://localhost:5123',
    timezoneId: 'UTC',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: process.env.E2E_PREVIEW ? 'npm run preview' : 'npm run dev',
    url: 'http://localhost:5123',
    reuseExistingServer: !process.env.CI,
  },
})
