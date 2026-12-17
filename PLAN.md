# 잿불의 계승자 (Ember Heir): work plan

A side-scrolling, real-time action RPG with pixel art. The hero is a fire mage, and the game has a skill tree and class advancement.
Build: `python3 build.py` concatenates `src/*.js` into `template.html` → `dist/index.html`.

## Rules from the user
- Use only CC0 or commercial-use assets. The chosen asset family is **ansimuz Gothicvania**. Record every source and license in `CREDITS.md`.
- Store the assets in `assets/`. The raw downloads go in `assets/_zips` and `assets/src`. Git ignores both. Re-download them from opengameart.org if they are missing.
- Do not bypass download blocks.
- After applying the assets, run the game with Playwright and verify it with screenshots.
- Magic Cliffs ships with a CC-BY-3.0 license file, so avoid it. Avoid Hell-Hound for the same reason.
- Do not use the Pascal Belisle music. It needs credit.

## Asset picks
- Tiles and backgrounds come from these Gothicvania packs:
  - town (village)
  - church (temple)
  - caverns (mines)
  - cemetery or swamp (forest)
  - gothic-castle or old-dark-castle (citadel/throne)
- Parallax layers come from forest-background, mountain-dusk and night-town.
- The packs ship chunky pieces, not autotile grids. Sample 16x16 regions for the top, fill and edge tiles, and draw them at 2x (TS=32).
- NPCs: town bearded, hat-man, oldman and woman. Each has idle and walk sheets.
- Enemies:
  - skeleton
  - ghost
  - hell-gato
  - burning-ghoul
  - wizard (cultist)
  - spider
  - swamp thing
  - fire-skull
  - demon and hell-beast (bosses)
  - nightmare
  - angel
  - wolf
- FX: church fireball, enemy-death, magic9 Fire-bomb and spark.
- The hero has no matching sprite in the packs. Draw a custom fire mage about 40 art px tall, in Gothicvania style: muted palette and dark outline.

Source fragments needed for the rewrite are in `wip/`.

## Remaining code work
- [ ] `08_core.js`: new side-scroller World. Keep the head and lighting parts saved from the old file.
- [ ] `10_maps.js`: levels (village, home, temple, plains, forest1/2, mines1/2, lair, snow1/2, citadel1/2, throne). Reuse the old NPC dialogs and quests.
- [ ] `03_stage.js`: switch the renderer to the Gothicvania assets (load images, tile sampling, parallax, props).
- [ ] `04_sprites.js`: asset-based monster and NPC animation, plus the custom hero.
- [ ] `06_player.js`: P.keys hotkeys, SAVE_KEY v2, start map 'home'.
- [ ] `09_menus.js`: skill hotkey binding, help text, ascendFx.
- [ ] `11_story.js`: re-stage the scenes with spawnMon/fight/npcWalk/heroWalk.
- [ ] `12_main.js`: touch buttons, `__dbg`.
- [ ] `template.html`: meta description.
- [ ] `build.py`: copy the used assets into dist.
- [ ] HP balance tweaks. See the ENEMIES notes.
- [ ] `CREDITS.md`
- [ ] Playwright run with screenshots. Fix any console errors.
- [ ] Publish the artifact '잿불의 계승자' with icon "game".
