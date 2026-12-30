import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  base: './',
  plugins: [react()],
  // Only the curated JSON is shared with the UI outside this Vite root.
  server: { fs: { strict: true, allow: [
    fileURLToPath(new URL('./', import.meta.url)),
    fileURLToPath(new URL('../data/public/analysis.json', import.meta.url)),
    fileURLToPath(new URL('../data/public/avatar_legacy.json', import.meta.url)),
  ] } },
})
