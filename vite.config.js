import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  cacheDir: process.env.VITE_TEST_CACHE ? "node_modules/.vite-" + process.env.VITE_TEST_CACHE : undefined,
  plugins: [react()],
})
