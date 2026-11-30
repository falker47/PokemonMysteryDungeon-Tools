// One language for the whole site, kept in localStorage under pmd-tools:lang.
// Plain browser JavaScript: the hub loads it as a module (copied by scripts/build-site.mjs),
// the apps import it through the @shared alias.
//
// Order: ?lang= in the URL, then the stored choice, then the browser, then English.
// A stored choice the page cannot show (de, es or fr in the Reverse Quiz) gives English,
// and is left untouched so the Save Editor still opens in that language.

export const LANG_KEY = 'pmd-tools:lang'

// Key the Save Editor used before the shared one. Read once, when LANG_KEY is missing.
const LEGACY_KEY = 'pmd-save-editor-language'

export const LANGUAGE_NAMES = {
  en: 'English',
  it: 'Italiano',
  de: 'Deutsch',
  es: 'Español',
  fr: 'Français',
}

function storage() {
  try {
    return window.localStorage
  } catch {
    return null // storage blocked (private mode, disabled cookies): the pages still work
  }
}

function known(lang) {
  return Object.prototype.hasOwnProperty.call(LANGUAGE_NAMES, lang) ? lang : null
}

/** The stored choice; copies the old Save Editor key over the first time. */
export function storedLang() {
  const store = storage()
  if (!store) return null
  try {
    let lang = store.getItem(LANG_KEY)
    if (lang === null) {
      lang = known(store.getItem(LEGACY_KEY))
      if (lang) store.setItem(LANG_KEY, lang)
    }
    return known(lang)
  } catch {
    return null
  }
}

/** Saves an explicit choice. A ?lang= already in the URL follows it, so a reload keeps it. */
export function saveLang(lang) {
  if (!known(lang)) return
  try {
    storage()?.setItem(LANG_KEY, lang)
  } catch {
    // see storage()
  }
  const url = new URL(window.location.href)
  if (url.searchParams.has('lang') && window.history?.replaceState) {
    url.searchParams.set('lang', lang)
    window.history.replaceState(window.history.state, '', url)
  }
}

function browserLang(supported) {
  const wanted = navigator.languages?.length ? navigator.languages : [navigator.language || '']
  for (const tag of wanted) {
    const lang = tag.slice(0, 2).toLowerCase()
    if (supported.includes(lang)) return lang
  }
  return null
}

/** The language this page should show, among the ones it supports. */
export function readLang(supported) {
  const show = (lang) => (supported.includes(lang) ? lang : 'en')

  const fromUrl = known(new URLSearchParams(window.location.search).get('lang'))
  if (fromUrl) {
    saveLang(fromUrl)
    return show(fromUrl)
  }
  const stored = storedLang()
  if (stored) return show(stored)
  return browserLang(supported) || 'en'
}

// Strings of the shared top bar and footer; languages without an entry use English.
const SHELL_TEXT = {
  en: {
    tools: 'Tools',
    language: 'Language',
    source: 'Source code on GitHub',
    disclaimer: 'Unofficial fan-made tools. Pokémon and related names belong to their respective owners.',
  },
  it: {
    tools: 'Strumenti',
    language: 'Lingua',
    source: 'Codice su GitHub',
    disclaimer: 'Strumenti non ufficiali, fatti da un fan. Pokémon e i nomi collegati appartengono ai rispettivi proprietari.',
  },
  de: {
    tools: 'Werkzeuge',
    language: 'Sprache',
    source: 'Quellcode auf GitHub',
    disclaimer: 'Inoffizielle Fan-Werkzeuge. Pokémon und zugehörige Namen gehören ihren jeweiligen Inhabern.',
  },
  es: {
    tools: 'Herramientas',
    language: 'Idioma',
    source: 'Código fuente en GitHub',
    disclaimer: 'Herramientas no oficiales hechas por un fan. Pokémon y los nombres relacionados pertenecen a sus respectivos propietarios.',
  },
  fr: {
    tools: 'Outils',
    language: 'Langue',
    source: 'Code source sur GitHub',
    disclaimer: 'Outils non officiels créés par un fan. Pokémon et les noms associés appartiennent à leurs propriétaires respectifs.',
  },
}

export function shellText(lang) {
  return SHELL_TEXT[lang] || SHELL_TEXT.en
}
