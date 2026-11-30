#!/usr/bin/env node
// Serves dist/ under the Pages prefix and checks the built site in Chromium:
//   - the hub, /save-editor/ and /reverse-quiz/ answer 200, unknown paths get the 404 page;
//   - no same-origin request fails and the pages log no console errors;
//   - the hub switches IT/EN and saves the choice under the shared key;
//   - the Save Editor loads its en and it resources and opens EoS.sav;
//   - the Reverse Quiz loads questions_db_it.json and its images and shows answers for a starter;
//   - the shared top bar goes hub → Save Editor → Reverse Quiz → hub with no failed request;
//   - a language chosen in the hub holds in both tools, the old Save Editor key carries over,
//     and the Reverse Quiz shows English for a language it does not have.
//
//   npm run build:site && node scripts/check-site.mjs [--screenshots <dir>]
import { mkdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { startServer } from './serve-site.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const EOS_SAVE = join(ROOT, 'apps/save-editor/legacy/Tests/SkyEditor.SaveEditor.Tests/Resources/EoS.sav')
const LANG_KEY = 'pmd-tools:lang'
const LEGACY_LANG_KEY = 'pmd-save-editor-language'
const TITLES = {
  hub: 'Pokémon Mystery Dungeon Tools',
  'save-editor': 'Save Editor · PMD Tools',
  'reverse-quiz': 'Reverse Quiz · PMD Tools',
}
// UI strings straight from the apps, so the language checks follow their wording.
const SAVE_EDITOR_TEXT = Object.fromEntries(
  ['en', 'it', 'de'].map((lang) => [
    lang,
    JSON.parse(readFileSync(join(ROOT, `apps/save-editor/src/locales/${lang}.json`), 'utf8')),
  ]),
)
const { translations: QUIZ_TEXT } = await import(
  pathToFileURL(join(ROOT, 'apps/reverse-quiz/src/utils/translations.js')).href
)
const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]

const shotsAt = process.argv.indexOf('--screenshots')
const shotsDir = shotsAt > -1 ? resolve(process.argv[shotsAt + 1] ?? 'site-screenshots') : null

let failures = 0

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

async function check(name, fn) {
  try {
    const detail = await fn()
    console.log(`ok   ${name}${detail ? ` (${detail})` : ''}`)
  } catch (error) {
    failures++
    console.log(`FAIL ${name}\n     ${String(error.message).split('\n').join('\n     ')}`)
  }
}

const server = await startServer({ port: 0 })
const site = server.url
const browser = await chromium.launch()

