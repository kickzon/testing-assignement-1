import { defineConfig } from '@playwright/test'

const appUrl = 'http://127.0.0.1:4173'
const apiUrl = 'http://127.0.0.1:3301'

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: appUrl },
  webServer: [
    {
      command: 'npm run dev:api',
      env: { PORT: '3301' },
      port: 3301,
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
      env: { ALBUM_API_ORIGIN: apiUrl },
      url: appUrl,
    },
  ],
})
