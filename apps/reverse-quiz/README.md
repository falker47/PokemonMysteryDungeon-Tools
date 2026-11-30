# PMD Reverse Quiz

![PMD Reverse Quiz Hero](public/hero-preview.webp)

A bilingual answer guide for the personality quizzes in classic **Pokémon Mystery Dungeon** games. Select a game, target Pokémon, and gender to see the required nature and which answers award the most points to it.

**Live app:** https://falker47.github.io/PokemonMysteryDungeon-Tools/reverse-quiz/ (part of [Pokémon Mystery Dungeon Tools](../../README.md))

> The quizzes are randomized. This tool helps steer the score toward a target nature; it cannot guarantee a specific final result on every run.

## Supported games

- Pokémon Mystery Dungeon: Red Rescue Team / Blue Rescue Team
- Pokémon Mystery Dungeon: Explorers of Time / Darkness
- Pokémon Mystery Dungeon: Explorers of Sky

## What the tool does

- **Reverse lookup:** maps Pokémon + gender to the nature required by the selected game.
- **Answer guide:** highlights the answer(s) that give the most points to that nature for each possible question.
- **Full score visibility:** shows points awarded to competing natures as well.
- **Sky opening-question advice:** recommends Yes/No for the fixed Time/Darkness question. In Explorers of Sky, answering **Yes** adds +4 to the new-starter natures for the selected gender.
- **Search + bilingual UI:** English and Italian question search and interface.

## Accuracy and limitations

The starter/nature mappings were cross-checked against the current Bulbapedia personality-quiz tables. The Rescue Team dataset was also corrected during the 2026-09 audit: the missing fourth **Sassy** question was restored and an extraction error that had attached the gender answers to the final Miscellaneous question was removed.

The game itself does not present every question:

- **Red/Blue Rescue Team:** 8 questions are selected from different categories; the alien-invasion answer can trigger a follow-up question.
- **Explorers of Time/Darkness:** 8 questions are selected from 16 categories.
- **Explorers of Sky:** 8 questions are selected from 16 categories, plus the fixed opening Time/Darkness question. A **Yes** answer adds +4 to the new-starter natures for the chosen gender.

Because the final nature is determined by cumulative scores, random question selection, and possible ties, a locally optimal answer guide improves the odds but is not an exact solver for every possible quiz run.

### Reference data

- Bulbapedia — Personality Quiz (Mystery Dungeon): https://bulbapedia.bulbagarden.net/wiki/Personality_Quiz_(Mystery_Dungeon)
- StrategyWiki — Explorers of Sky personality test: https://strategywiki.org/wiki/Pok%C3%A9mon_Mystery_Dungeon:_Explorers_of_Sky/Personality_test

## Project structure

This app lives in `apps/reverse-quiz/` of the [PokemonMysteryDungeon-Tools](../../README.md) repository.

```
apps/reverse-quiz/
├── public/
│   ├── data/
│   │   ├── questions_db.json
│   │   ├── questions_db_it.json
│   │   └── starters_map.json
│   ├── pokemon-pics/
│   └── hero-preview.webp
├── scripts/
├── src/
│   ├── components/
│   ├── contexts/
│   ├── utils/
│   └── App.jsx
└── package.json
```

## Local development

```bash
cd apps/reverse-quiz
npm ci
npm run dev
```

Production build:

```bash
npm run build
```

Full verification:

```bash
npm run check
```

This runs ESLint, structural dataset validation, and a production build.

The top bar, footer, design tokens and language storage come from [`shared/`](../../shared/) at the repository root, imported through the Vite alias `@shared`; the colors in `tailwind.config.js` map onto those tokens.

## Stack

- React
- Vite
- Tailwind CSS
- JavaScript
