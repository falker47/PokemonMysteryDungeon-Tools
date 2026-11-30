// Footer shared by both tools; same links and wording as the hub footer.
import { shellText } from './lang.js'
import './tool-shell.css'

export function ToolFooter({ language }) {
  const text = shellText(language)
  return (
    <footer className="pmd-foot">
      <p>
        <a href="https://falker47.github.io/">Maurizio Falconi · falker47</a>
      </p>
      <p>
        <a href="https://github.com/falker47/PokemonMysteryDungeon-Tools">{text.source}</a>
      </p>
      <p className="pmd-foot__fine">{text.disclaimer}</p>
    </footer>
  )
}
