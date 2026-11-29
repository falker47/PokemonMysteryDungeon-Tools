# Pokémon Mystery Dungeon Tools

Two browser tools for **Pokémon Mystery Dungeon: Red/Blue Rescue Team** and **Explorers of Time, Darkness, and Sky**. Everything runs locally in the browser.

| Tool | What it does | Live | Code |
| --- | --- | --- | --- |
| **Save Editor** | Opens a save file, edits team, bag, storage and Pokémon, and writes it back with valid checksums. | [pokemonmysterydungeon-saveditor.netlify.app](https://pokemonmysterydungeon-saveditor.netlify.app/) | [`apps/save-editor/`](apps/save-editor/) |
| **Reverse Quiz** | Pick a starter and gender: it shows the nature you need and the quiz answers that lead to it. | [pokemonmysterydungeon-reversequiz.netlify.app](https://pokemonmysterydungeon-reversequiz.netlify.app/) | [`apps/reverse-quiz/`](apps/reverse-quiz/) |

> The live links still point to the original Netlify sites. A single site for both tools is planned.

## Repository layout

```
├─ apps/save-editor/    # React 18 + TypeScript, Vite 5 (formerly PokemonMysteryDungeon-SavEditor)
│  ├─ legacy/           # preserved SkyEditor source, resources and test fixtures
│  └─ tools/research/   # one-off save-format research scripts
├─ apps/reverse-quiz/   # React 19 + JavaScript, Vite 7, Tailwind (formerly PokemonMysteryDungeon-ReverseQuiz)
└─ .github/workflows/   # one CI job per app
```

The two apps are independent: each has its own `package.json` and lockfile. Both histories are preserved; `git log --follow` works on files under either app.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
cd apps/save-editor
npm ci
npm run dev            # build: npm run build · save checks: npm run verify:saves
```

```bash
cd apps/reverse-quiz
npm ci
npm run dev            # lint + data validation + build: npm run check
```

## Provenance and licensing

The Save Editor is a modern refactor and continuation of **SkyEditor.SaveEditor** by Evan Dixon and contributors. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and the MIT license kept at [`apps/save-editor/legacy/LICENSE`](apps/save-editor/legacy/LICENSE). The repository does not declare a blanket license for the modern code.

## Disclaimer

Unofficial fan-made utilities. Pokémon and related names and assets belong to their respective rights holders.
