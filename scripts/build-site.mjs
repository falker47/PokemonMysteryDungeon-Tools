#!/usr/bin/env node
// Builds the combined GitHub Pages site into dist/:
//
//   dist/index.html, hub.css, hub.js   the hub (hub/)
//   dist/shared/                        tokens.css and lang.js, which the hub loads
//   dist/save-editor/                   apps/save-editor build
//   dist/reverse-quiz/                  apps/reverse-quiz build
//   dist/404.html                       sends unknown paths back to the hub
//   dist/.nojekyll
//
//   node scripts/build-site.mjs                 npm ci + build in each app
//   node scripts/build-site.mjs --skip-install  reuse the installed node_modules
//
// SITE_BASE defaults to /PokemonMysteryDungeon-Tools/ (the Pages project path).
import { spawnSync } from 'node:child_process'
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(ROOT, 'dist')
const HUB = join(ROOT, 'hub')
const APPS = ['save-editor', 'reverse-quiz']

// Files the hub shares with the apps, copied at build time instead of duplicated in hub/.
// The apps bundle shared/ themselves through the @shared alias.
const SHARED_ASSETS = [
  ['apps/save-editor/public/favicon.ico', 'favicon.ico'],
  ['apps/save-editor/public/app-background.jpg', 'cover.jpg'],
  ['shared/tokens.css', 'shared/tokens.css'],
  ['shared/lang.js', 'shared/lang.js'],
]

const prefix = (process.env.SITE_BASE ?? '/PokemonMysteryDungeon-Tools/').replace(/^\/+|\/+$/g, '')
const siteBase = prefix ? `/${prefix}/` : '/'
const skipInstall = process.argv.includes('--skip-install')

function run(cwd, args) {
  console.log(`\n> (${cwd.slice(ROOT.length) || '.'}) npm ${args.join(' ')}`)
  const result = spawnSync('npm', args, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, SITE_BASE: siteBase },
    shell: process.platform === 'win32',
  })
  if (result.status !== 0) {
    console.error(`npm ${args.join(' ')} failed in ${cwd}`)
    process.exit(result.status ?? 1)
  }
}

console.log(`Building the site for ${siteBase}`)
rmSync(DIST, { recursive: true, force: true })
mkdirSync(DIST, { recursive: true })

for (const app of APPS) {
  const dir = join(ROOT, 'apps', app)
  if (!skipInstall) run(dir, ['ci', '--no-audit', '--no-fund'])
  run(dir, ['run', 'build'])
  cpSync(join(dir, 'dist'), join(DIST, app), { recursive: true })
}

cpSync(HUB, DIST, { recursive: true, filter: (src) => !src.endsWith('404.html') })
for (const [from, to] of SHARED_ASSETS) {
  mkdirSync(dirname(join(DIST, to)), { recursive: true })
  copyFileSync(join(ROOT, from), join(DIST, to))
}

// 404.html is served at any missing path, so its links must be absolute.
const notFound = readFileSync(join(HUB, '404.html'), 'utf8').replaceAll('{{SITE_BASE}}', siteBase)
writeFileSync(join(DIST, '404.html'), notFound)
writeFileSync(join(DIST, '.nojekyll'), '')

for (const path of ['index.html', '404.html', 'shared/tokens.css', 'shared/lang.js', 'save-editor/index.html', 'reverse-quiz/index.html']) {
  if (!existsSync(join(DIST, path))) {
    console.error(`Missing dist/${path}`)
    process.exit(1)
  }
}
console.log(`\nSite ready in dist/ (base ${siteBase})`)
