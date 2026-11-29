# Third-party and legacy provenance

The modern TypeScript/React Save Editor in this repository (`apps/save-editor/`) is a refactor and continuation of research and implementation from **SkyEditor.SaveEditor** by Evan Dixon and contributors.

The preserved upstream/legacy code lives under [`apps/save-editor/legacy/`](apps/save-editor/legacy/). Its original MIT license is retained at [`apps/save-editor/legacy/LICENSE`](apps/save-editor/legacy/LICENSE) with the original 2016 Evan Dixon copyright notice.

The Rescue Team Pokémon ID mapping used by the Save Editor is derived from the preserved SkyEditor `IDConversion` logic and `RBPokemon.txt` resource. Keeping that mapping explicit is important because Rescue Team and Explorers do not use identical internal Pokémon IDs.

This notice documents provenance only. It does not replace or broaden the license attached to the legacy code, and the repository root currently does not declare a blanket license for all modern code.
