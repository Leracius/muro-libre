import { defineConfig } from '@playwright/test';

const host = 'http://127.0.0.1';
const demoPort = Number(process.env.PLAYWRIGHT_PORT || 4173);
const mockPort = demoPort + 1;
const browserApi = `${host}:4199`;

const server = (port, apiUrl) => ({
  command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
  url: `${host}:${port}`,
  env: { VITE_API_URL: apiUrl, VITE_TEST_CACHE: String(port) },
});

export default defineConfig({
  testDir: './tests',
  use: {
    viewport: { width: 1360, height: 1000 },
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  },
  projects: [
    { name: 'demo', testMatch: 'muro.spec.js', use: { baseURL: `${host}:${demoPort}` } },
    { name: 'api', testMatch: 'api.spec.js', use: { baseURL: `${host}:${mockPort}` } },
  ],
  webServer: [server(demoPort, ''), server(mockPort, browserApi)],
});
