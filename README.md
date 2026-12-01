# Pokémon Mystery Dungeon Tools

Two browser tools for **Pokémon Mystery Dungeon: Red/Blue Rescue Team** and **Explorers of Time, Darkness, and Sky**, published together at **https://falker47.github.io/PokemonMysteryDungeon-Tools/**. Everything runs locally in the browser: save files never leave your device.

| Tool | What it does | Live | Code |
| --- | --- | --- | --- |
| **Save Editor** | Opens a save file, edits team, bag, storage and Pokémon, and writes it back with valid checksums. | [/save-editor/](https://falker47.github.io/PokemonMysteryDungeon-Tools/save-editor/) | [`apps/save-editor/`](apps/save-editor/) |
| **Reverse Quiz** | Pick a starter and gender: it shows the nature you need and the quiz answers that lead to it. | [/reverse-quiz/](https://falker47.github.io/PokemonMysteryDungeon-Tools/reverse-quiz/) | [`apps/reverse-quiz/`](apps/reverse-quiz/) |

The home page is a small hub with both tools. Inside each tool the same top bar leads back to the hub and to the other tool, and the language you pick (English or Italian on the hub and in the quiz; the Save Editor also has German, Spanish and French) carries over to every page.

## Repository layout

```
├─ apps/save-editor/    # React 18 + TypeScript, Vite 5 (formerly PokemonMysteryDungeon-SavEditor)
│  ├─ legacy/           # preserved SkyEditor source, resources and test fixtures
│  └─ tools/research/   # one-off save-format research scripts
├─ apps/reverse-quiz/   # React 19 + JavaScript, Vite 7, Tailwind (formerly PokemonMysteryDungeon-ReverseQuiz)
├─ hub/                 # static IT/EN home page of the site
├─ shared/              # design tokens, top bar and footer, language storage used by the hub and both apps
├─ scripts/             # build-site, serve-site and check-site for the combined site
└─ .github/workflows/   # ci.yml (one job per app + site check), pages.yml (deploy)
```

The two apps are independent: each has its own `package.json` and lockfile, and imports `shared/` through the Vite alias `@shared`. The root `package.json` only holds the site scripts and Playwright for the site check. Both histories are preserved; `git log --follow` works on files under either app.

## Run locally

Requirements: Node.js 20+ and npm.

Save Editor:

```bash
cd apps/save-editor
npm ci
npm run dev            # production build: npm run build · save-format checks: npm run verify:saves
```

Reverse Quiz:

```bash
cd apps/reverse-quiz
npm ci
npm run dev            # lint + data validation + build: npm run check
```

The whole site, from the repository root:

```bash
npm ci                          # Playwright for the site check
npx playwright install chromium
npm run build:site              # npm ci + build of each app under /PokemonMysteryDungeon-Tools/, hub, 404 → dist/
npm run serve:site              # http://127.0.0.1:4173/PokemonMysteryDungeon-Tools/
npm run check:site              # pages, resources, images, navigation and language (add -- --screenshots <dir>)
```

Each app reads its Vite `base` from `SITE_BASE`: `build:site` sets it, while a plain `npm run build` inside an app still builds for `/`. In that build the top bar links to the live site above.

## Deployment

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds the site on every push to `main`, runs the browser check and publishes `dist/` to GitHub Pages only if the check passes.

The old Netlify addresses redirect here with a 301: `pokemonmysterydungeon-saveditor.netlify.app` through [`netlify.toml`](netlify.toml), and `pokemonmysterydungeon-reversequiz.netlify.app` through `pmd-app/public/_redirects` in the old Reverse Quiz repository.

## Provenance and licensing

The Save Editor is a modern refactor and continuation of **SkyEditor.SaveEditor** by Evan Dixon and contributors. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and the MIT license kept at [`apps/save-editor/legacy/LICENSE`](apps/save-editor/legacy/LICENSE). The repository does not declare a blanket license for the modern code.

## Disclaimer

Unofficial fan-made tools. Pokémon and related names and assets belong to their respective rights holders.
