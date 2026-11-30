// Hub language. shared/lang.js holds the rule for the whole site (?lang=, then the stored
// choice under pmd-tools:lang, then the browser), so a choice made here carries into both tools.
import { readLang, saveLang, shellText } from './shared/lang.js'

const SUPPORTED = ['en', 'it']

const STRINGS = {
  en: {
    lede: 'Two free tools for Rescue Team and Explorers players. They run in your browser, so your save file stays on your device.',
    saveEditorValue: 'Open your save file, change team, bag, storage and Pokémon, then download it with valid checksums.',
    reverseQuizValue: 'Choose the starter you want and see which answers to give in the personality quiz.',
    games: 'Games',
    saveEditorGames: 'Red/Blue Rescue Team, Explorers of Time, Darkness and Sky',
    reverseQuizGames: 'Red/Blue Rescue Team, Explorers of Time, Darkness and Sky',
    open: 'Open',
    openSaveEditor: 'Open Save Editor',
    openReverseQuiz: 'Open Reverse Quiz',
    toolsLabel: 'Tools',
  },
  it: {
    lede: 'Due strumenti gratuiti per chi gioca a Rescue Team ed Explorers. Funzionano nel browser: il salvataggio resta sul tuo dispositivo.',
    saveEditorValue: 'Apri il salvataggio, modifica squadra, borsa, deposito e Pokémon e scaricalo con i checksum corretti.',
    reverseQuizValue: 'Scegli lo starter che vuoi e scopri quali risposte dare al quiz della personalità.',
    games: 'Giochi',
    saveEditorGames: 'Red/Blue Rescue Team, Explorers of Time, Darkness e Sky',
    reverseQuizGames: 'Red/Blue Rescue Team, Explorers of Time, Darkness e Sky',
    open: 'Apri',
    openSaveEditor: 'Apri Save Editor',
    openReverseQuiz: 'Apri Reverse Quiz',
    toolsLabel: 'Strumenti',
  },
}

// Footer and language label: the same strings as the footer of both tools.
function strings(lang) {
  const shell = shellText(lang)
  return { ...STRINGS[lang], source: shell.source, disclaimer: shell.disclaimer, langGroup: shell.language }
}

function apply(lang) {
  const text = strings(lang)
  document.documentElement.lang = lang
  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = text[el.getAttribute('data-i18n')]
  }
  for (const el of document.querySelectorAll('[data-i18n-aria]')) {
    el.setAttribute('aria-label', text[el.getAttribute('data-i18n-aria')])
  }
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === lang))
  }
}

function setUrlLang(lang) {
  const url = new URL(location.href)
  url.searchParams.set('lang', lang)
  history.replaceState(null, '', url)
}

apply(readLang(SUPPORTED))

document.querySelector('.lang').addEventListener('click', (event) => {
  const button = event.target.closest('[data-lang]')
  if (!button) return
  const next = button.getAttribute('data-lang')
  saveLang(next)
  setUrlLang(next)
  apply(next)
})
