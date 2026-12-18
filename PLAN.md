# 잿불의 계승자 (Ember Heir): work plan

A side-scrolling, real-time action RPG with pixel art. The hero is a fire mage. Growth is one skill tree: at Lv 7 the first branch skill picks a path (the other two close), four skill pairs are pick-one-forever, and the path awakens at Lv 15. There is no class-change screen.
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

## Decisions made
- Hero: `tools/make_hero.py` → `assets/game/hero.png`. 48x48 cells, original art. Frames: idle 0-3, run 4-9, jump 10, fall 11, cast 12-14, hurt 15, climb 16-17, dash 18, ult 19. Recolour per class in the game with the key palette.
- Scale: 16px art drawn at 2x. Humans are about 40 art px tall (80 screen px), so the hero box is about 24x70. Raise the jump to about 4.5 tiles (GRAV 1700, JUMP_V 700). Corridors need at least 4 tiles of headroom.
- Tile rects:
  - church: floor top row y≈164, x 0-144/192-240; blocks (16,112) and (64,112) 32x32; pillar (112,74).
  - cemetery: grass top (64,64) with overhang above; dirt (64,80); deep (16,96).
  - caverns: top (0-112,240); fill (16,256); left face (112,y); right face (368,y); ceiling (128-352,80); cobble platform (128-352,144).
  - town: sliced ground.png / wall.png / top-wood.png.
- Monster mapping (Gothicvania sprites; recolour icy for frost areas):
  - slime → spider
  - dog / wolf → wolf-skin
  - frostwolf → white wolf (56x32, 4 frames)
  - moth → swamp ghost, tinted green
  - shroom → swamp thing
  - bat → fire-skull (96x112, 8 frames, scaled 0.5)
  - kobold → skeleton-clothed
  - lavaslime → burning-ghoul
  - golem → hell-gato
  - wisp → ghost-halo, icy
  - iceslime → spider, icy
  - yeti → hell-beast, icy
  - knight → skeleton, icy
  - cultist / priest / sirin → church wizard, icy
  - ghost → patreon ghost (64x80, 7 frames)
- Boss mapping: rename the bosses and update the story text to match.
  - forest boss → nightmare (128x96, 4 frames)
  - mines boss → hell-beast (55x67, 6 frames) with fire pillar
  - giant → hell-gato, icy and big
  - kael → hero recoloured
  - heart → demon (160x144, 6 frames)
  - dragon → angel, fire tint
- NPCs: town bearded (40x47, idle 5 / walk 6), hat-man (39x52, 4/6), oldman (34x42, 8/12), woman (37x46, 7/6). Tint them for variety.
- FX: demon breath-fire (160x96, 5 frames) works as an explosion effect.

## Remaining code work
- [x] `08_core.js`: new side-scroller World (map format: rows with `#=H^~I.`, `<`/`>` spawn points, lowercase letters via m.mons, legend entities npc/door/portal/chest/sign/save/trig/sp/prop, m.props [[name,tx,tyBottom,flip,cond]], m.left/m.right edge exits [map, sp], m.dark, m.weather). Helpers: npcWalk/heroWalk/warpTo(map,sp)/battle(ids,o)/restSave/autoSave.
- [~] `10_maps.js`: home, village, temple, inn, shop, plains and forest are done (`level()` builder). Still to do: levels (village, home, temple, plains, forest1/2, mines1/2, lair, snow1/2, citadel1/2, throne). Reuse the old NPC dialogs and quests.
- [~] `03_stage.js`: switch the renderer to the Gothicvania assets. Done: `02b_assets.js` loader and recolour, plus ground and platform tiles for all 10 themes, verified with `tools/test_tiles.js` (needs `python3 -m http.server 8123` in dist/). To do: parallax drawBG from assets, image props such as houses and trees.
- [x] `04_sprites.js`/`07_action.js`: asset-based monsters (ENEMIES[].sp), NPC_LOOK in 08_core, hero recoloured per class (HERO_LOOKS).
- [x] `06_player.js`: P.keys hotkeys + autoKey, SAVE_KEY v2. Skill-tree binding with A/S/D/F is in 09_menus.
- [x] `09_menus.js`: skill hotkey binding, help text, ascendFx.
- [x] `11_story.js`: re-stage the scenes with spawnMon/fight/npcWalk/heroWalk (all main scenes done; the dragon scene needs a play check).
- [x] `12_main.js`: touch buttons (jump/attack, skills 1-4, HP/MP potions, menu, cancel), `__dbg`.
- [x] `template.html`: meta description, keyboard help, mobile layout.
- [x] `build.py`: copy the used assets into dist.
- [x] HP balance tweaks (boss HP rescaled; keep checking in play).
- [x] `CREDITS.md`
- [x] `tools/prep_assets.py` → `assets/game` (100 files + manifest.json)
- [x] Playwright run with screenshots. Fix any console errors.
- [x] Artifact '잿불의 계승자', slug 6127d6e9-c522-42f7-b380-26cd89527fe0, https://claude.ai/artifact/CzqYqg7F74gn1HAivpaxF1. Republish with publish_files: slug plus base_version from get_artifact, and the dist/ files. The fonts load from the jsdelivr fallback.