// A page that records failed same-origin requests, console errors and uncaught exceptions.
async function open({ lang, viewport = VIEWPORTS[1] } = {}) {
  const context = await browser.newContext({ viewport, locale: 'en-US' })
  if (lang) {
    await context.addInitScript(([key, value]) => {
      try {
        localStorage.setItem(key, value)
      } catch {
        // about:blank has no storage
      }
    }, [LANG_KEY, lang])
  }
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  const problems = []
  const local = (url) => url.startsWith(server.origin)
  page.on('response', (r) => {
    if (local(r.url()) && r.status() >= 400) problems.push(`${r.status()} ${r.url()}`)
  })
  page.on('requestfailed', (r) => {
    if (local(r.url())) problems.push(`request failed: ${r.url()} (${r.failure()?.errorText})`)
  })
  page.on('console', (m) => {
    if (m.type() === 'error' && local(m.location().url || server.origin)) problems.push(`console error: ${m.text()}`)
  })
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`))
  const assertClean = () => assert(problems.length === 0, problems.join('\n'))
  return { context, page, assertClean }
}

function waitFor200(page, urls) {
  return Promise.all(
    urls.map((url) =>
      page.waitForResponse((r) => r.url() === url).then((r) => {
        assert(r.status() === 200, `${r.status()} ${url}`)
        return url
      }),
    ),
  )
}

async function goto200(page, url) {
  const response = await page.goto(url)
  assert(response?.status() === 200, `${url} answered ${response?.status()}`)
}

async function assertTitle(page, key) {
  const title = await page.title()
  assert(title === TITLES[key], `${key} title is "${title}", expected "${TITLES[key]}"`)
}

const storedLang = (page) => page.evaluate((k) => localStorage.getItem(k), LANG_KEY)

// The shared top bar of a tool: the current tab, its links, no link left to Netlify.
async function checkToolNav(page, current) {
  const nav = page.locator('nav.pmd-nav')
  await nav.waitFor()
  const active = await nav.locator('[aria-current="page"]').innerText()
  assert(active === (current === 'save-editor' ? 'Save Editor' : 'Reverse Quiz'), `current tab is "${active}"`)
  const base = new URL(site).pathname
  const other = current === 'save-editor' ? 'reverse-quiz' : 'save-editor'
  const hrefs = await nav.locator('a').evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  assert(hrefs.includes(base), `no link to the hub (${base}) in ${hrefs.join(', ')}`)
  assert(hrefs.includes(`${base}${other}/`), `no link to ${base}${other}/ in ${hrefs.join(', ')}`)
  const netlify = await page.locator('a[href*="netlify"]').count()
  assert(netlify === 0, `${netlify} link(s) still point to Netlify`)
  return nav
}

// Opens EoS.sav and shows the active team; labels are the UI strings of the chosen language.
async function openSave(page, { activeTeam, party }) {
  await page.locator('input[type="file"]').setInputFiles(EOS_SAVE)
  await page.locator('.tab', { hasText: 'Pokémon' }).click()
  await page.getByRole('button', { name: activeTeam, exact: true }).click()
  const heading = page.getByRole('heading', { name: new RegExp(`^${party} \\(\\d+\\)$`) })
  const text = await heading.textContent()
  const size = Number(text.match(/\((\d+)\)/)[1])
  assert(size > 0, `EoS.sav shows an empty party: "${text}"`)
  return text
}

const SAVE_EDITOR_LABELS = {
  en: { activeTeam: 'Active Team', party: 'Party' },
  it: { activeTeam: 'Squadra Attiva', party: 'Squadra' },
}

try {
  await check('hub: 200, links to both tools, IT/EN switch', async () => {
    const { context, page, assertClean } = await open()
    await goto200(page, site)
    await assertTitle(page, 'hub')
    for (const href of ['save-editor/', 'reverse-quiz/']) {
      assert((await page.locator(`a[href="${href}"]`).count()) === 1, `no link to ${href}`)
    }

    await goto200(page, `${site}?lang=it`)
    assert((await page.locator('html').getAttribute('lang')) === 'it', '?lang=it did not switch to Italian')
    assert((await page.locator('.open').first().innerText()) === 'Apri', 'button is not "Apri"')
    assert((await page.evaluate((k) => localStorage.getItem(k), LANG_KEY)) === 'it', '?lang=it not saved')

    await page.locator('[data-lang="en"]').click()
    assert((await page.locator('.open').first().innerText()) === 'Open', 'EN switch did not apply')
    assert(new URL(page.url()).searchParams.get('lang') === 'en', 'EN switch did not update ?lang=')
    assert((await page.evaluate((k) => localStorage.getItem(k), LANG_KEY)) === 'en', 'EN choice not saved')

    await page.locator('a[href="save-editor/"]').click()
    await page.waitForURL(`${site}save-editor/`)
    assertClean()
    await context.close()
  })

  await check('hub: unknown path gets 404.html, which links back to the hub', async () => {
    const { context, page } = await open()
    const response = await page.goto(`${site}no-such-page`)
    assert(response?.status() === 404, `answered ${response?.status()}`)
    assert((await page.locator(`a[href="${new URL(site).pathname}"]`).count()) === 1, 'no link to the hub')
    await context.close()
  })

  for (const [lang, labels] of Object.entries(SAVE_EDITOR_LABELS)) {
    await check(`save-editor (${lang}): 200, resources/${lang}, EoS.sav shows the party`, async () => {
      const { context, page, assertClean } = await open({ lang })
      const resources = ['Items', 'Pokemon', 'Moves'].map((n) => `${site}save-editor/resources/${lang}/Sky${n}.txt`)
      const loaded = waitFor200(page, resources)
      await goto200(page, `${site}save-editor/`)
      await loaded
      await assertTitle(page, 'save-editor')
      await checkToolNav(page, 'save-editor')
      const heading = await openSave(page, labels)
      assertClean()
      await context.close()
      return `${resources.length} resource files, "${heading}"`
    })
  }

  await check('reverse-quiz: 200, data and images, answers for a starter', async () => {
    const { context, page, assertClean } = await open()
    const assets = ['data/starters_map.json', 'data/questions_db_it.json', 'hero-preview16-9.jpg']
    const loaded = waitFor200(page, assets.map((a) => `${site}reverse-quiz/${a}`))
    await goto200(page, `${site}reverse-quiz/`)
    await loaded
    await assertTitle(page, 'reverse-quiz')
    await checkToolNav(page, 'reverse-quiz')

    const pics = page.locator('img[src*="pokemon-pics/"]')
    await pics.first().waitFor()
    await page.waitForFunction(() => [...document.images].every((img) => img.complete))
    const images = await page.$$eval('img', (els) => els.map((img) => ({ src: img.currentSrc, ok: img.naturalWidth > 0 })))
    const starters = images.filter((img) => img.src.includes('/reverse-quiz/pokemon-pics/'))
    const broken = starters.filter((img) => !img.ok).map((img) => img.src)
    const fallbacks = images.filter((img) => img.src.includes('raw.githubusercontent.com'))
    assert(starters.length > 0, 'no starter images')
    assert(broken.length === 0, `broken images: ${broken.join(', ')}`)
    assert(fallbacks.length === 0, `${fallbacks.length} images fell back to the remote placeholder`)

    await pics.first().click()
    const best = page.locator('[class*="bg-green-500/20"]')
    await best.first().waitFor()
    const answers = await best.count()
    assertClean()
    await context.close()
    return `${starters.length} starter images, ${answers} answers highlighted`
  })

  await check('navigation: hub → Save Editor → Reverse Quiz → hub, no failed request', async () => {
    const { context, page, assertClean } = await open()
    await goto200(page, site)
    await page.locator('a[href="save-editor/"]').click()
    await page.waitForURL(`${site}save-editor/`)
    await assertTitle(page, 'save-editor')
    let nav = await checkToolNav(page, 'save-editor')

    await nav.getByRole('link', { name: 'Reverse Quiz', exact: true }).click()
    await page.waitForURL(`${site}reverse-quiz/`)
    await assertTitle(page, 'reverse-quiz')
    nav = await checkToolNav(page, 'reverse-quiz')
    await page.locator('img[src*="pokemon-pics/"]').first().waitFor()
    await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0))

    await nav.getByRole('link', { name: 'PMD Tools', exact: true }).click()
    await page.waitForURL(site)
    await assertTitle(page, 'hub')
    await page.locator('a[href="reverse-quiz/"]').waitFor()
    assertClean()
    await context.close()
    return '3 page loads, every same-origin request answered'
  })

  await check('language: IT chosen in the hub holds in both tools; EN chosen in a tool holds in the hub', async () => {
    const { context, page, assertClean } = await open()
    await goto200(page, site)
    assert((await page.locator('html').getAttribute('lang')) === 'en', 'hub does not start in English')
    await page.locator('[data-lang="it"]').click()
    assert((await storedLang(page)) === 'it', 'IT not saved under the shared key')

    await page.locator('a[href="save-editor/"]').click()
    await page.waitForURL(`${site}save-editor/`)
    await page.getByRole('heading', { name: SAVE_EDITOR_TEXT.it.LoadSaveFile, exact: true }).waitFor()
    const nav = page.locator('nav.pmd-nav')
    assert((await nav.locator('select').inputValue()) === 'it', 'Save Editor picker is not on Italiano')
    assert((await page.locator('html').getAttribute('lang')) === 'it', 'Save Editor <html lang> is not it')

    await nav.getByRole('link', { name: 'Reverse Quiz', exact: true }).click()
    await page.waitForURL(`${site}reverse-quiz/`)
    await page.getByText(QUIZ_TEXT.it.subtitle, { exact: true }).waitFor()
    assert((await nav.locator('select').inputValue()) === 'it', 'Reverse Quiz picker is not on Italiano')

    await nav.locator('select').selectOption('en')
    await page.getByText(QUIZ_TEXT.en.subtitle, { exact: true }).waitFor()
    assert((await storedLang(page)) === 'en', 'EN chosen in the quiz not saved')

    await nav.getByRole('link', { name: 'PMD Tools', exact: true }).click()
    await page.waitForURL(site)
    assert((await page.locator('.open').first().innerText()) === 'Open', 'hub did not follow EN from the quiz')
    assertClean()
    await context.close()
    return 'hub it → save-editor it → reverse-quiz it → en → hub en'
  })

  await check('language: the old Save Editor key carries over; the quiz shows English for de', async () => {
    const { context, page, assertClean } = await open()
    await goto200(page, site)
    await page.evaluate((legacy) => {
      localStorage.clear()
      localStorage.setItem(legacy, 'de')
    }, LEGACY_LANG_KEY)

    await goto200(page, `${site}save-editor/`)
    await page.getByRole('heading', { name: SAVE_EDITOR_TEXT.de.LoadSaveFile, exact: true }).waitFor()
    assert((await storedLang(page)) === 'de', 'de not copied to the shared key')

    await goto200(page, `${site}reverse-quiz/`)
    await page.getByText(QUIZ_TEXT.en.subtitle, { exact: true }).waitFor()
    assert((await page.locator('nav.pmd-nav select').inputValue()) === 'en', 'quiz picker is not on English')
    assert((await storedLang(page)) === 'de', 'the quiz overwrote the stored de')

    await goto200(page, site)
    assert((await page.locator('html').getAttribute('lang')) === 'en', 'hub is not in English for de')
    assert((await storedLang(page)) === 'de', 'the hub overwrote the stored de')
    assertClean()
    await context.close()
    return 'save-editor de, reverse-quiz en, hub en, stored de'
  })

  if (shotsDir) {
    await check(`screenshots in ${shotsDir}`, async () => {
      mkdirSync(shotsDir, { recursive: true })
      const shots = []
      for (const viewport of VIEWPORTS) {
        const pages = [
          ['hub', '', null],
          ['save-editor', 'save-editor/', null],
          ['save-editor-eos', 'save-editor/', (p) => openSave(p, SAVE_EDITOR_LABELS.en)],
          ['reverse-quiz', 'reverse-quiz/', (p) => p.locator('img[src*="pokemon-pics/"]').first().waitFor()],
          [
            'reverse-quiz-answers',
            'reverse-quiz/',
            async (p) => {
              await p.locator('img[src*="pokemon-pics/"]').first().click()
              await p.locator('[class*="bg-green-500/20"]').first().waitFor()
            },
          ],
        ]
        for (const [name, path, prepare] of pages) {
          const { context, page } = await open({ viewport })
          await goto200(page, site + path)
          if (prepare) await prepare(page)
          await page.waitForLoadState('networkidle')
          await page.evaluate(() => document.fonts.ready)
          const file = join(shotsDir, `${name}-${viewport.width}.png`)
          await page.screenshot({ path: file, fullPage: true })
          shots.push(file)
          await context.close()
        }
      }
      return `${shots.length} files`
    })
  }
} finally {
  await browser.close()
  await server.close()
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll site checks passed')
process.exitCode = failures ? 1 : 0
