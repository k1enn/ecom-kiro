import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:5174', channel: 'chrome' },
  webServer: [
    {
      command: 'uv run python -m backend.seed && uv run uvicorn backend.app.main:app --port 8100',
      url: 'http://127.0.0.1:8100/api/health',
      env: { SHOP_DB: 'e2e/e2e.db' },
    },
    {
      command: 'npm run dev -w frontend -- --port 5174 --strictPort',
      url: 'http://localhost:5174',
      env: { BACKEND_URL: 'http://127.0.0.1:8100' },
    },
  ],
})
