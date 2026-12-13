import { defineConfig } from '@playwright/test';

const port = process.env.PLAYWRIGHT_PORT || "4173";
const url = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: url,
    viewport: { width: 1360, height: 1000 },
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  },
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort`,
    url,
  },
});
