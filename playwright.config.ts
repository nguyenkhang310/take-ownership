import { defineConfig } from '@playwright/test'
import os from 'node:os'
import path from 'node:path'

// The e2e test starts its own backend and frontend on separate ports,
// with its own database, so it never touches your data or a running dev server.
const API_PORT = 8001
const WEB_PORT = 5174

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    channel: 'chrome',
  },
  webServer: [
    {
      command: `uv run python -m backend.seed && uv run uvicorn backend.app.main:app --port ${API_PORT}`,
      url: `http://localhost:${API_PORT}/api/health`,
      env: { TO_DB_PATH: path.join(os.tmpdir(), 'take-ownership-e2e.db'), GEMINI_API_KEY: '' },
      reuseExistingServer: false,
    },
    {
      command: `npm run dev -w frontend -- --port ${WEB_PORT} --strictPort`,
      url: `http://localhost:${WEB_PORT}`,
      env: { VITE_API_TARGET: `http://localhost:${API_PORT}` },
      reuseExistingServer: false,
    },
  ],
})
