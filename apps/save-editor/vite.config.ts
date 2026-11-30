import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// SITE_BASE is the prefix of the combined site (e.g. /PokemonMysteryDungeon-Tools/),
// set by scripts/build-site.mjs. Without it the app is served from the root, as on Netlify.
function appBase(siteBase: string | undefined, app: string): string {
    if (!siteBase) return '/'
    const prefix = siteBase.replace(/^\/+|\/+$/g, '')
    return prefix ? `/${prefix}/${app}/` : `/${app}/`
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
    base: appBase(loadEnv(mode, '.', 'SITE_').SITE_BASE, 'save-editor'),
    plugins: [react()],
}))
