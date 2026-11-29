# Pokémon Mystery Dungeon Tools

Two browser tools for **Pokémon Mystery Dungeon: Red/Blue Rescue Team** and **Explorers of Time, Darkness, and Sky**. Everything runs locally in the browser.

| Tool | What it does | Live | Code |
| --- | --- | --- | --- |
| **Save Editor** | Opens a save file, edits team, bag, storage and Pokémon, and writes it back with valid checksums. | [pokemonmysterydungeon-saveditor.netlify.app](https://pokemonmysterydungeon-saveditor.netlify.app/) | [`apps/save-editor/`](apps/save-editor/) |
| **Reverse Quiz** | Pick a starter and gender: it shows the nature you need and the quiz answers that lead to it. | [pokemonmysterydungeon-reversequiz.netlify.app](https://pokemonmysterydungeon-reversequiz.netlify.app/) | [`apps/reverse-quiz/`](apps/reverse-quiz/) |

> The live links still point to the original Netlify sites. The combined site, a hub with both tools, is built for GitHub Pages at `https://falker47.github.io/PokemonMysteryDungeon-Tools/` and is published from `main` by [`.github/workflows/pages.yml`](.github/workflows/pages.yml) once Pages is enabled.

## Repository layout

```
├─ apps/save-editor/    # React 18 + TypeScript, Vite 5 (formerly PokemonMysteryDungeon-SavEditor)
│  ├─ legacy/           # preserved SkyEditor source, resources and test fixtures
│  └─ tools/research/   # one-off save-format research scripts
├─ apps/reverse-quiz/   # React 19 + JavaScript, Vite 7, Tailwind (formerly PokemonMysteryDungeon-ReverseQuiz)
├─ hub/                 # static IT/EN landing page of the combined site
├─ scripts/             # build-site, serve-site and check-site for the combined site
└─ .github/workflows/   # ci.yml (one job per app + site check), pages.yml (deploy)
```

The two apps are independent: each has its own `package.json` and lockfile. The root `package.json` only holds the site scripts and Playwright for the site check. Both histories are preserved; `git log --follow` works on files under either app.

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

Combined site, from the repository root:

```bash
npm ci                          # Playwright for the site check
npx playwright install chromium
npm run build:site              # npm ci + build of each app under /PokemonMysteryDungeon-Tools/, hub, 404 → dist/
npm run serve:site              # http://127.0.0.1:4173/PokemonMysteryDungeon-Tools/
npm run check:site              # hub, both apps, resources, images, 404 (add -- --screenshots <dir>)
```

Each app reads its Vite `base` from `SITE_BASE`: `build:site` sets it, while a plain `npm run build` inside an app still builds for `/`, which the Netlify Save Editor relies on.

## Provenance and licensing

The Save Editor is a modern refactor and continuation of **SkyEditor.SaveEditor** by Evan Dixon and contributors. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and the MIT license kept at [`apps/save-editor/legacy/LICENSE`](apps/save-editor/legacy/LICENSE). The repository does not declare a blanket license for the modern code.

## Disclaimer

Unofficial fan-made utilities. Pokémon and related names and assets belong to their respective rights holders.
