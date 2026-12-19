# Credits and licenses

## Pixel art: Luis Zuno (ansimuz)

Every environment, NPC, enemy and effect graphic in `assets/game/` comes from the Gothicvania asset family by **Luis Zuno ([@ansimuz](https://ansimuz.com))**. The game packs some animations into strips and recolours some of them, for example the icy tints for the frost areas. Each pack below was checked on its OpenGameArt page and in the license file inside its download.

| Pack | Source | License | Used for |
|---|---|---|---|
| Gothicvania Town | https://opengameart.org/content/gothicvania-town | CC0 (public domain) | village background, houses, props, ground tiles, 4 townsfolk NPCs |
| Gothicvania Church | https://opengameart.org/content/gothicvania-church-pack | CC0 (public domain) | temple tiles and background, wizard (cultists), angel, burning ghoul, monk NPC, fireball and death FX |
| Gothicvania Cemetery | https://opengameart.org/content/gothicvania-cemetery-pack | CC0 (public domain) | grass and earth tiles, mountains and graveyard backgrounds, trees and statues, skeletons, hell-gato, halo ghost |
| Gothicvania Swamp | https://opengameart.org/content/gotthicvania-swamp | CC0 (public domain) | spider, swamp thing, swamp ghost, tree layer |
| Gothicvania Patreon Collection | https://opengameart.org/content/gothicvania-patreons-collection | CC0 (public domain) | fire skull, demon, hell-beast, nightmare, ghost, wolf, Gothic castle and old dark castle tiles, night-town background; Gothic Hero (base of the hero sheets for Rian and Kael, recoloured and edited, 2026-12-18) |
| Magic Pack 9 | https://opengameart.org/content/gothicvania-magic-pack-9 | CC0 (public domain) | fire bomb, spark and lightning effects |
| Forest Background | https://opengameart.org/content/forest-background | CC0 | forest parallax layers |
| Mountain at Dusk Background | https://opengameart.org/content/mountain-at-dusk-background | CC0 | mountain parallax layers |
| Cavern Tile Set | https://opengameart.org/content/cavern-tile-set | CC0 | mine and cave tiles and backgrounds |

The original license files ship with each pack in `assets/src/<pack>/`. Git does not track that folder; `tools/prep_assets.py` rebuilds `assets/game/` from it.

### Not used on purpose
- **Music by Pascal Belisle**, which ships with some Gothicvania packs. Its license requires credit, so the game uses none of it. All music in this game is generated in code.
- **Magic Cliffs**. Its OpenGameArt page says CC0, but the license file in the download says CC-BY 3.0. The game leaves it out to avoid the ambiguity.
- **Hell Hound**, which is CC-BY 3.0 on its own OpenGameArt page.

## Original work made for this game
- The fire-mage hero sprite (`assets/game/hero.png`) is drawn by `tools/make_hero.py`. It is original art, released as CC0.
- The music, sound effects and remaining procedural graphics are generated in code.

## Font
- **Galmuri** by Lee Minseo (quiple): https://github.com/quiple/galmuri. SIL Open Font License 1.1. The license text is in `dist/fonts/LICENSE.txt`.

## Skill icons
- **496 pixel art icons for medieval/fantasy RPG** — Henrique Lazarini (7Soul1). License: **CC0**.
  https://opengameart.org/content/496-pixel-art-icons-for-medievalfantasy-rpg
  59 of the `S_*` skill icons (incl. S_Ice01–08 for Kael's frost tree) (originals in `assets/src/icons_7soul/`), halved to the game's 2x art grid and
  edge-snapped to the UI ink by `tools/make_skill_icons.py` → `assets/game/skill_icons.png`.

## Character illustrations (user-provided)
- Rian and Kael illustrations supplied by the game's owner (2026-12-19) for use in this game.
  Busts were cropped, reduced to 108×122 and fitted to the game palette → `assets/game/por_rian.png`, `assets/game/por_kael.png` (dialog portraits, `src/08d_portrait.js`).
  The full-size originals are not kept in the repository.
- The in-game hero sheets were redrawn after them as original pixel art (`tools/draw_heroes.py` → `assets/game/hero.png`, `assets/game/hero_kael.png`, 30 frames): Rian with the maroon wizard hat, black hair, long red coat and twisted staff; Kael with white hair, open white coat and ice staff. The Gothicvania-based hero sheets are no longer used.