## Playtest log
- Run a playtest with `cd dist && python3 -m http.server 8123 &`, then `node tools/play.js <outdir> tools/scenario_intro.js`.
- 1st run: the game boots, the intro plays, and village → temple → Kael scene → cultist fight → Elda all play through with 0 console errors. Screens are in docs/screens/.
  - Fixed: World.bounds must return an array.
  - Fixed: the test skip helper waits for fades.
  - TODO: dialog portraits still use the old procedural faces; switch them to NPC asset frames.
  - TODO: plains and later maps; story scenes after the temple.
- 2nd run: the plains and forest maps play with asset parallax. The forest boss (nightmare) fight runs with 0 errors.
  - Fixed: drawBG read map.h, so the backgrounds were invisible; it now reads World.h.
  - Fixed: the frost recolour washed out the mountains.
  - Fixed: monsters wandered into the boss arena.
  - Dialog portraits now use the asset sprites.
- 3rd run (`tools/scenario_mines.js`): the mines (upper and lower) and the dragon lair are built with the level builder. The lava-beast boss fight plays through, sets ember2 and plays the memory scene, with 0 console errors.
  - Fixed: `level().top()` found the cave ceiling first, which put every entity off the map. It now finds the first ground with air above it.
  - Fixed: during a boss fight, outside monsters were clamped into the arena, and killed monsters respawned there. Only fight monsters are locked in now, and nothing respawns during an arena fight.
  - Lava gives off light. The crystal-golem patterns are re-skinned as fire (fire wave, lava beam, falling magma).
  - Balance: boss HP is scaled down for the action format (treant 2200, lava beast 2800, giant 6000, sirin 7500, kael 9000, heart 12000, dragon 20000).
- Next: snow1/snow2 (camp, Otto shop, Irma wolf quest, giant scene), then citadel1/2, throne, and the ending. Also re-stage confessScene (temple) and the 09_menus ascendFx (World.heroPos).
- 4th run (`tools/scenario_north.js`): the snow field (camp, shrine), the citadel (outer, inner) and the throne are built. The giant, Sirin, Kael and Heart fights and the ending play through: the flags are set, the game returns to the temple and saves, with 0 console errors. All four scenarios pass with 0 errors.
  - The scenes are re-staged for the side view: confess, giant (Elda walks in), sirin, kael (Elda shields Kael; the blessing buffs before the Heart fight) and ending (Kael and Elda at the altar).
  - Fixed: the legend letters 'H' and 'I' clashed with the ladder and meltable-ice tiles (heart altar, Irma).
  - Blizzard weather on the snow maps. Rest braziers in the citadel. Post-ending Elda in the temple.
  - The Heart boss sprite is scaled down to fit the throne room.
  - Fixed: flying bosses floated above bolt height, and the arenas were wider than the screen, so bosses blinked out of view. Basic bolts now tilt up to about 40° toward the nearest enemy in front (aimAssist). Every boss arena is now one screen wide (20 tiles), which locks the camera into a boss room. Kael damage over 100 presses went from about 400 to about 1700.
  - The temple ceiling is fixed (see 5th run).
- 5th run (`tools/scenario_dragon.js`, `tools/mobile_check.js`): the post-game dragon fight plays through and sets dragonDone.
  - Fixed: boss triggers fired again during and right after a fight, which spawned duplicate dragons. Triggers now wait while a fight runs, and a trigger doesn't re-fire until its own scene ends (e.running). The forest trigger was moved out of its arena.
  - Fixed: the lair stone door was out of reach from its spawn point.
  - Touch controls rebuilt for action play and checked on an iPhone 13 viewport (fits at 390px). The in-game help and page help now describe the action controls.
  - Indoor ceilings (temple, home, citadel, throne) draw as a dark band with a molding instead of ground tiles. The temple is 4 rows taller, so its background fills the screen.
