// Top bar shared by both tools: "PMD Tools" back to the hub, one tab per tool, language picker.
// Plain JSX without TypeScript, so React 18 (Save Editor) and React 19 (Reverse Quiz) both build it.
import { useEffect } from 'react'
import { LANGUAGE_NAMES, shellText } from './lang.js'
import './tool-shell.css'

// Where the combined site lives. A build without SITE_BASE (the Netlify Save Editor,
// npm run dev) is served from /, so its links go to this address instead.
export const PAGES_SITE = 'https://falker47.github.io/PokemonMysteryDungeon-Tools/'

const TOOLS = [
  { id: 'save-editor', name: 'Save Editor' },
  { id: 'reverse-quiz', name: 'Reverse Quiz' },
]

// On the combined site each app is built at <site>/<app>/, so its BASE_URL names the site.
function siteLinks(base, current, language) {
  const suffix = `${current}/`
  if (base !== '/' && base.endsWith(suffix)) {
    const root = base.slice(0, -suffix.length)
    return { root, query: '' }
  }
  // Another origin: localStorage does not carry over, the URL does.
  return { root: PAGES_SITE, query: `?lang=${language}` }
}

export function ToolNav({ current, language, languages, onLanguageChange }) {
  const text = shellText(language)
  const { root, query } = siteLinks(import.meta.env.BASE_URL, current, language)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <nav className="pmd-nav" aria-label={text.tools}>
      <a className="pmd-nav__home" href={root + query}>
        PMD Tools
      </a>
      <ul className="pmd-nav__tabs">
        {TOOLS.map((tool) => (
          <li key={tool.id}>
            {tool.id === current ? (
              <span className="pmd-nav__tab" aria-current="page">
                {tool.name}
              </span>
            ) : (
              <a className="pmd-nav__tab" href={`${root}${tool.id}/${query}`}>
                {tool.name}
              </a>
            )}
          </li>
        ))}
      </ul>
      <label className="pmd-nav__lang">
        <span className="pmd-visually-hidden">{text.language}</span>
        <select value={language} onChange={(event) => onLanguageChange(event.target.value)}>
          {languages.map((code) => (
            <option key={code} value={code} lang={code}>
              {LANGUAGE_NAMES[code] || code}
            </option>
          ))}
        </select>
      </label>
    </nav>
  )
}
