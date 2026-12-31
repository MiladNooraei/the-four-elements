import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  base: './',
  plugins: [react()],
  // Allow specific public exports and client-side scoring modules only.
  server: { fs: { strict: true, allow: [
    fileURLToPath(new URL('./', import.meta.url)),
    fileURLToPath(new URL('../data/public/analysis.json', import.meta.url)),
    fileURLToPath(new URL('../data/public/avatar_legacy.json', import.meta.url)),
    fileURLToPath(new URL('../data/public/personality_adaptive.json', import.meta.url)),
    fileURLToPath(new URL('../scripts/identity-builder/model.mjs', import.meta.url)),
    fileURLToPath(new URL('../scripts/identity-builder/options.mjs', import.meta.url)),
  ] } },
})