- 6th run (`tools/scenario_balance.js` with the in-page autoplay bot `tools/bot.js`): a fresh Lv 1 run through village → plains → forest with no stat boosts.
  - Finding: the early game was too stingy. Lv 1 HP (42) drained fast, and 19 kills only reached Lv 3.
  - Tuned: base HP 60 / MP 24, def 6. The XP curve is gentler (6·lv^1.5+4). Early monster EXP is up about 1.5x (spider 5, dog 6, ghost 7, swamp 11, wolf 14). Out-of-combat regen is 3% every 2 s.
  - Checked: death → game over works. Poison never kills (it stops at 1 HP), which is by design.
  - The forest's top sky band now fades from a dark canopy into the far layer (BG_SPEC.canopy).
  - The bot is crude: it doesn't dodge well and gets stuck under platforms. Use it for rough numbers only.
- 7th run (`tools/scenario_skills.js`, `tools/scenario_ascend.js`): all 15 active skills cast from a hotkey at max rank with the matching tier-2 class. Each deals damage (or heals or buffs), sets its cooldown and spends heat on the ultimates, with 0 errors. Class advancement at the temple brazier works for all three branches: apprentice → inferno/phoenix/blade at Lv 7, then → pyrelord/phoenixsage/dragonknight at Lv 15 + ember2, giving +2 SP each.
  - The class picker, the class info cards and the menu hero card use the new hero sprite (they were still on the old procedural sprites).
  - Fixed: the ascension flame effect used turn-based offsets.
  - Fixed: the quest log and dialog directions described the old top-down map. They now match the side-view route (village → plains (mine door, north pass) → forest).
- 8th run (`tools/scenario_saves.js`): save → reload page → title 「이어하기」 round-trip on all 15 maps. Each lands on the same map and position with 0 errors. (An earlier mismatch on mines2/snow2 was the test waiting too long next to a monster: knock-back or death, not a save bug.)
  - Fixed: the return stone (귀환석) called `warpTo('village', 15, 21, 3)`, which is top-down-era coordinates. It now warps to the village inn spawn (`warpTo('village','inn')`). Verified from the forest.
  - Regression scenarios intro/forest/mines/north/dragon/skills/ascend all pass with 0 errors.
- 9th run: fixed the cave/ice stalactite fringe drawn along the map's bottom edge (the bottom edge counted as an open face). Fixed 열기의 펜던트: heatGain 8 was added as ×9 heat. Equipment heatGain is now a percentage (30%).
  - New content 「불씨의 시련」: the purple brazier in the temple (after ember1) opens an endless wave-survival arena (`src/11b_trial.js`). Every 5th wave has an elite. First clears of waves 5/10/15/20 give relics (시련의 증표, 잿불 왕관, 불멸의 불꽃, 시련의 홍염장). Losing costs nothing. The quest log shows the best record. `tools/scenario_trial.js`: waves 1–6, reward, lose and return, 0 errors.
- 10th run (user request: no class change, skill-tree paths, pick-one pairs): see SKILL_CHAR_LOG.md §5-1. `tools/scenario_path.js` + all scenarios 0 errors.
- 11th run (user request: weapon specs, unique effects, special skills):
  - Weapons now have a rarity (일반/고급/희귀/전설, coloured light grey/green/blue/orange), new stats 치명타 % and 재사용 대기 감소 %, and passive keys (`pass`) that reuse the skill-passive hooks (pierce, critDmg, burnCh, burnDmg, revive, heatGain, freezeImm, dmgHi).
  - 고유 효과 on every 고급+ weapon (`src/07c_weapons.js`: wpnOnHit/OnKill/OnHurt), e.g. 홍옥 공명 (crit → MP 3), 분화 (12% mini explosion), 용의 기세 (kill → heat 6), 용암 피 (hit back when hurt), 재의 부활 (revive 30%).
  - 무기 기술 on 희귀+ weapons, key **E** (touch: 무기 button, replaces the redundant 취소): 용암 분출, 화산탄, 용염 베기, 역류하는 불, 불사조 날개, 용아 난무, 염천 강림, 홍염 폭주. Each has its own 10x10 icon, MP and cooldown, and shows as a 5th HUD slot left of A with a rarity stripe.
  - New weapons: 늑대 송곳니 (forest wolf 3% drop), 악몽갈기 지팡이 / 이프리트의 발톱 / 하르둔의 심장 (first kill of the treant / crystal / giant boss). Existing weapon numbers kept; only crit/cdr/small extras added.
  - Weapon icons (6 silhouettes × per-weapon colours), drop beams in rarity colour, rarity tags in pickup/chest messages.
  - Equipment and shop screens rebuilt in the UI style (20/24px text, 9-slice, item card with spec, unique effect, weapon skill; stat preview in green/red).
  - Fixed: heals at full HP floated "+0".
  - `tools/scenario_weapons.js`: all 8 weapon skills hit dummies and go on cooldown, unique effects checked, boss gift once only, equip + shop flows. 0 errors. Screenshots: screenshots/weapons/.
