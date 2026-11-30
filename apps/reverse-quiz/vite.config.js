import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// SITE_BASE is the prefix of the combined site (e.g. /PokemonMysteryDungeon-Tools/),
// set by scripts/build-site.mjs. Without it the app is served from the root.
function appBase(siteBase, app) {
  if (!siteBase) return '/'
  const prefix = siteBase.replace(/^\/+|\/+$/g, '')
  return prefix ? `/${prefix}/${app}/` : `/${app}/`
}

// shared/ (tokens, top bar, language) sits at the repository root, outside this app.
const repoRoot = fileURLToPath(new URL('../..', import.meta.url))
const shared = fileURLToPath(new URL('../../shared', import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  base: appBase(loadEnv(mode, '.', 'SITE_').SITE_BASE, 'reverse-quiz'),
  plugins: [react()],
  resolve: {
    alias: { '@shared': shared },
    // Files in shared/ have no node_modules of their own: take React from this app.
    dedupe: ['react', 'react-dom'],
  },
  server: {
    fs: { allow: [repoRoot] },
  },
}))