- 12th run: skill/char step 6 (merged damage numbers, `tools/scenario_spam.js`), UI steps 2/5/6/7 finished (menus unified, flat HTML page, gamepad, banner/toast transitions, `screenshots/ui/compare_all.png`). Fixed `win()` 'dim' border drawing as selected.
  - More weapons as mid-game drops: 광부의 곡괭이날 (해골 광부 4%, 받는 피해 -5%), 지옥묘 수염 지팡이 (지옥묘 4%, 처치 시 HP 2% + 무기 기술 불꽃 발톱), 맹세의 검 (얼음 해골병 3%, HP 30% 이하 피해 -20% + 무기 기술 서약의 일격). `scenario_weapons.js` covers them, 0 errors.

- Role split (user decision): UI/UX now belongs to another AI. See `UI_HANDOFF.md` §3 for who owns which files. The hourly game run stays out of the UI area, writes UI bugs here as "UI 담당에게: …", and handles "게임 담당 요청: …" notes. Both sides run `git pull --rebase origin main` before work and before every push.
- 13th run (balance bot): `tools/bot.js` had been blind since monsters stopped carrying `spawnT` — `m.spawnT <= 0` is false for `undefined`, so the bot never saw an enemy and only walked right (looked like "the dog can't be killed"). Fixed to `!(m.spawnT > 0)`. Fresh Lv1 run now: village → plains → forest, Lv 6 and 34 kills in ~6 min, 7 potions used, 0 errors. The bot still gets stuck at forest x≈24 (vertical climb it can't plan), and poison keeps HP pinned at 1 while it keeps fighting — by design (poison never kills), noted only.
  - Antigravity's first UI commit (skill tree layout, HUD gauges) checked after rebase: skillui2 / skills / path / capture_ui all 0 errors.
- 14th run (solo again — Antigravity out of quota, Claude owns UI too): **field elites** (`src/07d_elite.js`). On each map visit there is a 35% chance that one ordinary monster at least 320 px from the entry comes back as 「정예」 with one affix: 질풍 (HP ×2.2, speed ×1.6), 강철 (HP ×3.2, more defence, knock-back ×0.25), 광폭 (HP ×2.2, attack ×1.45), 재생 (HP ×2.6, heals 4%/s after 2 s without a hit). Elites give ×3 EXP and gold plus a guaranteed extra drop (own drop table at triple chance, else a potion), show an accent-framed affix tag and an always-on HP bar, and wear a 1-art-pixel outline in the affix colour. They don't respawn. Not before Lv 2, never in arenas. Their damage numbers start above the tag. `tools/scenario_elite.js`: every affix spawns, regen heals (0.50 → 0.54), each kill counts once and drops an item; the roll rate over 60 forest visits is ~0.35–0.47. The forest x≈24 "stuck" spot is just a pit jump the bot can't plan, not a level bug.
- 15th run — IDEAS.md TOP 1, **불씨 구르기** (dodge roll): Shift / V (pad: stick click, touch: 구르기). It rolls about 3 tiles (94 px), is invulnerable for the first 0.22 s and waits 0.7 s between rolls. It works once per air time and blocks casting while rolling. A hit inside the window (not spikes or lava) is a perfect dodge: 0.14 s slow-mo, 「잔불!」, and the next basic attack within 3 s hits ×1.5 and pierces (bigger dart with a trail, buff chip on the HUD). The controls list and the intro tip mention it. `tools/scenario_roll.js` passes; impact / path / weapons / spam / pad / skills / skillui2 / elite / trial / forest / dragon and mobile_check: 0 errors.
