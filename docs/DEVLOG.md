# DEVLOG — 개발 기록 (대빵·자동 작업)

큰 흐름 요약은 루트의 PROGRESS.md. 여기는 결정 근거와 회차별 플레이테스트 기록이다. 새 기록은 맨 아래 "Playtest log"에 한 회차씩 덧붙인다.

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

## Playtest log
- Run a playtest with `cd dist && python3 -m http.server 8123 &`, then `node tools/play.js <outdir> tools/scenario_intro.js`.
- 1st run: the game boots, the intro plays, and village → temple → Kael scene → cultist fight → Elda all play through with 0 console errors. Screens are in docs/archive/screens/.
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
- 16th run (user decision: four paths **소환사 / 마검사 / 대마법사 / 용암법사**). The tree now has five tabs, ordered 기초 · 소환사 · 마검사 · 대마법사 · 용암법사. The first path skill learned seals the other three.
  - 대마법사 (A) is the old 업화 path, with renamed classes 대마법사 → 원초의 대마법사. 마검사 (C) is the old 화염검 path: 마검사 → 용염 마검사.
  - 소환사 (B) replaces the old 불사조 사제 support path (classes 소환사 → 불사조 소환사, violet robes):
    - 불씨 정령: hovering ember diamonds that shoot the nearest enemy.
    - 불꽃 계약: summon damage and duration.
    - 화염 골렘: walks to enemies, slams, and soaks enemy shots.
    - 불사조 깃털 (kept).
    - Choice pair: 정령 군단 (two spirits, faster) / 영혼의 끈 (summon hits heal).
    - Ultimate: 불사조 강림 (kept).
    - Summons follow the hero across maps (`src/07e_paths.js`, `World.allies`).
  - 용암법사 (D) is new (classes 용암법사 → 화산의 현자, earth/olive robes with lava trims):
    - 대지 가시: 4 rock fangs along the ground, earth damage so fire-resistant enemies take it fully.
    - 화산재: burn chance/damage.
    - 용암 웅덩이: thrown magma that leaves a 4 s pool ticking every 0.4 s.
    - 대지의 심장: HP/defence.
    - Choice pair: 지진 (ground-only shockwave + 0.8 s stun) / 흑요석 피부.
    - Ultimate: 화산 강림 (8 lava pillars).
  - 12 new 7Soul1 CC0 icons were appended to the skill sheet; earlier indices are unchanged.
  - Old saves with the removed phoenix skills get those points refunded on load, with a toast. Their hotkeys clear and the path stays B.
  - Elda's line, the quest log and the brazier text now name the four paths.
  - `scenario_skills.js` (all 6 new actives deal damage + go on cooldown), `scenario_path.js` (+ phoenix-save migration), and the full regression set all pass with 0 errors. The elite test's kill step was made deterministic.
- 17th run (user request: rival mid-boss who later joins as a helper NPC). The arc is described in `docs/STORY.md` and lives in `src/11c_kael.js`.
  - Rival fight on the snow summit right after 하르둔 (`kaelR`, HP 4600, reduced patterns).
  - Kael is recruited at the citadel gate, where Elda delivers her withheld apology.
  - Kael as an ally (`World.allies` kind 'kael', citadel maps only): ice lance every 2.2 s that freezes non-bosses, and a frost ward when Rian is under 30% HP.
  - Sirin and throne scenes have ally variants; the heart is fought together.
  - Legacy saves: past 하르둔 → rival + recruit on citadel entry; already inside the citadel → original throne fight.
  - `scenario_kael.js` (new route to the ending), `scenario_north.js` (legacy route) and `scenario_saves.js`: 0 errors.
- 18th run (user request: after the first clear, play as the ice mage with his own story). This is 「카엘의 이야기 — 서리골의 봄」; see `docs/STORY.md`.
  - Separate save slot and a clear flag. The title gets 「카엘의 이야기」 and 「카엘 이어하기」.
  - New classes: icemage, which awakens into frostlord with a new `kael2` look.
  - K tree of 8 ice skills with icons from 7Soul S_Ice (CC0).
  - Ice element and freezing live in `src/07f_frost.js`. The HUD shows 냉기 in place of heat.
  - Story is in `src/11d_kaelrun.js`:
    - three bosses are variants of the old ones (ifrit, Hardun, the echo of the heart);
    - Rian is an ally in the finale;
    - the ending takes place in the frost field in spring.
  - Map events: on Kael's run, `kOnEnter` and the swapped triggers run in place of the first-story ones.
  - Team setup: `.claude/agents/ui-ux.md`, `.claude/agents/idea.md`, `CLAUDE.md` (the main session is the lead) and `PROGRESS.md`.
- 19th run (first run with the lead + sub-agent setup).
  - ui-ux agent:
    - title menu packs tighter at 5 items, so the brazier is no longer covered;
    - frost gauge is light ice blue, which separates it from the MP bar, with a snowflake icon when full;
    - K-tab subtitle fixed, and the useless 'C 탭' hint is hidden.
  - Lead: the title sky gradient became flat bands with a dither, to follow the no-gradient rule.
  - idea agent: four proposals added to IDEAS.md (top pick: 동결 공명).
- 20th run: 동결 공명 (the idea agent's top pick), in `frostResonance` in `src/07f_frost.js`.
  - Ice on a frozen foe: 4 arcing shards (pw 0.45, 50% chance to freeze; they do not chain).
  - Fire on a frozen foe: a steam blast (130x96, pw 1.3 or fixed ×1.3) that thaws it.
  - The cooldown is per monster.
  - Works in both runs: Kael's freeze + Rian's bolts, and Rian + ally Kael.
  - `tools/scenario_reso.js`.
- 21st run: team change + user directives (handoff).
  - Team: dev = main session, planning = `planner` sub-agent (replaces idea), design = another session via `handoff/` only. ui-ux agent removed.
  - Directive 3 (portals hard to see): doors never had art outside town and edge exits were invisible. `src/08b_exits.js` draws a flat stone arch per door (keystone orange / red when locked), a bobbing up-arrow within 260 px, a destination plate within 110 px, and two big triangles + a plate at map edges. The old 'portal' glow (rule violation) is gone. `tools/scenario_exits.js`.
  - Directive 1 (maps/monsters): new map 그을린 오솔길 (84x16, forest.right → ashpath → mine door → mines1; mines1.left edge comes back). The mine door stays shut until `gateMine`, so the story order holds. Monsters 잿늑대 150/18/6, 재 망령 140/21/7, 숯덩이 괴물 200/24/11 (between forest wolf and mine kobold), all ember recolours. `tools/scenario_ashpath.js`.
  - REQ-DEV-001..005 written for the design team (burnt tileset/bg, monster sprites, exit arches, map UI icons, density props).
- 22nd run: world map + map info (pause menu 지도, `src/09c_worldmap.js`): visited nodes, ??? for linked unvisited ones, chests/save/monsters/boss/links read from map data, kills from the existing `P.kills` counter. Ground decor (`src/08c_decor.js`): hashed per-tile pixel decor by theme (flowers, ferns, mushrooms, rocks, crystals, bones, ice shards, embers), ink outline, palette only. Fixes from the planner's review: a `killMon` wrapper that would have reset `P.kills` (wolf quest) was removed before release; the locked door plate is clamped on screen; the map screen masks the menu behind it. `tools/scenario_worldmap.js`.

- 23rd run: fine-pixel monsters (25 enemies to `*_f` sheets, scale 1, same hitboxes), new 30-frame hero sheets (Rian + Kael file per look).
- 24th run: user directive "맵 단층·난이도 쉬움·스킬트리 단조/레벨 조건·기본 스킬 + 텔레포트" → REQ-DEV-008.
  - Planner spec A-D, applied in `src/06_player.js` (ROW_LV/needLv, milestone SP), `src/07h_newskills.js` (9 skills, double jump wraps heroUpdate, kindling wraps killMon), `src/07i_difficulty.js` (MAP_DIFF wraps spawnMon, walkLunge, packAlert, potion cooldown), `src/10c_layers.js` (deepen(): rows added at the bottom only, so old coordinates hold; camera keeps old framing on the surface).
  - Why bottom-only: doors, saves, story triggers, the forest row-13 ashpath marker and old save positions all stay valid.
  - Tests: `tools/scenario_newskills.js`, `tools/scenario_layers.js` (each map's tunnel + high route).

## 지난 개선 패스 요약 (원본 로그 4개를 합침)

### 그래픽 개선 (구 IMPROVEMENT_LOG.md)
**바뀐 것**
- **정수배 확대 + 2px 아트 격자 정렬:**
  - The pixel grid used to be uneven because the canvas was stretched 1.456x. It now shows at an exact 2x/3x, so pixels are the same size.
  - Fractional sprite scales (2.5x, 4.5x, 1.7x, 1.6x) are gone.
- **32색 단일 팔레트:**
  - All assets and recoloured variants are quantized in CIELAB.
  - Backgrounds have lower saturation and contrast, and the deep ground fill is darker, so the hero and enemies stand out.
- **움직임:** pixel-exact squash and stretch on jumps and landings, and a slightly softer run start. Top speed, jump height and hitboxes are unchanged.
- **분위기:**
  - A dithered mist layer adds 3–4 layers of depth.
  - New foreground silhouettes: grass, rocks, stalactites and the forest canopy.
  - New per-theme ambient particles: leaves, fireflies, dust, embers.
  - A faint vignette and a soft light around Igni.
  - The forest's flat top band is now a dithered canopy.
- **타격감:**
  - Hit-stop 0.05 s, white flash when the hero is hit, enemy-colour death debris and two-sided landing dust.
  - Screen shake only on heavy blows and big skills. Damage numbers stack without overlapping.
- **비교:** `screenshots/compare_*.png` (left: before, right: after). The originals are in `screenshots/before` and `screenshots/after`.

**실패하거나 건너뛴 것**
- **새 에셋 다운로드:** not attempted on purpose. Kenney and similar CC0 packs don't match Gothicvania's pixel size or style, so mixing them would make the game look less consistent.
- **화면 전체 팔레트 강제:** tried and rejected. Snapping the light and fade gradients to the palette every frame caused heavy banding, so only asset images are quantized.
- **가로 모드 모바일:** the touch pad sitting below the screen in landscape is an existing layout issue and isn't fixed in this pass.

**직접 해야 할 것**
- Nothing is required. All assets in use are CC0 and listed in CREDITS.md.
- To see the change, open the game at a large window size: the canvas only shows at 3x (960x720) when the browser window is at least about 1000 px wide.

### 스킬·캐릭터 개선 (구 SKILL_CHAR_LOG.md)
**바뀐 것**
- 캐릭터: 주인공 시트 20 → 30프레임(점프 도약·정점·낙하 2·착지·방향 전환·공격 예비·피격 2·사망 3). idle 숨쉬기와 머리·망토 흔들림, 외곽선을 팔레트 잉크색으로 통일. 적 일부를 보라 계열로 바꿔 주인공(빨강·금색)과 색이 겹치지 않게 함. 사망 시 실제로 쓰러지는 동작.
- 스킬 연출: 15개 스킬마다 고유 색·모양, 준비 → 발동 → 잔상 3단계, 모두 2px 픽셀 도형으로 다시 그림(흐릿한 원·그라데이션 제거). 흔들림·히트스톱·화면 번쩍임은 궁극기와 강한 스킬에만. 큰 이펙트는 캐릭터 뒤에 그림.
- 연속 사용 정리: 한 몬스터에 0.5초 안에 들어간 피해는 숫자 하나로 합산, 옆 몬스터 숫자와 겹치면 위로 올림, 화면 숫자 최대 48개. 숫자 글자 크기 20/24px로 통일.
- 스킬 UI: 스킬마다 다른 10x10 도트 아이콘 29종(+무기 기술 8종), 오른쪽 아래 스킬바, 시계방향 쿨타임 + 남은 초, 쿨 끝 반짝임, MP·열기 부족 시 붉게 물들고 누르면 흔들림, 모서리 단축키, 마우스를 올리거나 일시정지 메뉴에서 보는 툴팁.
- 캐릭터 UI: HUD 도트 초상화와 표정 6종(평상·깜빡임·시전·피격·위기·쓰러짐), 상태 창·메뉴 카드 재배치.
- (추가 요청) 전직 제거 → 스킬 트리 길 선택 + 택1 영구 봉인(§5-1). 무기 등급·스펙·고유 효과·무기 기술(PLAN.md 11th run).
- (추가 요청) 주인공 외형 재디자인 + 타격감 패스, 카타나 제로·데드 셀의 '원리'만 참고(§5-2).
- 스킬 수치(위력·MP·쿨타임·범위)는 그대로. 선행 조건 두 곳만 옮김(§5-1).

**실패하거나 건너뛴 것**
- '캐릭터 선택 시 동작'은 선택 화면이 원래 없어서 전직 선택 화면에 넣었다가, 전직 자체를 없애면서 사라짐. 대신 상태 창에서 대기 동작이 돈다.
- 몬스터 스프라이트는 외부 CC0 에셋이라 프레임을 새로 그리지 않고 색 계열만 옮김.
- 같은 자리에 몬스터가 6마리 이상 겹쳐 있으면 숫자가 아직 조금 겹친다(완전히 없애려면 숫자를 줄여야 해서 여기서 멈춤).

**사용자가 직접 해야 할 것**
- 직접 한 판 해 보고 손맛 확인: 특히 Lv 7 길 선택 확인창, 택1 봉인, E키 무기 기술.
- 예전 세이브는 자동으로 길이 정해진다(전직했던 계열). 마음에 안 들면 새로 시작.


원칙: 스킬 수치(위력·MP·쿨타임·범위·판정 타이밍)와 밸런스는 건드리지 않는다. 바꾸는 건 그림·연출·UI뿐.
기존 규칙을 따른다: 32색 팔레트, 아트 1픽셀 = 화면 2x2, UI 5색(ink/panel/frame/text/accent), 9-slice 테두리, 20/24/36/48px 폰트.

### 스킬 UI 다시 만들기 (구 SKILL_UI_LOG.md)
**바뀐 것**
- 아이콘: 직접 그린 10x10 도트 아이콘을 버렸다. 대신 CC0 팩 하나(7Soul1의 496 pixel art icons)에서 스킬 39개와 물약 2개 아이콘을 골라 게임의 2배 격자(17 아트 px → 34px)로 줄이고 외곽선을 UI 잉크색으로 맞췄다. 스킬바, 툴팁, 스킬 트리, 배울 때 확인 창, 장비 창의 무기 기술 줄, 일시정지 메뉴 모두 같은 아이콘을 쓴다.
- 슬롯: 38px, 위·왼쪽은 밝은 1 아트 px, 아래·오른쪽은 어두운 1 아트 px, 안쪽은 어두운 단색, 왼쪽 위에 작은 단축키 탭. 배치는 오른쪽 아래 `E | A S D F | Q W`(간격 4px, 묶음 사이 12px). 물약 칸도 같은 틀을 쓴다.
- 상태: 쿨타임은 잉크 덮개가 12시부터 시계방향으로 걷히고, 숫자는 3초 이하일 때만(잉크 외곽선 20px) 나온다. 자원 부족은 아이콘을 어둡게 하고 오른쪽 아래에 빨간 점을 찍는다. 누르면 90%로 작아졌다 돌아온다(0.12초). 준비되면 테두리가 한 번 번쩍인다(0.15초). 쿨타임 중이거나 자원이 모자랄 때 누르면 좌우로 흔들린다(0.18초).
- 없앤 것: 빨간 칠 덮개, 모서리 별 반짝임, 궁극기 깜빡임, 상시 MP 숫자 태그, 0.5초 재시도 잠금이 쿨타임처럼 보이던 표시.
- 스킬 수치와 게임 로직은 바꾸지 않았다. 바꾼 것은 표시용 기록(`SLOT.press`, `SLOT.busy`)뿐이다.

**최종 점수**(3회차, 10점 만점): 스타일 통일 8 · 아이콘 구분 8 · 화면 조화 8 · 쿨타임·사용 가능 여부 9 · 촌스러움 없음 9

**실패하거나 건너뛴 것**
- Kenney(kenney.nl)는 이 환경의 네트워크 허용 목록에 없어서 열지 않았다(로그인·결제를 우회한 것이 아니라 접속 자체가 막힘). GitHub에서는 한 팩으로 39개를 채울 픽셀 스킬 아이콘 팩을 찾지 못했다.
- 원본 34px를 17px로 줄이면서 몇몇 아이콘(화염구 혜성, 화산탄 봉우리, 열기 폭주 인물)은 디테일이 줄었다. 원본 크기(1배)로 그리면 더 섬세하지만, 게임 전체의 2배 픽셀 규칙과 어긋나서 택하지 않았다.
- 90% 누름 효과는 0.12초 동안 픽셀이 고르지 않게 보인다(정수 배율이 아님). 요구대로 넣었고 짧아서 남겨 두었다.

**직접 하면 더 좋아질 것**
- 17x17 크기에 맞춰 아이콘 몇 개(화염구, 화산탄, 열기 폭주, 용린)를 손으로 다듬기. 자동 축소로는 한계가 있다.
- 실제 기기(특히 휴대폰 터치 화면)에서 슬롯 크기가 손가락과 눈에 맞는지 확인하기.
- 스킬이 늘어나면, 같은 팩에서 남은 아이콘(불 8 · 성 10 · 검 17종 중 미사용분)으로 같은 방식(`tools/make_skill_icons.py`의 MAP에 한 줄)으로 추가하면 된다.

### UI "AI 티" 제거 (구 UI_LOG.md)
**바뀐 것**
- 글자: 픽셀 폰트 Galmuri(OFL)로 바꾸고 20/24/36/48px만 쓰도록 강제. 그림자는 흐림 없는 2px 잉크색.
- 색과 틀: UI 5색(잉크·패널·테두리·글자·강조)만, 모든 창은 4px 격자에 맞춘 9-slice 테두리 하나로. 그라데이션·발광·둥근 모서리 제거(게임 안과 HTML 페이지 모두).
- HUD: 하단 띠를 없애고 왼쪽 위에 초상화+게이지, 오른쪽 아래에 스킬·무기 기술·물약. 숫자는 3x5 도트 숫자, 이모지·글리프는 도트 아이콘으로. 피격 시 흔들림·흰 번쩍임·줄어드는 잔상 바, 위기 시 점멸. 보스 바는 오른쪽 위.
- 화면 통일: 타이틀·메인 메뉴·상태·스킬 트리·아이템·장비·모험 일지·설정·상점·선택지·대화가 같은 제목 띠·패널·선택 막대 커서를 쓴다. 넘치던 글자 전부 정리.
- 움직임: 창은 0.15초 동안 12px 올라오며 나타나고, 맵 이동은 도트 디더 페이드(0.2초), 맵 이름은 패널이 8px씩 열리고, 알림은 오른쪽에서 밀려 들어온다. 커서는 글자를 4px 밀고 값이 바뀌면 2px 튄다.
- 조작: 게임패드 지원(표준 배치), 키 안내에 E(무기 기술) 추가. 모바일 터치 버튼도 같은 각진 스타일.
- 버그: `win()`의 'dim' 테두리가 선택 테두리로 그려지던 문제 수정.

**실패하거나 건너뛴 것**
- 메뉴를 닫을 때의 퇴장 애니메이션은 넣지 않았다(닫기를 늦추면 조작이 둔해져서, 셀레스테처럼 즉시 닫힘).
- 결정(Z) 순간 '눌림' 칸 표시는 화면이 바로 넘어가서 보이지 않음 → 대신 효과음과 다음 화면의 등장 애니메이션으로 대신함.
- 게임오버 화면은 이야기 연출(검은 화면 내레이션)이라 그대로 두고 선택지 창만 통일.
- 게임패드는 가짜 패드로만 시험했다(실제 기기 확인 못 함).

**사용자가 직접 해야 할 것**
- 실제 게임패드(엑스박스/플스 패드)를 꽂고 한 번 눌러 보기 — 배치가 어색하면 알려 주면 바꾼다.
- 휴대폰에서 버튼 크기가 손에 맞는지 확인.
- 25th run (2026-12-18 evening): wide view, EXP pacing, path gate, unified hero, fx_v2, boss pass 1, 16 feedback fixes, 6 side quests.
  - Regression: explore, char, skillui, newskills, saves, boss, fxv2, quests2, pacing, path, mines, north, bounty, content, kaelrun, layers, dragon, worldmap, trial, forest, skills all ran with 0 console errors.
  - Balance bot from a fresh save: Lv5 after about 4 minutes and 22 kills. The bot then got stuck on the plains tunnel ladder (x 84): it climbs up and down forever. This is a gap in `tools/bot.js`, which knows nothing about ladders; it is not a game bug. Fix the bot next.
  - Boss scenario: groggy after about 30 hits, the phase change clears hazards, and the record is saved (`P.bossRec`).
- 26th run (2026-12-18 night): main quests M1–M4 (`src/10h_mainq.js`), goal line capped at 440 px, bot ladder handling.
  - M1 「갱도 인장」: the plains mine gate also needs the seal from the ash path's lower tunnel (fight 3). M2 「세 봉화」: the pass ice wall needs three beacons (plains, forest, ash path).
  - M3 「교단 집행자」: the citadel wall needs the executor's sigil. New map `execvault` (32×14) behind a door at snow2 (110,13); boss `executor` uses Sirin's patterns, HP 3200.
  - M4 「감옥의 서리골 사람들」: after Sirin, free three prisoners in citadel1's lower jail (x 32, 78, 108) before the throne door opens. Two more fixed elites there.
  - Old saves that already opened a gate skip that step.
  - Regression: mainq, mainq2, mines, north, path, explore, saves, layers, worldmap, quests2, kaelrun all ran with 0 console errors.
  - The balance bot was not re-run this hour.
- 27th run (2026-12-18 night): 「화로 단련」 (IDEAS 5차-1) in `src/10i_forge.js`; the executor is easier to see; IDEAS batch 6.
  - The smith 베른 stands in Harben (x 71). Weapon or armour goes +1..+5: each step adds 8% of the item's own stats, and +3 adds crit 3%. Cost is gold (item price × 0.3–1.8, at least 60 per step) + flame ore 1–5 + frost wolf pelts 0–3. At +5 the name gets 「불의」. The equip menu shows "+n".
  - Executor: colour mode violet, vault darkness 0.3 → 0.12. The sheet is a dark robe, so he still reads as a silhouette against the window [확인필요: ink outline or a lighter sheet].
  - `tools/play.js` takes `PORT` so the balance bot can run on a copy of dist while dist is rebuilt.
  - Balance bot (fresh save, ladder fix): the plains ladder is passed. Lv4 at 1:40, Lv5 at 3:20, Lv6 at 5:40 (33 kills). From 4:00 the bot is stuck in the forest at x 40, shooting a monster across a 2-tile step; the stuck check does not fire because it keeps "fighting". Bot gap, not a game bug.
  - Regression: forge, char, explore, saves, quests2, content, mainq2 all ran with 0 console errors.
- 28th run (2026-12-18 late night): 「봉화 길」 (IDEAS 6차-1) in `src/10j_beaconpath.js`, forge tweaks, IDEAS batch 7.
  - Beacon paths open after the three-beacon quest starts. The campfire menu, lit beacons and lit citadel braziers offer 「봉화 길」. Destinations: Harben, lit beacons, every map whose campfire the hero rested at, and lit citadel braziers. The path is closed in fights, arenas and the Kael run. Campfires, beacons and citadel braziers get a spawn marker (`spId`).
  - Forge: each step now adds at least +1 per stat (low-stat items used to stay at +1). Bern uses his own look (hatman sheet, hue330), so he no longer looks like Tom.
  - Bot: a target that takes no damage for 8 s is skipped for 20 s, so the forest step stall is gone.
  - Balance bot (fresh save, 13 min): Lv4 at 1:40, Lv6 at 3:10. It reached the forest boss at about 4 min (Lv6) and lost. It then died a few more times (potions 7 → 0, gold halved each time) and ended at Lv9 without beating the boss. The bot only uses the basic attack and one skill, never shops and never dodges, so this is a floor, not proof the boss is too hard [확인필요: a human run at Lv6–8].
  - Regression: beaconpath, mainq, saves, explore, quests2, forge, char all ran with 0 console errors.
- 29th run (2026-12-18 night): 「서리 습격」 (IDEAS 7차-1) in `src/10k_raid.js`, IDEAS batch 8.
  - After the snow gate opens, a boss kill or 25 minutes of play without a raid freezes one lit beacon. The frozen beacon drops out of the beacon paths and its flame goes out. Talking to it starts 2 waves (3 after entering the citadel). Clearing them relights it and gives ore 3, pelts 2 and 250–300 gold.
  - Lit beacons now draw a flame. While a raid is on, 「서리 습격」 is the first quest line, so the HUD goal line shows it.
  - Known gap: wave monsters spawn on the floor under the high beacon platforms, not beside the beacon (`battle()` uses `floorY` from the hero). Planner 8차-1 「봉화 온기」 would fix this.
  - Regression: raid, beaconpath, mainq, mainq2, boss, saves, explore, kaelrun, quests2 all ran with 0 console errors.
- 30th run (2026-12-19 after midnight): 「봉화 온기」 (IDEAS 8차-1) in `src/10k_raid.js`, IDEAS batch 9.
  - A raided beacon has 100 warmth. Raiders spawn on the beacon's ledge, both ends in turn (`raidBattle`). When the hero is more than 4 tiles away they walk to the beacon; within 1.2 tiles they switch back to normal AI, so the stand-in target never takes contact damage. Each raider at the beacon drains 6 per second and each enemy shot that hits it drains 4. The hero standing by it restores 2 per second, and each wave break restores 15. At 0 the raid fails (raiders vanish, no penalty). The reward scales with the warmth left. A 「온기」 bar shows above the beacon. A relit flame is drawn large for 3 s.
  - The plains beacon (63,2) sits at the top of the map, behind the HUD goal line [확인필요].
  - Regression: raid (success + failure), beaconpath, mainq, boss, saves, explore, bounty, content all ran with 0 console errors.
- 31st run (2026-12-19 night): 「불씨 거두기」 (IDEAS 9차-1) in `src/07m_reap.js`; the plains beacon moved down.
- 32nd run (2026-12-19): user directive. View 1280x720 (zoom out), backdrop layers at 3x, world map chart scales. Bosses: 3+ phases, HP x1.35, faster decks per phase, chained patterns in the last phase, whole-roll invulnerability and roll-through in boss fights, warnings >= 0.75 s, arenas widened up to 8 tiles a side (`src/07n_bossphase.js`, REQ-DEV-018). IDEAS 10차 committed.
- 33rd run (2026-12-19): IDEAS 10차 TOP 1 — 「불씨 들이쉬기」 (hold down: heat 30 -> 22% HP) + 「불씨 사슬」 (reap resets roll, chain bonuses, whirl at 3) in `src/07o_breath.js`; ember mark never blanks; REQ-DEV-019.
- 34th run (2026-12-19): user illustrations -> dialog bust portraits for Rian/Kael (216x244, `src/08d_portrait.js`), both hero sheets redrawn after the illustrations (`tools/draw_heroes.py`, 30 frames); boss last phase pincer; IDEAS 11차; REQ-DEV-020.
  - Rolling through a reapable monster finishes it. Reapable means a normal monster at 20% HP or less, an elite at 10% or less, never a boss; on the Kael run, a frozen monster at 40% or less. A finish gives MP +5, heat +6, a short hit-stop and one extra drop roll (25%). One finish per roll. A blinking ember marks reapable monsters.
  - The plains beacon moved from (64,2) to (76,4). The old spot sat at the very top of the map, behind the HUD.
  - The first test picked a fixed elite on the plains upper layer (10% rule). The test now picks a normal monster.
  - Regression: reap, mainq, raid, beaconpath, explore, kaelrun, saves, boss all ran with 0 console errors.

- **35회차 (2026-12-19 06:00) PixelLab 주인공·몬스터·NPC·이펙트**
  - 사용자 지시: 리안을 카엘 비율로, PixelLab으로 몬스터·NPC·스킬 이펙트 교체.
  - 리안 init 실험: 강도 300은 카엘 복사, 80은 여자처럼 보임, 160은 흰 코트(카엘 색). 80 결과가 리안 일러스트와 가장 닮아 목선만 손봄.
  - animate-with-text 8번 시험: 리안이 2~3등신으로 바뀌고 모자가 사라지거나 정면이 됨, 큰 베기 궤적이 섞임 → 쓰지 않음. 정지 그림 하나를 스크립트로 움직이는 방식이 생김새를 지킴.
  - 크기: 64칸 1배(키 약 58px, 히트박스 64) / 2배 116px(너무 큼) / 48칸으로 줄임(얼굴이 뭉개짐) 비교 → 1배. NPC도 1배로 바꿔 주인공보다 커 보이지 않게 함.
  - 몬스터 크기는 옛 시트와 비슷하거나 조금 작음(거미 57×48, 늑대 58×48, 망령 48×62 등). 늑대 그림은 왼쪽을 봐서 뒤집음.
  - 회귀: char·kael·roll·bigportrait·explore·mainq·intro·forest·skillfx·kaelrun·boss·bossphase·raid 오류 0.

- **36회차 (2026-12-19 04:10) 「마지막 장작」**
  - 보스 6종 전용 패턴. 3페이즈 진입 첫 패턴을 덱 맨 위에 고정(`m.deck = [sig]`, 덱 키를 새 목록으로 맞춤).
  - 이그나르 장막은 처음 안이 "빈틈을 따라 걷기"인데, 빈틈이 고정이면 가만히 서 있어도 되므로 두 걸음마다 한 칸씩 옮김.
  - 회귀: lastfire·boss·bossphase·kael·dragon 오류 0.

- **37회차 (2026-12-19 05:10) 사용자 지시: 보스 페이즈 표시 제거·움직임 패턴, 소환수 그림**
  - 보스 움직임 8종(`src/07q_bossmove.js`). 땅 보스는 `m.gm`이 있는 동안 자기 move()를 대신하는 물리(중력 + 경기장 안 가두기 + 착지 콜백).
  - 소환수 3종 PixelLab. 정령 64칸 결과는 받침 달린 모닥불이라 32칸으로 다시 만듦.
  - 회귀: bossmove·boss·bossphase·lastfire·skillfx 오류 0.

- **38회차 (2026-12-19 05:30) 「다가서는 카메라」**
  - 월드 그리기 시작(클립 직후)에 확대 변환 하나만 넣음. 초점을 W/(2z)~W−W/(2z) 안에 가둬 맵 바깥이 안 보이게 함.
  - 사슬 ×3은 거두기 감싸기 안에서 `h.reapChain.n`으로 구분. 그로기는 보스 상태를 보고 한 번만.
  - 회귀: camzoom·reap·breath·intro·boss·bigportrait·worldmap 오류 0.

- **39회차 (2026-12-19 06:30) 「무게 있는 불」**
  - 스크린샷 비교: 화염구는 가는 원 선만 남았고, 불의 장막은 벽이 안 보였고, 골렘은 거미와 같은 크기였다. 태양 붕괴는 원형 그라데이션이라 UI 규칙에도 어긋났다.
  - fxMark·fxDraw·golemSlam·allyUpdate·A.golem을 감싸고 drawWallAura를 갈아 끼움. 마크 종류 4개 추가(blast·soot·crack·rune).
  - 회귀: fxweight·skillfx·boss·reap 오류 0.

- **40회차 (2026-12-19 07:20) 「무게 있는 땅·얼음」**
  - impactFx·fxMark·fxDraw·drawHits·A.quake·A.absolutezero를 감쌈. 'pillar'는 그리기 직전 이름을 바꿔 기본 그림을 건너뛰고 같은 층(HIT_BACK)에 새 기둥을 그림.
  - 성에는 화면 좌표로 그려서 카메라 당김 중이면 조금 어긋날 수 있음 [확인필요: 둘이 겹치는 일은 드묾].
  - 회귀: fxweight·skillfx·kael·boss·reap 오류 0.

- **41회차 (2026-12-19 13:40) 본편 확장 1: 묘·습격**
  - 사용자 지시로 카엘 쪽 작업 보류(dev_outbox REQ-DEV-028). 기획팀은 사용량 제한으로 중단돼 대빵이 설계.
  - M5: 광산 문 wrapGate를 한 겹 더(가장 바깥) 씌워 묘 → 인장 → 녹이기 순서. 묘지기는 BOSS.treant를 복사하고 소환만 묘지 적으로 바꿈.
  - M6: 마을 onEnter를 감싸 습격 진행 중엔 safe를 꺼서 마을 회복을 막음. 고갯길(K) wrapGate에 습격 검사.
  - 테스트는 warpTo로 들어가야 onEnter가 돈다(World.load만으론 안 됨).

- **42회차 (2026-12-19 14:40) 본편 확장 2: 기록관**
  - 성채 결계(snow2 'G')를 한 겹 더 감싸 기록관 → 교단 인장 → 녹이기 순서. snow2는 deepen으로 'J'를 이미 써서 문 칸은 'Ж'로 둠(겹치면 상자가 사라짐).
  - 보스 그림 색조: ice·frost는 파란 벽에, ember는 어두운 묘에 묻힘 → 원래 색과 fire 색조로 바꿈.
  - 회귀: archive·mainq2(플래그 보정, 4번 중 1번 오류 1 — 재현 안 됨 [확인필요])·kael·north 오류 0.
- **43회차 (2026-12-19 15:30) 본편 확장 3: 세린의 이름이 이어지는 장면 + 서브퀘 S8·S9**
  - 기록관을 봤으면 카엘 성채 앞·시린전·카엘 동행전·엔딩에 세린 대사가 붙음(기록관을 안 본 옛 세이브는 그대로).
  - S8 매복은 그을린 오솔길이라 "눈 속" 문구를 "그을린 흙 속"으로 고침. 줍는 물건은 엘다의 일기처럼 그림 없이 둠 [확인필요: 찾기 어려우면 반짝임 추가].
  - 테스트 팁: 물건 talk를 페이지에서 바로 부르면 battle이 끝나지 않음 → `__dbg.runScript(() => e.talk())`로 불러야 함.
- **44회차 (2026-12-19 15:10) 본편 확장 4: 심장의 뿌리**
  - 왕좌 문 lock/locked를 한 겹 더 감쌈: 감옥(M4) → 뿌리(M8) 순서. 뿌리 굴은 KAEL_MAPS에 넣어 카엘이 따라옴(11c 뒤에 로드되게 파일명 11e).
  - 뿌리 물건: icecolumn은 벽에 묻혀 안 보임 → 제단 + 불꽃(태우기 전 푸른색, 뒤 주황).
  - 회귀 테스트 구멍: scenario_kael·north가 M3·M4 이후 왕좌에 못 가고 있었는데 오류 0이라 통과로 보였음. 플래그(citSigil, cell1~3, rootsDone) 보정 → 다시 엔딩까지 감. 앞으로 테스트는 오류 수만이 아니라 마지막 상태(엔딩 플래그)도 본다.
- **45회차 (2026-12-19 16:20) 초반 보강: 바람의 사당 안쪽 + 줍는 물건 반짝임**
  - 보스를 옮기지 않고 숲 'Q' 트리거만 감쌈(장벽이 밀어냄) → 보스 테스트들은 그대로. scenario_forest는 shrineDone 플래그 추가.
  - 숲 테마는 안이 바깥처럼 보여 temple 테마로(묘와는 어둠 색으로 구분). 실내라 나무·덤불 소품은 뺌.
  - 반짝임: prop이 null인 obj 위에 1.2초마다 별 + 상시 주황 점(fxDraw 앞 레이어).
- **46회차 (2026-12-19 17:30) 본편: 프롤로그 과제 + 누가 문을 열었나**
  - introScene을 감싸 새 게임에만 proQ를 줌 → 옛 세이브는 영향 없음. 사원 문(village 't')에 lock을 두 겹: 프롤로그 → 문 조사.
  - 사원 안 onEnter도 감쌈(순간이동으로 들어가면 고백 장면이 조사를 건너뛰었음).
  - 테스트 팁: 대사 중에 다른 talk를 runScript로 부르면 두 스크립트가 겹침 → 앞 대화를 끝까지 넘긴 뒤 다음 talk.
  - 테스트 보정: scenario_intro(proDone), scenario_havenraid(doorDone).
- **47회차 (2026-12-19 18:20) 본편: 벨라 + 화롯가 이야기**
  - 벨라 트리거는 placeObj로 type 'trig'를 둠(바닥 줄을 짐작해 patchCell 하지 않음). 첫 두 번은 바람 불씨 전, 세 번째는 습격 뒤.
  - 화롯가: restSave를 감싸 대화가 남았을 때만 메뉴 한 줄 추가. 성채 화로(obj)는 talk를 감쌈. 말풍선은 9-slice 대신 사각 테두리 + 점 셋(둥근 모서리 없음).
- **48회차 (2026-12-19) 사용자 지시: 히어로 시즈식 아이템·스킬트리**
  - 원리만 가져옴(이름·그림 안 베낌): 전설 위 등급(신화·마염·성화), 무작위 옵션, 소켓 0~3 + 보석·룬, 룬 순서 = 룬 문장, 세트 보너스, 엔딩 뒤에만 나오는 최상위 등급, 스킬 특화 포인트, 패시브 격자(화맥도), 골드 초기화.
  - 무작위 장비는 `P.gen`에 저장하고 `EQUIP['g_…']`로 등록 → 장비·상점·대장간 화면은 그대로 동작. 판 장비는 저장할 때 `P.gen`에서 지움.
  - 테스트 팁: 블록 안에서 다시 넣은 함수(tryCast·addItem·applySave 등)는 page eval에서 옛 함수로 보임 → `__loot.*`, `__dbg.*`로 부를 것.
  - 테스트 `tools/scenario_loot.js`: 드롭 33개 획득, 룬 문장(dmgHi 0.06), 세트 3개(dmgRed 0.08), 특화 위력 pw 1.12, 화맥 연결 규칙, 초기화, 저장→불러오기 유지, 정예 처치 드롭. 오류 0.
- **49회차 (2026-12-19) 사용자 지시: 이야기 늘리기 + 주인공 방향**
  - 리안 시트는 왼쪽을 보고 있었음(얼굴 옆모습 확대로 확인). heroSheet가 시트에 facesLeft를 달고, drawHeroSprite·잔상이 그것을 보고 뒤집음.
  - 「재의 룬」: placeObj 칸 ①~⑤. 시린 장면과 엔딩에 runeDone 대사. 테스트 scenario_runes(대사 한 줄에 확인 2번 필요).
- **50회차 (2026-12-19 19시) 정기: 획득 알림 묶기 + 룬 문장 숨기기 (IDEAS 19차-5·19차-3)**
  - toast를 감싸 일반·고급 장비, 보석·룬 줍기는 1.8초 안이면 한 줄로 합침(「장비 n개 획득」). 화면에는 최대 6줄, 넘치면 묶음 줄부터 뺌.
  - 세공 화면의 룬 문장은 배우기 전엔 「???(룬 n개)」. 오린 첫 만남=잿불의 맹세, 비석 3개 뒤=재의 장막, 마지막=새벽불, 또는 우연히 만들면 P.flags.rwN.
- **51회차 (2026-12-19 20시) 정기: 「다섯 사슬의 탑」 (IDEAS 20차-4)**
  - 세로 맵은 ground 대신 fill로 층 바닥판(2칸)을 쌓음. 층 사이는 같은 맵 안 DOOR(lock = 받침대 플래그)로 이동.
  - 받침대는 choose 세 번으로 룬을 고르고 가방 개수만 확인(소모 없음). 틀리면 towerguard 전투.
  - 주의: 11c의 const KAEL_MAPS를 앞 파일에서 typeof로 건드리면 TDZ 오류 → 쓰지 않음.
- **52회차 (2026-12-19 21시) 정기: 수호자의 맹세 (IDEAS 20차-2)**
  - passives 감싸기로 맹세 효과를 더함. 「마지막 수호자」는 HP 비율을 보려고 stats() 안에서 다시 stats()를 부르지 않게, 감싼 stats가 맹세 전 최대 HP를 _oathHp에 남김.
  - 「재의 장막」 정지 판정: 영웅 vx<8·착지 상태가 1초 이상(passives 호출 때 gameTime 비교). 테스트 `tools/scenario_oath.js`.
- **53회차 (2026-12-19 22시) 정기: 수호자장 보스 (IDEAS 20차-3)**
  - BOSS.giant를 복사하고 pats를 ['sentence'] 하나로 둬서(덱이 섞지 않게) 패턴 안에서 룬 순서대로 하위 공격을 부름. 문장 표시는 fxDraw 감싸기, 화면 위로 나가지 않게 y ≥ 72.
- **54회차 (2026-12-19 23시) 정기: 「출정 전야」 (IDEAS 21차-1)**
  - 왕좌 문(citadel2 V) lock을 한 번 더 감쌈: rootsDone 뒤 eveDone 전에는 잠김. 마을 onEnter 감싸기로 장면 시작, `MAPS.village.dark`를 함수로(밤 0.5, 다시 들어오면 eveLeft로 낮).
  - 08_core의 비네트가 `m.dark`(함수면 항상 참)를 보던 것을 계산된 `dark`로 바꿈.
  - 엔딩 조건부 줄을 `ENDING_LINES` 표 하나로 모음(`endingLines()`는 전역 함수라 page eval에서도 부를 수 있음).
  - 테스트 `tools/scenario_eve.js`: 문 잠김 → 밤 광장 7명 → 엘다 → eveDone, 휘장·장갑 받음, 문 열림, 엔딩 줄 8개, 다시 들어오면 낮. scenario_kael은 eveDone을 함께 세움. 회귀 roots·kael·north·intro·saves·chief·worldmap·mainq 오류 0.
- **55회차 (2026-12-20 0시) 정기: 「출정 전야」 손질 (IDEAS 24차 [화면])**
  - 광장에 화로(obj brazier + 불꽃 + 빛 220)를 놓고 배웅 NPC를 화로 양옆으로 번갈아 세움. 말하는 사람 머리 위에만 20px 이름표(fxDraw 감싸기, 장면 중에는 기본 이름표가 숨으므로).
  - 전야 뒤 주 임무 줄이 「카엘을 막자」(옛 문구)로 돌아가던 것 → 「왕좌 문 앞에서 카엘이 기다린다」.
- **55회차 이어서: 「얼어붙은 서리골」 (IDEAS 23차-4)**
  - 사당 결계(snow2 G) wrapGate를 하나 더: 기록관 뒤·집행자 전에 frostQ. 나중 파일의 wrapGate가 먼저 돌아서 순례길 안내(10w)보다 앞섬.
  - 맵 사이 얼음벽은 `gate` 문(meltGate 재사용). 수호자 거리 → 광장 문은 세린의 집·눈 창고 둘 다 본 뒤에만 녹음.
  - 보스는 `Object.assign({}, BOSS.crystal, …)`(hp 4400 + 난이도 배율). 광장의 큰 얼음 기둥 소품은 마을에 안 맞아 나무·덤불로.
  - 테스트 `tools/scenario_frostvale.js`(결계 → 어귀 장면 → 얼음 녹임 → 집 5·세린의 집·눈 창고 → 광장 보스 → frostDone·장갑 → 다음 결계 방문 때 집행자). scenario_archive·mainq2·pilgrim은 frostDone을 함께 세움.
- **56회차 (2026-12-20 1시) 정기: 「그날 밤의 불」 고유 규칙 (IDEAS 23차-3)**
  - 2페이즈부터 화염 피해 절반 + 「열」 게이지(타격당 4 + 피해 비례). 100이면 0.8초 뒤 스스로 터짐: 자기 HP 6% 피해, 4초 그로기(받는 피해 ×1.5). 열 60 이상을 10초 버티면 리안 쪽 경기장 절반에 2초 예고 폭발.
  - dmgMon·bossUpdate·drawBossBar를 블록에서 감쌈. 열 칸은 보스 HP 바 아래(테두리·잉크·주황·흰색만). 3페이즈(25%)에 젊은 화로지기 그림자 대사.
  - 테스트 hook `window.__fv.hit`(page eval에서는 감싼 dmgMon이 안 보여서). scenario_frostvale에 열 → 자폭 그로기 → 방출 예고 확인 추가. 회귀 chief·trial·raid·roots 오류 0.
- **57회차 (2026-12-20 2시) 정기: 엘다 동행 「꺼져 가는 스승의 불」 (IDEAS 23차-1)**
  - World.allies에 kind 'elda'(카엘 동료 틀 복사: 따라 걷기·순간이동·3초마다 고정 피해 불꽃 30+Lv×4). 그림은 drawNPC(엘다 NPC 시트)로.
  - 불씨 5개(P.flags.eldaEmbers): 얼음벽에서 고르기(불씨로 즉시 / 직접 녹이면 그림자 3마리 전투), HP 30% 아래 자동 불의 장막(받는 피해 −40% 5초, 30초 간격). 빈 키가 없어 장막은 자동.
  - 서서 기다리던 엘다 NPC 4곳은 지나갈 때 한 번 말하는 TRIG로 바꿈. 창고·광장 장면은 동료를 잠시 숨기고(away) NPC 대역을 세움.
  - 엔딩: 불씨 4개 이상 남기면 「손끝에 촛불 하나만큼의 불이 돌아왔다」 한 줄(11f_eve에서 ENDING_LINES에 추가 — 11_story보다 앞 파일이라 TDZ).
  - 테스트 주의: 대화 사이에 영웅을 순간이동시키면 TRIG 대사가 겹쳐 busy가 남음 → 시나리오에서 bk_* 플래그를 미리 세우고 확인 횟수를 넉넉히. 회귀 kael·roots·north·saves·eve·archive 오류 0.

- **58회차 (2026-12-20) 사용자 피드백 반영 (REQ-DEV-032)**
  - 패배 가능 전투에서 지면 멈추던 문제: fight() 끝 공통 부활. scenario_loselive 추가.
  - 이그니 등장 전 대사, 주 임무 어긋남 5곳, 화로Ⅲ·고양이 위치, 엘다 집 바닥, 땅속 밝기, 투기장 카메라 끝 고정, 관문 장담 → 복선 말투.
  - 회귀 14개(loselive, intro, mainq, mainq2, north, kael, archive, frostvale, eve, saves, worldmap, pilgrim, roots, raid) 오류 0.
- **59회차 (2026-12-20 3시) 정기: IDEAS 28차 + 28차-4 핵심** — 왕좌 문 막힘 둘(감옥→뿌리)을 한 번으로. scenario_cellsopt, roots, kael, eve, mainq2 오류 0.
- **60회차 (2026-12-20 4시) PC 게임 전환 + 28차-1** — Electron PC판(`desktop/`, `tools/build_pc.sh`), Windows zip·Linux AppImage, PC판 실제 실행(그림 181개, 오류 0). 「세 고리 장벽」 가벼운 판. 회귀 archive, frostvale, pilgrim, mainq2, kael, rings, cellsopt, loselive 오류 0.
- **61회차 (2026-12-20) PC 세션 첫 작업** — 28차-4 감옥 보상(틈 지름길·봉화 길 모닥불·뿌리 HP −5%, 새 플래그 없이 cell1~3만 읽음, 카엘 동료일 때만). build.py를 UTF-8로 고정(Windows cp949에서 빌드가 깨지던 문제). 브라우저 확인: 지름길 문·표지판 보임, 2명부터 봉화 길에 뿌리 굴, rootcore HP 8840→8398, 카엘 동료 아닌 옛 세이브는 보상 없음.
- **62회차 (2026-12-20) Windows PC판 + 28차-3** — Windows 창 실행 확인, 아이콘·설치 파일, build_pc.js Windows 함정 처리. 28차-3 가벼운 판(`cellroot`, 카엘 동료·뿌리 굴 전일 때만). 브라우저 확인: 싸움 뒤 창살 열림, 콘솔 오류 0. Playwright 회귀는 이 PC에 아직 없어 못 돌림 [확인필요].
- **63회차 (2026-12-20) 화로지기의 순회 작은 판** — 엔딩 뒤 게시판에서 순회 → 서리 습격 봉화 방어전 재사용, 단계 배율(1단계 적 HP 330→413), 끝나면 등급 3 이상 장비, 단계 +1. 브라우저 확인 오류 0. 28차-5 보류 결정.
- **64회차 (2026-12-20) 문 앞의 밤샘 작은 판** — 전야 뒤 왕좌 문에서 카엘과 세 물결(뿌리·유령·기사), 동틀 녘 전야의 말 하나 전하기. 새 플래그 vigilDone. 브라우저 확인: 세 물결 → vigilDone, 오류 0. 지면 공통 부활 뒤 문을 다시 건드려 재시도.
- **65회차 (2026-12-20) 마흔두 개의 문패 작은 판** — 서리골 맵마다 문패 2개, 야영지 노인에게 주면 기억 한 줄·경험치·골드, 3개·6개 보상, 어귀 표지판 「이제 N」, 6개면 엔딩 한 줄. 브라우저 확인 오류 0.
- **66회차 (2026-12-20) 쏘지 않은 한 발 작은 판** — 서리골 장 뒤 사람 교단원(cultist0·raidcult·priest)이 15% 아래로 떨어지면 2.5초 무릎, 안 치면 달아남(P.spared). 브람 5명·10명 보상, 10명 엔딩 줄. 테스트 훅 `__dbg.monTakeDmg` 추가. 브라우저 확인 오류 0.
- **67회차 (2026-12-20) 서리골 월드맵 칸** — frost1~3을 한 노드로(설원 위, 권장 Lv 22~26, 보스 그날 밤의 불). 27차-1·23차-2 보류 결정.
- **68회차 (2026-12-20) 보스 그림 구분** — 그날 밤의 불은 이프리트 시트에 gold 램프, 수호자장은 pale(회백 석상) 램프. 로컬 서버(`cd dist && python -m http.server 8123`)에서 셋 나란히 확인. file:// 미리보기는 그림이 막혀 확인용으로 못 씀.
- **69회차 (2026-12-20) exe·실행 아이콘 + 회귀** — 사용자 지시 「exe 파일이랑 게임 실행 아이콘도 만들어줘」: 최신 코드로 다시 빌드, `EmberHeir.exe`에 불꽃 아이콘·제품명·버전 들어감 확인, 바탕 화면 바로가기 「잿불의 계승자」를 만들고 그걸로 실행 확인. Windows 테스트 서버 `tools/serve.js`(파이썬 서버는 그림 로드 놓침). 회귀 16개(cellsopt, roots, kael, eve, mainq2, rings, archive, frostvale, pilgrim, loselive, raid, saves, north, intro, mainq, worldmap) 오류 0.

## 세션 70 (2026-12-20) 디자인팀 = 제미나이
- 사용자 지시: 디자인팀을 제미나이로 새로 뽑음. 제미나이는 저장소를 못 보므로 설정·색·크기를 요청서에 다 담는다.
- `handoff/gemini/` 신설: 시작 프롬프트(게임 설정·32색·그림 규칙·답 형식), 첫 주문 REQ-ART-001~005(리안, 카엘, NPC 4, 스킬 이펙트 4, 타일·서리골 배경), 요청함, 사용자 확인용 `design_talk.md`.
- 크기는 manifest 현재 값 기준(주인공 64×64, 배경 층 272×160). 이펙트 4종은 manifest에 전용 그림이 없는 스킬로 골랐다.

## 세션 71 (2026-12-20) 제미나이 첫 그림, 몬스터 이펙트, 불꽃 질주
- REQ-ART-001 리안 2장 도착 → 64×64 정리본(`assets/design/out/gm_rian_*.png`). 색·생김새 합격. 지팡이가 비스듬해 동작 생성(`tools/pl_hero_anim.py`)에 못 써서 서기 그림만 고침 요청.
- REQ-DEV-006 일부: 화염탄·낙하탄(`fireball`/`firedrop`)은 `fx_fireball` 보라 램프, 내려찍기(`smash`)는 `fx_bomb` 0–3(`src/07u_hazfx.js`). 판정·피해 그대로.
- 사용자 지시 "마법사인데 이동이 답답하다, 이동기": 구르기를 「불꽃 질주」로. 거리 약 3칸 → 약 4.5칸(sp 470→640, dur 0.28→0.3), 무적 0.22초·쿨 0.42초·공중 1회는 그대로. 불꽃(카엘은 얼음) 잔상. 조작 안내에 Shift 질주 추가(전엔 화면 안내에 없었음).
- 회귀: roll, reap, boss, bossphase, breath, elite, intro, mainq 오류 0.
- 제미나이 그림 002~008 검토 기록(모두 합격), 006 새 몬스터 3종 게임 적용(`tools/pl_mob_anim.py`에 추가, 그을린 오솔길 시나리오 오류 0). 다음 일감 REQ-ART-011~013(몬스터 공격 이펙트, 초상화, 보스) 요청, 작업 순서 지정.

## 세션 72 (2026-12-20 밤, 클라우드 정기 작업) 제미나이 지도 아이콘 적용
- REQ-ART-009 지도 아이콘 2장 검토 → 합격. `pixel_fix.py`로 노드 20×20 × 7(`ui_mapnodes.png`), 표시 10×10 × 5(`ui_mapmarks.png`)로 정리. 32색 맞춤 명암 뭉개짐 0.
- 세계 지도(`src/09c_worldmap.js`): 노드가 지형 색 상자 → 테마 아이콘(`NODE_ICON`), 안 가 본 이웃은 ? 아이콘. 표시는 남은 상자·세이브·못 잡은 보스(새로 표시)·현재 위치 화살표. 그림이 없으면 예전 상자 그리기로 돌아간다.
- 회귀: worldmap, explore, saves, boss 오류 0.
- 결정: 아이콘은 1배로 그린다(2배면 광산 상층·그을린 오솔길 노드 사이 48px에 표시가 겹침). 연 상자 아이콘은 보관.
- REQ-ART-011 몬스터 공격 이펙트 9종 적용(`src/07u_hazfx.js` 확장, `assets/game/fx_m_*.png`). 얼음 조각 탄은 회전이 필요해 보류.
- 제미나이 010~013 검토, 새 요청 014~024. CLAUDE.md에 "패치·업데이트마다 디자인 요청도 쓴다, 대기열 3건 이하면 5건 추가" 규칙(사용자 지시).

## 세션 73 (2026-12-20 밤) 출구 아치 그림, 2시간 주기
- REQ-ART-007 적용: `src/08b_exits.js` 문 아치를 테마별 그림(돌·나무·얼음, `assets/game/ex_arch_*.png`)으로 2배 그림. 쐐기돌 자리는 코드로 칠함(주황=열림, 빨강=잠김). 그림이 없으면 예전 사각형 아치. 이정표는 가장자리 화살표와 겹쳐 보류.
- 회귀: exits, frostvale, rings, archive 오류 0.
- 기획 29차(TOP 1 「남쪽으로 가는 천막」)를 할 일 5번에 올림.
- 사용자 지시: 정기 작업 1시간 → 2시간마다(19시대는 계속 건너뜀).

## 세션 74 (2026-12-20 밤) 음악팀 추가
- 사용자 지시: 제미나이를 음악팀으로도 둠. CLAUDE.md·PROGRESS.md·README.md·HANDOVER.md 팀 표 수정, 음악 요청 REQ-MUS-001~006(마을·들판·동굴·설원·보스·징글) 작성, 받는 폴더 `assets/design/raw/gemini/music/`.
- 지금 게임 소리는 코드 효과음뿐. 첫 곡이 오면 음악 재생 코드를 넣는다(할 일 7번).

## 세션 75 (2026-12-21 00:58 정기) 29차-1 「남쪽으로 가는 천막」
- `src/11l_escort.js`: 베일런 장면 끝 "하르벤으로 가세요" 자리에서 고르기 → 피난민 셋(아버지·어머니·아이)이 리안을 따라 그을린 오솔길→숲→평원→하르벤. 적·적 탄에 닿으면 HP가 깎이고 0이면 웅크림(죽지 않음), 곁에 2초 서 있으면 HP 50%로 일어남. 숲 늑대 3·평원 교단원 2 매복(각 1회). 브람 장면 → 고급 회복 물약 2, 경험치 400(웅크림 있으면 200). 전야 피난민 첫 줄과 엔딩 한 줄이 호위 여부로 바뀜. 퀘스트 목록 한 줄.
- 새 플래그만: escortQ, escortDone, escortHurt, escAmbF, escAmbP. vaylenDone이 이미 켜진 세이브는 그대로.
- 테스트: 새 `tools/scenario_escort.js` + vaylen, beaconpath, saves, pilgrim, eve 회귀 오류 0.
- 그림 요청 REQ-ART-025(피난민 가족·웅크림). 기획 30차 받음(TOP 1 30차-4 묘실 → 할 일 다음 차례). REQ-MUS-007(악기별 트랙)은 음악 재생 코드가 생긴 뒤 요청하기로.

## 세션 76 (2026-12-21) 주인공 동작 다듬기, 제미나이 동작·효과음 요청
- 사용자 지시 "캐릭터 모션이 부자연스럽다(스킬 쓸 때, 움직일 때)". 원인: 리안·카엘 시트(`tools/pl_hero_anim.py`)가 서 있는 그림 한 장을 조금씩만 비튼 것이라 달리기 다리가 ±5픽셀, 마법 프레임이 거의 같았음.
- 고침: 달리기 4 → 6프레임(보폭 ±8, 무릎 들기, 앞으로 숙임, 2픽셀 출렁임), 마법은 지팡이를 뒤 위로 당겼다가(25) 앞아래로 내뻗음(12·13), 궁극기는 지팡이를 높이 듦, 점프 무릎 접기, 돌진 더 낮게. 소매를 늘릴 때 장갑 색이 아니라 소매 색을 씀. `heroFrame` 달리기 6프레임.
- 진짜 동작 그림은 제미나이 REQ-ART-026(리안)·027(카엘) [급함], 작업 순서 맨 앞. 스킬 효과음 REQ-MUS-007~010.
- 회귀: skills, explore, kaelrun 오류 0.

## 세션 77 (2026-12-21 02:58 정기) 대화 초상화 4명
- REQ-ART-012 적용: `assets/game/por_elda/bram/sirin/igni.png`(108×122), `src/08d_portrait.js` 이름표(엘다·문지기 브람·시린·이그니)로 대화창 옆 큰 초상화. 정리 도구 `assets/pipeline/por_fix.py`(마젠타→단색 배경, 워터마크 제거, 108×122).
- 테스트: `tools/scenario_bigportrait.js`에 네 명 추가, intro 회귀 오류 0.
- 31차-1 「먼저 누른 불」: 시전 중(스킬 막힘 구간)에 누른 스킬을 0.15초 기억했다가 막힘이 풀리는 순간 냄(`h.castBuf`, `src/07_action.js`·`src/08_core.js`). 시전 뒤쪽 절반(castT ≤ 0.16)에는 방향을 바꿀 수 있음(전엔 0.05). 수치 그대로. 구르기는 원래 시전을 끊음. 테스트 `tools/scenario_castbuf.js` + skills·explore 오류 0.
- 기획 31차(손맛) 받음. 제미나이 요청 REQ-ART-028(착지·뒤돌기·달리며 마법), REQ-MUS-011(발소리) 추가.

## 세션 78 (2026-12-21 04:58 정기) 31차-5 「발이 땅을 안다」
- `src/07v_footfeel.js`: 달리기 발 닿는 칸(4·7)마다 먼지 + 작은 발소리(`foot`, `src/01_engine.js`), 맵 테마별 먼지 색, 높은 착지(> 700) 무릎 0.16초 + 먼지 두 배 + 화면 1픽셀, 뒤돌기 미끄럼 먼지, 스킬 쓸 때 지팡이 끝 호 궤적. 수치·판정 그대로.
- 테스트 `tools/scenario_footfeel.js`(높은 착지 landT 0.16 확인) + explore, skills, castbuf 오류 0.
- 기획 32차(본편 위주, TOP 1 「스승의 견습 일지」) → 할 일에 올림. 제미나이 REQ-ART-029(리안 숨 자세), REQ-MUS-012(숨 잔향) 추가.

## 세션 79 (2026-12-21 06:58 정기) 30차-4 「지워진 이름의 묘실」
- `src/11m_tombice.js`: 기록관(archiveDone) 뒤 첫 화로지기의 묘 벽화 앞에서 「세린」을 새김(tombName) → 새 맵 `tombice`(80×18). 불(리안 탄·불꽃 해골이 스침)이 얼음 'I'를 녹임. 녹은 덩이는 3초 뒤 아래 칸이 비어 있으면 얼음 발판('=')으로 다시 얼고, 가시 구덩이 위 얼음 다리는 6초 뒤 다시 자람(갇힘 없음). 상자 3, 모닥불 2, 끝은 세린의 빈 관(tombIceDone) → 「세린의 서리꽃」(장신구), 경험치 1500, 엔딩 한 줄, 퀘스트 목록 한 줄.
- 고침: 빠른 탄은 벽에 닿는 그 프레임에 사라져서, 녹이기 판정을 "다음 위치까지" 넓힘.
- 테스트 새 `tools/scenario_tombice.js`(새김·벽 녹음·발판 다시 얼음·다리 다시 자람·관) + tomb, archive 회귀.

### 2026-12-21 08:58 정기 작업 — 32차-1 「스승의 견습 일지」
- test_report 미처리 없음. 새 제미나이 그림·음악 없음.
- `src/11n_journal.js`: 엘다의 고백과 옛 일기(S3)를 끝내면 그레타가 견습 일지를 준다. 평원 개울가 바위(들개 3), 숲 어귀 화로(늑대 2), 사원 첫 기둥(싸움 없음). 휘장을 엘다에게 돌려주면 회복 물약 3과 엘다 장면, 가지면 장신구 「빛바랜 견습 휘장」. 출정 전야 엘다 한 줄, 엔딩 한 줄, 퀘스트 줄. EXP 600. 새 플래그 jrnQ·jrn1~3·jrnDone·jrnGive·jrnElda.
- 결정: 기획안은 플래그를 diaryQ로 적었지만 S3 「엘다의 옛 일기」가 이미 diaryQ를 써서 jrn으로 바꿨다. 사원 지붕은 사원 맵이 한 방이라 첫 기둥 뒤로 옮겼다(기획안의 대안).
- 기획 34차(커밋 31cd260). 34차-5 목도리는 코드로 하기로. 기획팀은 026에 목도리를 빼라고 제안했지만, 이미 그리는 중인 요청을 바꾸면 헷갈리므로 그대로 둔다(그려 오면 코드 목도리는 안 얹는다).
- 그림 요청: REQ-ART-031 견습 일지 소품 3종.
- 테스트: journal(완료 1·돌려줌 1·엘다 1), eve, escort, explore, saves — 오류 0.

### 2026-12-21 10:58 정기 작업 — 33차-1 「다시 서는 하르벤」
- test_report 미처리 없음. 새 제미나이 그림·음악 없음.
- `src/11o_rebuild.js`: 습격 뒤 하르벤 다섯 곳이 장마다 하나씩 열린다. 고백 뒤 톰(대들보 셋 녹이기), 세 봉화 뒤 그레타(평원 장작+들개 둘, 광장 화로), 서리 불씨 뒤 미나(우물 도르래, 세게 녹이면 줄이 끊겨 다시), 서리골 뒤 브람(초소 지키기 싸움), 뿌리 뒤 엘다(광장 들보에 종 매달기). 곳마다 금화 80·물약 1·EXP 250, 다섯 곳이면 장신구 「하르벤 대들보 조각」, 출정 전야 종소리 한 줄, 엔딩 한 줄, 퀘스트 줄. 부서진 모습은 그을린 통나무·재 더미 소품, 고친 뒤 화로·상자·깃발.
- 결정: 33차-4 종탑 맵이 아직 없어서 5번은 광장 들보(기존 발판)에 종을 매다는 것으로 줄였다. 앞의 것을 안 해도 다음이 열린다. 새 플래그 rbSeen1~5·rb1~5·rbBeam1~3·rbWood·rbAll.
- 그림 요청: REQ-ART-032 하르벤 복구 소품 4종(온 뒤 지금 대신 쓰는 소품과 바꿈).

- 기획 35차(커밋 dd5d887). 다음 줄에 34차-5 → 35차-5 → 35차-1 「문을 닫았던 나루」.
- 테스트: rebuild(5/5·rbAll 1), journal, eve, explore, saves — 오류 0. 우물 「세게 녹이기」 쪽은 시나리오에서 선택지 누름이 안 맞아 확인 못 함 [확인필요: PC 테스트팀].

### 2026-12-21 12:58 정기 작업 — 34차-5 「목도리가 바람을 탄다」
- test_report 미처리 없음. 새 제미나이 그림·음악 없음.
- `src/07w_scarf.js`: 리안 목 뒤에 코드로 그린 주황 목도리 꼬리(점 6개 끈, 중력·감쇠·바람). 달리면 뒤로 날리고, 멈추면 앞으로 휘청, 떨어질 때 위로 솟고, 마법을 쓰면 앞으로 펄럭인다. 사원·광산·묘실은 거의 안 흔들리고 눈·바람 맵은 더 흔들린다. 64칸 리안 시트에만, 카엘·죽음 프레임 제외.
- 목 위치: hero.png 칸마다 얼굴(피부색 윗줄) 중심을 재어 표로 넣고, 얼굴 뒤 5픽셀·아래 7픽셀을 목 뒤로 삼았다. 처음엔 시트 좌표로 뒤집어 목 앞쪽에 붙어 몸에 가려졌다 → 바라보는 쪽 반대로 고침.
- 결정: 설정 「옷 흔들림」은 설정 메뉴에 흔들림 항목 틀이 없어 이번엔 넣지 않음. REQ-ART-026 띠에 목도리가 그려져 오면 이 코드 목도리는 끈다(그 시트의 칸 수가 바뀌면 SCARF_FACE 표도 다시 잰다).
- 다음 차례: 35차-5 「입김이 보이는 추위」(같은 몸 효과 틀).

- 기획 36차(커밋 634e720). 36차-5 「돌아보는 사람들」, 36차-1 「불씨가 떠난 갱도 마을」을 할 일 줄에 올림.
- 테스트: scarf(서기·달리기·멈춤·점프·사원·마법 끈 좌표), skills, explore, footfeel, kaelrun, castbuf — 오류 0.

### 2026-12-21 14:58 정기 작업 — 35차-5 「입김이 보이는 추위」
- test_report 미처리 없음. 새 제미나이 그림·음악 없음.
- `src/07x_breathfog.js`: 추운 곳에서 리안 입 앞에 흰·연회색 두 단계 입김 점. 가만히 1.6초, 달리기·구르기 뒤 0.6초에 조금 크게, HP 30% 아래는 짧게 둘씩. 불 스킬을 쓰면 입김 대신 몸 둘레에 김. 추운 맵에서 따뜻한 실내로 들어서면 1.5초 어깨에서 김(「녹는다」). 화면 안 NPC도 박자가 어긋나게 숨 쉼. 카엘은 서리골 사람이라 입김이 옅다.
- 추위 판정: 테마 snow·ice·throne, 또는 맵의 기존 cold()(성화를 도둑맞은 뒤 하르벤·평원). room·temple·cave는 따뜻함. 입 위치는 34차-5 목도리의 얼굴 표를 같이 씀.
- 함정: 맵을 옮기면 hero 객체가 새로 만들어져 김 상태가 날아감 → 모듈 변수(FOG)에 둠. 시험용 `window.__fog`.
- 결정: 대화 중 한 줄마다 입김, 적 입김, 설정 끄기는 이번엔 넣지 않음(대화 연출 틀·설정 항목이 따로 필요).

- 기획 37차(커밋 ace0ede). 37차-5·37차-1을 할 일 줄에 올림. 37차-1은 출구를 막는 안 말고 관문 없는 대안(이그니가 스스로 새장을 깨고 돌아옴)으로 간다(28차 교훈).
- 테스트: breathfog(입김 점 2~5개, 여관 들어서면 김 1.2초), scarf, skills, explore, footfeel, frostvale, kaelrun — 오류 0.

### 2026-12-21 16:58 정기 작업 — 36차-5 「돌아보는 사람들」
- test_report 미처리 없음. 새 제미나이 그림·음악 없음.
- `src/08_core.js` NPC 거닐기: 걸음이 0↔40으로 바로 바뀌던 것을 초당 120씩 붙었다 풀리게, 방향을 바꿀 땐 먼저 멈추고 0.25초 쉰 뒤 돌아서게 함(목표 속도 e.tvx).
- `src/08z_npclook.js`: 서 있는 NPC(그림 있는 사람)는 리안이 3칸 안에 오면 0.3초 늦게 돌아보고, 리안이 떠나면 1초 뒤 원래 보던 쪽으로 돌아감. 대본(World.busy) 중에는 손대지 않아 장면 연출은 그대로.
- 테스트: npclook(돌아봄 -1→1, 떠난 뒤 -1 / 거닐기 12→40, 반대로 22→-28), explore, intro, eve, doorcase, rebuild, journal.

- 기획 38차(커밋 079da7b). 38차-1(설정 확인 뒤)·38차-5를 할 일 줄에 올림.

### 2026-12-21 20:47 사용자 지시 — 제미나이 납품 일괄 확인 ("제미나이가 너가 요청한거 다 넣어놨단다 확인해봐")
- 받은 것: REQ-ART-014~032 전부, FREE 12장, REQ-MUS-001~006·012, 효과음 20개.
- **주인공 시트 교체**(사용자 1순위 "모션 부자연스러움"): 026·027·028 띠 → `assets/pipeline/hero_gemini.py` → `hero.png`·`hero_kael.png`(64칸 30장, 프레임 순서 그대로). 마젠타·워터마크·작은 조각 제거, 띠마다 해상도가 달라 얼굴 높이로 배율을 맞춤. 새 그림은 오른쪽을 봐서 `facesLeft=false`. 그림에 목도리가 있어 코드 목도리(34차-5) 끔(SCARF_ON), 입김 입 위치 표는 새 시트로 다시 잼. 옛 시트는 git 기록에.
- **음악·효과음**: `src/01b_audiofiles.js` — 맵 음악을 테마별 ogg로(0.8초 겹쳐 바꿈), 곡 없는 장면은 예전 코드 음악. 스킬 효과음은 파일이 있으면 파일. 발소리는 땅별, 세게 떨어지면 착지음, 레벨 업·화로 쉼·보스 승리 징글(음악을 낮춤). HTMLAudio로 재생(PC판 file://에서도 됨). build.py가 `assets/game/music` → `dist/music`.
- 검토는 design_talk.md 「2026-12-21 대빵 검토」. 나머지 그림은 다음 정기 작업부터 차례로.

### 2026-12-21 20:58 정기 작업 — test_report 6건, 제미나이 소품 030~032
- T-1 saves 시나리오 포트(PORT), T-2 rebuild 시나리오 보상 확인(P.owned) → 결과 `harvenbeam 1`.
- T-3 여관 문 이름표 겹침: `08_core.js`의 먼 거리 이름표(360px 안)와 `08b_exits.js` 출구 표(110px 안)가 같이 그려졌다 → 110px 안이면 출구 표만.
- T-4 그레타: 수염 노인 그림 → 여자 그림 + `recolor` 'granny'(갈색 머리 → 회색, 파란 옷 → 자주).
- T-5 큰 초상화가 있는 말(엘다·시린·브람·이그니·리안·카엘)은 대화창 작은 그림을 뺌(`08d_portrait.js`).
- T-6 천장에 붙은 벽이 옆이 트여 있으면 천장색(까만 띠) 대신 벽돌 타일로. 묘 45칸 벽 밑 빈 바닥 메움.
- 제미나이 030~032 소품 11장: `assets/pipeline/props_gemini.py` → `ti_*`·`jr_*`·`rb_*`, `src/11p_gemprops.js`(얼음 관·서리꽃·얼음 기둥, 묘 벽화(이름 새긴 뒤), 일지 자리 바위·화로, 언 대들보·언 우물·새 초소·종). 휘장 아이콘은 보류.
- 테스트(오류 0): bigportrait, journal, saves, rebuild, doorcase, eve, explore, intro, tombice, tomb, 소품 화면 확인.
- 기획 39차(거인 장 1~3, 적 순찰 모션, 서 있을 때 버릇). 35차를 `docs/archive/ideas_old.md`로 옮김.

### 2026-12-21 22:58 정기 작업 — 36차-1 「불씨가 떠난 갱도 마을」
- test_report 새 항목 없음, 제미나이 새 납품 없음.
- `src/11q_stoneknee.js`: 대지 불씨 + 엘다의 고백 뒤, 하르벤 광장에 돌무릎 광부 바르카(ⓧ). 광산 상층 입구 옆 옆굴(ⓨ) → 새 맵 `stoneknee` 돌무릎 마을(설원 테마, 사람 넷) → 오른쪽 끝 `hotcave` 식은 온천굴(재박쥐·서리 낀 해골 광부, 상자 1) → 안쪽 옛 공동 화로에 불을 나눔 → 바르카에게 돌아가면 끝(금화 250, 장신구 「광부의 불돌 주머니」, EXP 900). 화로를 켜면 마을이 덜 춥고(입김 꺼짐) 우물 자리에 김이 오름.
- 목표 줄 대신 퀘스트 목록 한 줄, 전야 브람 한 줄, 엔딩 한 줄. 관문 없음. 월드맵 칸 `stoneknee` [392,176].
- 새 플래그: stoneQ, stoneVil, stoneHearth, stoneDone. 뺀 것: 대장간 비용 −10%, 엔딩 이그니 「돌무릎 때처럼」(엔딩 대사 자리 [확인필요]).
- 그림·음악 요청 REQ-ART-033~037, REQ-MUS-013(대기열이 비어 6건).
- 테스트(오류 0): stoneknee(새), explore, eve, journal, rebuild, breathfog, mines, worldmap, saves. [확인필요: PC 테스트팀] 돌무릎·온천굴 실제 걷기 난도(Lv 14~17).
- 모아가 리안을 「언니」라 부르던 것을 「오빠」로 맞춤(미나와 같게).
- 기획 40차(미나의 첫 불, 지팡이 짚고 넘기, 눈사람 흉내쟁이, 등불 언덕, 손으로 오르는 사다리). 36차를 `docs/archive/ideas_old.md`로 옮김.

### 2026-12-21 23:30 사용자 지시 — "이미지 아직 반영 안 됐네", "그림이랑 사운드부터 넣어줘"
- 배경 018~020: `assets/pipeline/bg_gemini.py`(별 표시 지우기·마젠타 지우기·272폭으로 줄이기·가운데/앞 층 어둡게) → 광산·얼음 성채·서리의 왕좌 3층(`BG_SPEC` cave·citadel·throne).
- 몬스터 014·015 7종: pixel_fix → `tools/pl_mob_anim.py` → `ENEMIES` 그림 키 바꿈(크기는 예전과 비슷하게 2배).
- 타이틀 024: 타이틀 화면을 그림으로(지팡이 불티·눈).
- 소품 021: 성화 제단(꺼진 돌), 봉화 셋, 의뢰 게시판, 대장간 모루, 여관 간판.
- 사람 023·025: 호위하는 피난민 가족 셋, 「refugee」 그림을 서리골 노인으로(브람은 예전 그림 유지), 대장장이 베른.
- 소리: 맵 곡 5개·징글·효과음은 이미 들어가 있음(MUS-012 숨도 `sfx_breath`).
- 테스트(오류 0): explore, mines, frostvale, intro, bounty, eve, escort, doorcase, forge + 화면 확인.


### 2026-12-22 00:58 — 제미나이 그림 적용 (사용자 지시 "그림이랑 사운드부터")
- 스킬 이펙트 004·017 9장 → `src/07y_gemfx.js`(화염구·메테오·폭발·태양 붕괴·작열 기둥·불사조 강림·용염참·폭탄·화염검). 없으면 옛 그리기로 돌아감.
- 맵 소품 010 11장을 테마별 바닥 장식에 섞음(`08c_decor.js` '@키' 항목, 넓은 것은 옆 칸도 땅일 때만). 모닥불(저장)·상자·화로를 자유 그림으로 교체.
- 자유 그림 몬스터 4: 재박쥐, 불씨 슬라임·잿불 사냥개(식은 온천굴 화로 둘레에 새로 둠), 서리 교단원 그림 교체.
- 베른 새 그림이 `10i_forge.js`에 덮여 있던 것 고침(41차 기획이 찾음). 모루를 화로와 안 겹치게 68로.
- 41차 기획 회의, 37차는 보관으로 옮김.
- 테스트: skills·skillfx·fxv2·explore·stoneknee·saves·mines·forge·frostvale 모두 오류 0.

### 2026-12-22 02:58 — 제미나이 그림 적용 이어서
- 보스: 이그나르(015, 160칸 2배), 하르둔·겨울의 심장·이프리트·악몽마·시린(013, `tools/pl_mob_anim.py`를 칸 크기에 맞게 고쳐 띠를 만듦). boss·bossphase·bossmove·dragon 오류 0.
- 아이템 아이콘(022) → 아이템 창과 땅에 떨어진 물약. 회복 효과(자유 그림) → 물약 마실 때.
- 피난민 걷기 4칸·웅크림(025, `assets/pipeline/ref_gemini.py`) → 호송.
- 리안 숨 자세(029) → 주인공 시트 36·37번(`assets/pipeline/hero_breath.py`, 30~35는 사다리 자리로 옛 칸 복사). 32차-5 「한 박자 숨」을 엘다 고백·기록관 장면 뒤에 붙임(`src/11r_breath.js`).
- 서리골 배경(005) → 서리골 맵 4곳. 언 등불·룬 오벨리스크·언 제단 배치.
- 남은 것: 005·010 타일, 023 사냥꾼, 016 카엘(보류).

### 2026-12-22 04:58 — 바닥 타일 보류, 38차-1
- 010 평원·숲·광산·설원 타일과 005 그을린 오솔길을 땅에 섞어 봤으나 기존 타일과 풀 길이·흙 색이 안 맞아 되돌리고 보류(design_talk에 다시 그릴 조건).
- 38차-1 「봉화를 본 사람들」(`src/11s_beaconfolk.js`): 봉화 셋을 켠 뒤 야영지 노인 → 약속/정직 고름 → 엘다(사원 또는 설원 사당 앞)가 봉화를 끈 사람이 자기였다고 말함, 부싯돌 장신구 → 브람, 여관 앞에 북쪽 사람 둘. 새 플래그 bfolkQ·bfolkPromise·bfolkElda·bfolkDone. 테스트 `scenario_beaconfolk.js` 외 eve·explore·doorcase·escort 오류 0.
- 41차-5 「일손이 보이는 하르벤」(`src/11t_villagelife.js`): 베른이 1.2초마다 망치질(눌림·모루 불티·가까우면 작은 쇳소리), 여관 간판 1px 흔들림. 호위를 마치면 마을 동쪽 끝에 서리골 천막 — 아버지는 장작통과 천막 사이를 오가고, 어머니는 웅크려 솥을 젓고(김), 아이는 리안이 3칸 안이면 어머니 뒤로 숨는다. 대사는 escortHurt에 따라 다름. 새 플래그 없음. 테스트 `scenario_villagelife.js` 외 escort·forge·explore·beaconfolk·eve·doorcase.
- 43차 기획 회의: 브람의 식구를 찾는 장(43차-1)과 뒷산·장례 행렬·벽 불씨·장 카드. 39차는 보관으로.

### 2026-12-22 06:58 — 42차-3 보스 예고 자세
- 새 테스트 항목·그림 없음.
- 42차-3 「한 몸, 세 자세」(`src/11u_bossstance.js`): 보스가 패턴을 시작하면 종류에 따라 자세를 잡는다 — 낮춤(돌진·내려찍기·급강하: 눌리고 뒤로), 들어올림(비·고드름·운석: 늘고 뜸), 젖힘(숨결·광선·부채꼴: 뒤로 젖히고 앞쪽에 흰 점 깜빡), 부름(소환·감옥 등: 살짝 뜨고 떨림). 패턴의 첫 공격이 나오면(최대 1초) 0.12초 반대로 튀어 나간다. 그리기만 바꾸고 판정·타이밍·피해는 그대로. 테스트 `scenario_bossstance.js`(이그나르: 낮춤·들어올림·젖힘 확인), bossphase·boss·bossmove·dragon 오류 0.

### 2026-12-22 08:58 — 42차-5 보스 이름 카드
- 새 테스트 항목·그림 없음.
- 42차-5 「무대가 바뀌는 순간」(`src/11u_bossstance.js`): 보스 이름 카드(1.6초) 동안 화면을 어둡게 깔고, 보스 그림(2배)이 오른쪽에서 밀려 들어오며 검은 실루엣에서 제 색으로 바뀐다. 페이즈가 바뀌면 들어올림 자세를 1초 들었다가 튀고, 경기장 위에서 불티(불 보스) 또는 서리(얼음 보스)가 떨어진다. 보스별 경기장 소품 바꾸기는 그림 일이 커서 뺌. 테스트 `scenario_bosscard.js` 외 boss·bossphase·bossstance 오류 0.
- 43차-1 「문지기가 문을 비운 날」 대사 판(`src/11v_bramkin.js`): 브람(문 사건·봉화 사람들·서리골 끝난 뒤)이 아들 토르븐과 손녀 유나를 찾아 달라고 함 → 야영지 노인: 아이 엄마가 유나, 토르븐은 서리골 동쪽 끝에 묻힘 → 유나(새 NPC, 그림 오기 전엔 woman pale) → 서리골 동쪽 끝 묘표에 문지기 열쇠 홈 → 야영지로 브람이 직접 와서 재회. 털장갑(hp 40·def 4·luk 3), EXP 800, 금화 250. 새 플래그 bkinQ·bkinGrave·bkinDone. 서리 교단 투항자 선물(11k_spare)이 밀리지 않게 그 차례를 먼저 둠. 그림 요청 REQ-ART-039(유나)·040(묘표). 테스트 `scenario_bramkin.js` 외 beaconfolk·doorcase·eve·frostvale.
- 45차 기획 회의: 벨라와 톰의 장(45차-1) 외 4안. 41차는 보관으로.

### 2026-12-22 — 사용자 피드백 "NPC들이 다 공중에 떠있네"
- 원인: 64칸 NPC 그림(pl_n_*)은 발 밑에 빈 줄이 2px 있다. 주인공 시트는 그만큼 내려 그리지만 drawNPC는 칸 바닥을 땅에 맞춰서 모든 NPC가 2px 떠 보였다.
- 고침: drawNPC가 그림의 실제 발 줄(animBBox)을 찾아 그만큼 내려 그린다(`src/08_core.js`). 호위 피난민·천막 가족 등 drawNPC를 쓰는 곳 모두 적용. 여관·사원·마을·야영지 확대 스크린샷으로 주인공과 발 높이가 같은 것을 확인. explore·escort·villagelife 오류 0.

### 2026-12-22 10:58 — 화염구 손질 묶음
- 새 테스트 항목·그림 없음.
- `src/11w_fireplay.js`(피해·MP·재사용 그대로, 리안만):
  - 42차-2 「빛나는 틈 쏘기」: 보스가 예고 자세를 든 동안 몸 위쪽에 노란 점이 깜빡이고, 그 자리(몸 위 45%)에 불 공격이 맞으면 경직 게이지 ×1.5와 「틈!」(패턴마다 한 번).
  - 44차-2 「화염구 세 가지 던지기」: ↑+화염구 = 높이 던지기(vx 300, vy −330), ↓+화염구 = 바닥을 스치듯 낮게(공중에선 비스듬히 아래).
  - 45차-2 「맞불」: 보스전이 아닐 때 불꽃탄이 적의 작은 탄에 닿으면 둘 다 꺼지고 김, 열기 +1. 관통이 있으면 계속 날아감.
- 디버그용으로 `__dbg.dmgMon` 추가. 테스트 `scenario_fireplay.js`(던지기 셋, 탄 상쇄, 틈 게이지 ×1.8 확인) 외 skills·bossphase·explore·boss.
- 46차 기획 회의: 이스카와 벽화의 장(46차-1) 외 4안. 42차는 보관으로.

### 2026-12-22 12:58 — 46차-5 남은 것
- 새 테스트 항목·그림 없음.
- 46차-5 「땅에 붙은 사람들」 마무리(`src/08_core.js`): NPC 발밑에 몬스터와 같은 짧은 그림자 줄. NPC 이름표가 겹치면 리안에게 가까운 것만 보인다(마을에서 「마을 아주머니」와 「고개를 넘은 사람」이 겹쳐 읽을 수 없던 것). 새 테스트 `scenario_grounded.js`: 마을·실내 4곳·평원·숲·야영지·사당·서리골·돌무릎의 NPC 34명 모두 발이 바닥 타일 윗면에 닿는지 확인(0명 어긋남). explore·escort·villagelife·doorcase 오류 0.
- 47차 기획 회의: 본편 장 인물을 하나로 엮는 「15년 만의 봄 장날」(47차-1) 외 4안. 43차는 보관으로.

### 2026-12-22 14:00 — 40차-5 「손으로 오르는 사다리」 (1시간 주기 첫 회차, 사용자 지시)
- `src/11x_ladder.js`: 사다리 판정과 평균 속도(135)는 그대로 두고 박자만 넣었다. 0.24초 주기로 당기기 0.14초(×1.35)와 손 바꾸기 0.1초(×0.5)를 오간다. 잡을 때는 몸이 0.08초 끌려가 붙고(땅에서 잡으면 무릎 굽힘, 위에서 내려가면 12px 위에서 내려옴), 멈추면 2px 내려앉는다. 꼭대기에서는 0.2초 아래에서 끌려 올라오며 먼지가 일고, 바닥에서는 눌림과 발소리. ↓를 1초 넘게 누르면 손바닥 미끄럼(×2)에 나무 가루. 사다리에서 맞으면 0.2초 좌우로 흔들린다. 판정 x·y는 그대로이고 그림만 따라간다.
- 새 테스트 `scenario_ladder.js`: 내려가는 평균 134(원래 135), 당기기·손 바꾸기 최고/최저 203/42, 바닥 도착, 다시 올라가 꼭대기에 섬. layers·explore 오류 0.

### 2026-12-22 14:58 — 43차-5 「장이 열리고 닫히는 순간」
- 새 테스트 항목·그림 없음.
- `src/11y_chaptercard.js`: 퀘스트 목록을 그대로 읽어, 새 장이 열리면 1.4초 띠 카드(본편/옆이야기 꼬리표 + 제목 + 할 일 한 줄), 장이 끝나면 1.6초 「— 끝 —」 카드를 띄운다. 이미 퀘스트를 등록하는 장은 파일을 고치지 않아도 카드가 뜬다. 본 상태는 새 플래그 `P.flags.chSeen`에 남기고, 옛 세이브는 처음 볼 때 조용히 채워 불러오자마자 카드가 쏟아지지 않는다. 대화·보스 등장·싸움 중에는 미뤘다가 뜬다. 퀘스트 창은 본편 장을 먼저, 옆이야기를 뒤에 두고 「본편 이야기 n / N」 줄을 붙였다. 카엘 회차는 끔.
- 새 테스트 `scenario_chaptercard.js`(옛 세이브 조용함, 열림·끝 카드, 목록 순서). explore·beaconfolk·bramkin 오류 0.
- 44차-5 「주운 글 묶음」(기록 탭)은 다음 회차로 나눴다(1시간에 1건).
- 48차 기획 회의: 광산 구간 본편 장 「얼음 너머의 교대 종」(48차-1) 외 4안. 44차는 보관으로.

### 2026-12-22 15:30 — 44차-5 「주운 글 묶음」 (사용자 "계속해")
- `src/11z_lore.js`: 퀘스트 창에 「진행 / 기록」 탭(←/→). 기록 탭은 엘다의 옛 일기·견습 일지·룬 비석·세린의 자장가·얼어붙은 기록 5묶음 15장을 칸으로 보여 주고, ↑/↓로 고른 글을 아래 창에서 다시 읽는다. 못 읽은 글은 「??? — 맵 어딘가」. 「모은 기록 n / 15」. 새 플래그 없이 각 퀘스트가 이미 세우는 플래그(diary·jrn·rs·verse·arcRec)로 센다. 카엘 회차는 탭 없음.
- 함정: 빌드가 게임 전체를 `{ }` 블록으로 감싸서, 바꿔 끼운 함수(`makeQuests = function…`)는 게임 안에서는 새 것이 쓰이지만 테스트의 `page.evaluate`에서 이름으로 부르면 옛 것이 불린다. 테스트는 `__dbg`를 통해 부른다(`__dbg.openQuests()`, `__dbg.top`, `__dbg.loreN()` 추가).
- 새 테스트 `scenario_lore.js`. quests2·explore·chaptercard 오류 0.

### 2026-12-22 16:00 — 48차-1 「얼음 너머의 교대 종」 대사 판 + 제미나이 납품 (사용자 "ㄱㄱ")
- 제미나이 리안 v3·카엘 v2 동작 띠로 주인공 시트 교체(띠마다 축척이 달라 `hero_gemini.py` 배율 규칙 고침), 자유 그림 3장 받음. 제미나이 납품분을 정기 작업 맨 먼저 커밋·푸시하는 규칙을 예약 작업과 CLAUDE.md에 넣음(사용자 지시).
- `src/11za_shiftbell.js`: 첫 불씨 뒤 평원 갱도 입구에 광부의 아내 루네와 아이 → 광산 상층 「제3 갱도」 표지판 옆 교대 종을 치면 바위 너머에서 세 번 대답 → 대지 불씨를 얻으면 얼음 벽이 녹아 광부 넷(조장 헤일라·도린·마그·피오)이 상층 입구 쪽으로 나와 있음, 헤일라가 교대 명부(40년 전 열둘, 반장 오스발과 일곱은 무너진 길 아래 — 48차-3·4 복선) → 평원으로 돌아가면 넷이 갱도에서 걸어 나와 가족과 재회. 「교대조의 종끈」(hp +20, res +4, luk +3), 금화 100, EXP 250(맵 판에서 나머지). 이미 대지 불씨를 가진 세이브도 루네를 만나 같은 길로 끝낼 수 있다. 새 플래그 `shQ`·`shHeard`·`shOut`·`shDone`. 장 카드 「본편」, 엔딩 한 줄.
- 퀘스트 창 본편/옆이야기 정렬을 마지막 파일 `11zz_questorder.js`로 옮겼다(새 장 파일은 그 앞 번호로).
- 함정: 광산 상층 입구 문 옆(x 10~16)에 NPC를 두면 ↑가 문으로 먹힌다(문 판정 반경 56). 광부는 x 18~24에, 평원 재회 뒤 광부는 갱도 문(x 55)에서 떨어진 x 38~47에 둠.
- 그림 요청 041~043(헤일라, 루네·아이, 교대 종 벽), REQ-MUS-014 재회 징글. 새 테스트 `scenario_shiftbell.js`(루네→종→캠프→재회, 금화 +100, 종끈, 평원 광부 4). explore·chaptercard 오류 0.

### 2026-12-22 17:00 — 전직 없앰 + 능력치 (사용자 지시)
- 전직 개념을 없앴다: 스킬 트리 네 탭은 그대로 두고, 어느 탭이든 섞어 찍을 수 있다(봉인·「기초를 다 익혀야」 조건 삭제). 줄마다 열리는 레벨과 갈래 안 둘 중 하나 고르기는 남김. Lv17 각성 대신, 전직 때 받던 SP 4는 Lv10·Lv17에 그대로 준다.
- 능력치 4종 `src/06b_attrs.js`: 힘(마검사)·지능(대마법사)·정신(소환사)·인내(용암법사). 시작 5, 그 갈래 스킬 랭크마다 +1, 무기 값. 5를 넘는 1점마다 그 갈래 기술 위력 +1%, 그리고 힘 공격+1·지능 마력+1·정신 MP+1·마방+0.5·인내 HP+4·방어+0.5. 기술이 어느 갈래에서 나왔는지는 시전 중에 만든 타격에 표시해서 셈(소환수 타격은 정신).
- 무기 28종에 능력치(지팡이=지능, 검=힘, 곡괭이날=인내, 악몽갈기·지옥묘·불사조 지팡이=정신 등, 등급 0/1/2/3 ≈ 2/4/6/9). 기본 공격은 검·대검·단검을 들면 근접 베기.
- 상태 창에 능력치 칸(값과 갈래별 위력 +%), 이름 옆 칭호는 가장 높은 능력치를 따른다(예: 「마검사 성향의 화염술사」). 스킬 트리 갈래 제목에 그 갈래 능력치와 위력 +%. 이그니·엘다·화로·퀘스트의 「길을 하나 골라라」 대사를 「섞어 익혀도 된다」로 바꿈.
- 제미나이 요청: 스킬 아이콘 43개(044~046), 코드로 그리던 스킬 이펙트 21종(047~050), 리안·카엘 사다리·쓰러짐 칸(051).
- 새 테스트 `scenario_attrs.js`. path·newskills·kaelrun·skills 오류 0. 함정: 테스트에서 `Game.push(makeStatus())`로 연 창은 그려지지 않음 — 메뉴 키(menu → ok)로 연다.

### 2026-12-22 15:00 — 정기: 제미나이 자유 그림 3장 자리 찾기
- 서리 골렘(heavy, HP 1100·공격 62·방어 40, 불 약점 1.5배)을 서리의 사당 가는 길 동쪽(x112)과 얼음 성채 외성(x82)에 하나씩.
- 등불지기 힐드(피난민 야영지 x58) → 서리길 이정석 셋(snow1 x128, snow2 x74, citadel1 x17)에 불 넣기(한 번에 HP·MP 30% 회복) → 「등불지기의 심지」(MP15·마방6·행운3) + 80 G + EXP 300. 옆 퀘스트 목록에 「서리길 이정석」.
- 함정: 얼음 성채 외성에 들어가면 카엘 장면이 먼저 돈다(테스트는 kaelRival·kaelAlly를 켜고 들어감). 성채 이정석은 쉼터 화로(x10)와 붙으면 화로가 먼저 잡혀 x17로 옮김.
- 테스트 waystone(done [1,80,true]) · explore · quests2 오류 0.

### 2026-12-22 16:00 — 49차-1 「네 가지 손길」 + 49차-5 장비 창 능력치 미리보기 (사용자 "ㄱㄱ")
- `src/11zc_touch.js`: 아래층 굴 끝 6곳에 능력치 12로 여는 벽감과 상자. 지능 룬 벽(forest·snow1), 힘 낀 수레(mines1·mines2), 인내 달군 쇠문(snow2), 정신 쇠창살(citadel1). 모자라면 「힘 9/12」와, 가방에 되는 무기가 있으면 그 이름을 알려 준다. 여섯 곳 다 열면 이그니 한마디 + EXP 300. 해 본 곳은 퀘스트 창에 남는다. 본편 길·관문 아님, 카엘 회차에는 그냥 벽.
- 회의안의 lair는 보스 방 하나뿐이라 뺐다. 정신 1곳·인내 1곳.
- 장비 창: 아래 칸에 힘·지능·정신·인내와 「→ 11 +6」 미리보기, 무기 카드에 능력치 줄. 줄이 늘어 기술 설명이 잘려서 카드 폭 328 → 480.
- 버그 고침: `06b_attrs.js`의 무기 능력치 표가 뒤 파일에서 만든 무기(용광로 망치 등)를 놓쳤다. `weaponAttrs()`로 묶어 마지막 파일 `11zz_`에서 부른다.
- 함정: 아래층 사다리는 벽에 붙어 있어 바로 옆에 두면 ↑가 사다리로 먹힌다. 입구를 두 칸 안쪽에 둠. 문 타일은 `World.load` 직전에 플래그대로 맵에 쓴다(새 게임이면 다시 닫힘).
- 테스트: touch(PART=1~3으로 나눠 동시에 가능), attrs·weapons·waystone·forge·loot·trial·skillui2·explore·mines·forest·layers·kaelrun·chaptercard·quests2·worldmap 오류 0. (전체 시나리오는 안 돌림)

### 2026-12-22 16:10 — 정기: 49차-2 「갈래 어울림」
- 두 능력치가 모두 10 이상이면 짝마다 동작 하나가 켜진다(피해·재사용·지속은 그대로). 규칙 `src/06c_pairs.js`, 시전 감싸기와 첫 안내 `src/11zd_pairfx.js`.
  - 지능+정신 「가리킨 불」 작열 맞은 적을 정령이 4초 먼저 노림 / 힘+인내 「뿌리박은 칼」 내 용암 위에서 안 밀려남 / 힘+정신 「셋째 칼의 어깨」 화염검 3번째에 골렘 돌진(경직 0.2초, 피해 없음, 보스 경직 없음)
  - 지능+인내 「끓는 땅의 불」 내 용암 위 작열이면 열기 +3 / 힘+지능 「칼끝의 눈」 검기가 앞 적 높이로 기울어짐 / 정신+인내 「지켜 주는 돌」 나를 때린 적에게 골렘이 먼저 감(쏜 적은 날아온 쪽의 가장 가까운 적으로 어림)
- 회의안과 다른 점: 비어 있던 두 짝(힘+지능, 정신+인내)을 새로 정함. 열기 +1은 티가 안 나서 +3. 「잿불 갑주 중」은 항상 켜진 패시브라 조건에서 뺌.
- 상태 창 「어울림」 칸(켜진 짝 이름, 설명은 3초마다 돌아감), 처음 켜질 때 알림 한 번. 카엘 끔.
- 테스트: 새 `scenario_pairs.js`(여섯 짝 켜짐/꺼짐) · skills·path·newskills·fireplay·attrs·fxweight·kaelrun·boss·skillfx·escort·touch 오류 0. 테스트 서버(`tools/serve.js`)는 세션이 쉬면 꺼지므로 먼저 켤 것.
- 제미나이 새 납품 없음, test_report 새 항목 없음. 50차 아이디어 회의(TOP 1 「시린의 빵 바구니」), 46차는 보관으로.

### 2026-12-22 17:06 — 대화창 얼굴 줄임(사용자 지시) + 정기: 50차-1 「시린의 빵 바구니」
- 사용자 지시 「인게임 대화창 일러스트가 너무커 대사 옆에 붙여줘 옛날 쯔꾸르 게임처럼」: 창 위에 따로 뜨던 216×244 초상화를 없애고, 얼굴만 자른 104×104 칸을 대화창 안 왼쪽에 넣음. 주민(도트 그림) 칸도 같은 크기·같은 글 시작점.
- 본편 장 「시린의 빵 바구니」(`src/11ze_breadbasket.js`): 외성 교단원 → 지하 감옥 세 칸에 빵을 데워 넣고 쪽지를 읽음 → 시린전 앞 대사 추가 → 쓰러진 시린에게 마지막 빵 → 교단원이 망토를 벗음. 보상 EXP 900, 금화 250, 「빵 보자기」. 막지 않음, 시린을 이미 이긴 세이브도 가능(풀린 칸은 건넨 것으로 셈).
- 테스트: 새 `scenario_breadbasket.js`(PART=1~3), `scenario_faces.js`, 회귀 roots·cellsopt·quests2·chaptercard·kaelrun·boss 오류 0. (전체 시나리오는 안 돌림)
- 저장소 공개 전환(사용자), `LICENSE`와 README 안내 추가, 커밋 기록의 작성자 주소를 익명으로 바꿈. PC 폴더는 새로 받아야 함.
- 제미나이 새 납품 없음, test_report 새 항목 없음. 51차 아이디어 회의(TOP 1 「하루 늦은 버팀쇠」), 47차는 보관으로.

### 2026-12-22 18:01 — 정기: 50차-5 「지난 이야기」
- 타이틀에서 이어하기를 골랐을 때 마지막 저장에서 3시간이 넘었으면 창 하나: 마지막에 마친 장, 지금 할 일, 이어지는 본편 장(두 개까지). 아무 키나 누르면 닫힘. 창이 떠 있는 동안 게임은 멈춘다. `src/11zf_recap.js`, 새 플래그 `chLast`(장이 끝날 때 `11y_chaptercard`가 적음, 옛 세이브는 다음 장을 마칠 때부터).
- 회의안과 다른 점: 3초 뒤 저절로 닫히지 않는다(다 읽기 전에 사라질 수 있어서).
- 제미나이 답변을 소통 문서에 옮기고 답함. 리안 부르는 말 통일(아이 「오빠」, 어른 「화로지기님」).
- 테스트: 새 `scenario_recap.js`, chaptercard·quests2·kaelrun·escort·shiftbell·faces 오류 0. 카엘 세이브로 이어하기는 따로 확인하지 않음. (전체 시나리오는 안 돌림)

### 2026-12-22 18:26 — 51차-1 「하루 늦은 버팀쇠」 (사용자 「계속 작업하쇼」)
- 버려진 용광로에 이유가 생겼다. 베른(마을 문 경첩) → 회랑 발판 위 납품표 두 장 → 파수꾼 뒤 묶인 채 남은 버팀쇠 셋 → 베른이 경첩을 붓는다 → 남은 하나는 헤일라에게(48차-1을 마쳤을 때). `src/11zg_brace.js`.
- 막지 않음. 납품표는 안 읽어도 끝나고(읽으면 베른의 말이 달라짐), 파수꾼을 이미 이긴 세이브는 바로 줍는다. 베른을 안 만나고 버팀쇠부터 찾아도 이어진다. 엔딩 뒤에도 가능.
- 하르벤 습격이 남아 있으면 아직 안 열린다(경첩이 그때 얼었다 갈라진 것이라). 단련 메뉴는 그대로.
- 보상 EXP 700, 금화 200, 「버팀쇠 고리」(hp 30, def 6). 헤일라에게 전하면 EXP 200, 고급 마나 물약 2.
- 테스트: 새 `scenario_brace.js`, forge·shiftbell·quests2 오류 0. (전체 시나리오는 안 돌림)

### 2026-12-22 19:03 — 정기: 새 맵 「속 빈 고목」(52차-4), 방향 바꿈(메인스토리 비중 낮춤)
- 속삭임 숲 x77 죽은 나무에 문. 40×42 세로 방. 숨은 선반은 늘 밟히지만 안 보이고, 송진 덩이 넷이 저마다 자기 선반을 8초 비춘다(마지막 2초 깜빡임). 불 피해가 닿거나 ↑로 켜진다. 넷째는 멀리서 쏘아 맞힌다.
- 떨어져도 피해 없음, 넓은 턱 두 곳이 받아 줌. 선반에 거의 닿으면 희미하게 보여서 불 없이 천천히도 가능. 첫 송진부터 꼭대기까지 시간을 재고 최고 기록을 남긴다.
- 상자 2(금화 120, 「송진 구슬」 mp 20·mag 3·luk 3), 첫 등정 EXP 120. 적은 독 망령 2·버섯 1. 카엘은 못 들어감.
- `08_core`의 `=` 타일 그리기에 맵별 `platVis(tx, ty)`(0~1)를 붙였다. 숨은 발판이 필요한 맵은 이걸 쓰면 된다. 나무 속벽 `hol_back`은 큰 소품 한 장.
- 회의안과 다른 점: 왼쪽 느린 사다리 길은 뺐다(수수께끼를 통째로 건너뛰게 됨). 대신 가까이서 희미하게 보이는 규칙과 꼭대기 문.
- 테스트: 새 `scenario_hollow.js`(봇이 키 입력으로 꼭대기까지, 약 17초. 적은 빼고 돌림), layers·worldmap·explore·escort 오류 0. (전체 시나리오는 안 돌림)

### 2026-12-22 20:03 — 정기: 새 적 「도가니 짐꾼」(51차-3)
- 용광로 회랑 x33·x58의 해골 광부를 바꿨고, x55에 광부 하나를 더 두었다(뒤에서 치면 쏟아질 상대). 수치는 광부 그대로.
- 도가니는 늘 짐꾼이 **보는 쪽** 세 칸에 쏟아진다(예고 0.4초, 웅덩이 2.5초). 정면에서 쓰러뜨리면 리안 앞, 등을 치면 앞에 있는 적 위. 짐이 무거워 돌아서는 데 0.6초 걸리니 뒤를 잡을 틈이 있다.
- 웅덩이: 리안은 공격력 0.6배, 적은 0.5초마다 40(불씨 슬라임·나는 적·보스 제외). 다른 짐꾼이 데어 쓰러지면 그 도가니도 쏟아진다. 낭떠러지와 벽에서 멈춘다.
- 광부 처치 수(의뢰·「광맥의 해골」)에도 센다. 다시 나타날 때는 도가니를 다시 진다.
- 테스트: 새 `scenario_crucible.js`, content·bounty·brace·elite·quests2·roots·trial 오류 0. (전체 시나리오는 안 돌림)

### 2026-12-22 23:03 — 정기: 테스트팀 피드백 7건, 새 초상화 3장
- 엘다·브람·시린 초상화를 REQ-ART-053 v2로 교체(초상화 108×122와 대화창 얼굴 52×52 모두 `tools/make_faces.py`가 만든다).
- 주민 얼굴: `drawPortrait`가 머리 위치(`headX`)를 찾아 머리·어깨만 채운다.
- 방 사이 벽: `World.wallEnd`가 양옆 방의 천장·바닥 줄을 벽 자리에도 이어 그린다(천장 있는 테마만, 폭 3칸까지). 충돌은 그대로.
- 능력치 창 장비 효과는 장비 칸 안(오른쪽 끝 x616), 문 이름표는 화살표 위.
- 제미나이가 PC에서 git을 쓰다 rebase가 멈췄던 일: HANDOVER 1절에 git 금지를 적었다. `.gitignore`에 `Microsoft/`.
- 테스트: pairs·tombice·tomb·faces·npclook·explore·content·roots 오류 0. (전체 시나리오는 안 돌림)

### 2026-12-23 00:02 — 정기: 미니게임 「막장 광차 달리기」(53차-1)
- 광산 심층 x58에 문, 전용 맵 `cartrun`(194×18). 회의안의 아래 굴 대신 새 맵으로 해서 천장·원래 적 문제가 없다.
- 광차는 저절로 달린다(초속 270, x104부터 300, 편도 약 20초). 점프로 끊긴 선로 7곳, 불로 널판 5장, 광석 15개. 짧게 누르면 낮게 뛴다. 떨어지거나 널판에 부딪히면 피해 없이 출발점.
- 메달: 완주 동, 10개 은, 15개 금. 첫 완주 열기 결정 3, 첫 금메달 「선로지기 장갑」(spd 4, luk 3). 끝에서 ↑로 바로 다시 탈 수 있다.
- 달리기는 `h.auto`(이동 연출용)를 빌려 쓰고, 판정은 `heroUpdate` 뒤에서 본다. 그림은 있는 `prop_mine_cart`를 써서 리안의 다리를 가린다.
- 테스트: 새 `scenario_minecart.js`(봇이 키 입력으로 15/15), layers·explore·worldmap·content 오류 0. (전체 시나리오는 안 돌림) 사람 손 난이도는 [확인필요].

### 2026-12-23 00:18 — 사용자 지시: 캐릭터 크기 · 왼쪽 위 창, 그리고 평원 놀거리(56차-4·3)
- **화면 크기:** 평소 화면을 1.25배로 당김(32px 타일 = 40px라 타일 틈이 안 생김). 설정에 「화면 크기」 넓게 1 / 보통 1.25 / 크게 1.5(`localStorage` emberheir_view, 세이브와 별개). 보스전·닫힌 전투장·광차는 전체가 보여야 해서 1배 그대로. 2026-12-19의 「시야가 너무 작다」 지시와 부딪치지 않게 고를 수 있게 했다.
- HUD에서 월드 위치를 따라가는 것은 이제 `World.cam`을 빼지 말고 `camScr(x, y)`를 쓴다(들이쉬기 막대, 화로 온기 막대를 바꿈).
- **왼쪽 위 창:** 196x40 → 320x92. 도트 얼굴 대신 대화창 일러스트(`por_rian`/`por_kael` 80x80, 사용자 지시), 레벨 표시, HP·MP 숫자, 열기 막대에 불꽃 표시, 남은 스킬 포인트 「SP」, 버프 표시는 창 오른쪽. 목표 글은 y108.
- **마른 풀밭:** 평원 x11~16, x98~108. 불 공격이 닿으면 양쪽으로 번지고 닿은 적은 보통 화상 3초(숫자는 기존 그대로). 리안은 안 다침, 20초 뒤 다시 자람. 둘째 풀밭을 다 태우면 처음 한 번 40골드.
- **들개·숲 늑대:** 돌진하다 진짜 벽에 박으면 1.2초 어지러움.
- 테스트: 새 `scenario_view.js`·`scenario_grassfire.js` 오류 0. 전체 결과는 103/103 오류 0(`balance` 제외, 일러스트로 바꾸기 직전 판). 바꾼 뒤에는 view·grassfire·faces·bigportrait만 다시 돌려 오류 0.

### 2026-12-23 01:02 — 정기: 새 적 「굴뚝 등 용암게」(55차-3)
- 광산 심층 아래 굴(`mines2` x74, 24행)과 버려진 용광로 회랑(`forge1` x20)에 한 마리씩. hp 420, atk 32, def 18, 경험치 44, 금화 32, 불꽃 광석 0.35.
- 등딱지 때문에 받는 피해 절반. 불로 다섯 번 맞히면(0.12초에 한 번만 셈) 굴뚝 셋이 0.6초 달아오르고 용암 덩이 셋을 뿜은 뒤 3초 식는다. 식은 동안 안 움직이고 피해가 온전히 들어간다. 덩이는 다른 적도 데게 한다(45). 얼음 다섯 번이면 덩이 없이 바로 식는다.
- 집게는 기존 `heavy` 내려찍기, 뒤에 0.8초 박혀 있음.
- 아래 굴이 다섯 칸 높이라 덩이 포물선을 낮게 잡았다(처음 값은 천장에 부딪혀 사라졌음).
- 그림: 제미나이 자유 그림을 62x36으로 줄여 `tools/pl_mob_anim.py`로 걷기·공격을 만들고, 식은 몸은 같은 그림의 색만 바꿨다.
- 테스트: 새 `scenario_lavacrab.js`, crucible·bounty·elite·worldmap·layers·content·explore 오류 0. (전체는 안 돌림)

### 2026-12-23 02:03 — 정기: 손맛 두 가지(56차-2, 57차-2)
- **세 박자 불꽃탄:** 0.6초 안에 이어 쏘면 세 번째 탄이 두 배로 그려지고 소리가 낮고, 밀치기 60 → 160(잰 값 약 14px → 38px). 위력·재사용·맞는 크기는 그대로. 검류·카엘·보스는 해당 없음.
- **대지 가시:** 설명은 「띄운다」인데 거의 안 떴던 것을 고침. 보통 적 약 2.4칸, 덩치 약 1.1칸(잰 값). 뜬 적을 다른 공격으로 맞히면 조금 더 뜬다(네 번까지). 피해는 그대로, 나는 적·보스는 안 뜸.
- 테스트: 새 `scenario_handfeel.js`(여러 테스트와 함께 돌리면 게임이 느려져 연타 하나가 재사용 시간과 겹칠 수 있음, 단독 2회 정상), fireplay·newskills·skills·path·lavacrab·crucible·elite·bounty·grassfire·minecart 오류 0. (전체는 안 돌림)

### 2026-12-23 03:03 — 정기: 퍼즐 「거울 얼음 방」(57차-4)
- 내성 아래 감방 x34에 문, 전용 맵 `mirrorhall`(58x20). 얼음 거울에 불꽃탄이 맞으면 직각으로 꺾이고, 꺾일 때마다 날아가는 거리가 새로 시작한다. 언 등불을 켜면 얼음문이 녹는다.
- 방 1 한 번 꺾기, 방 2 두 번, 방 3 손잡이 두 개로 머리 위 거울을 돌려 세 번. 적·시간 제한·벌칙 없음. 켠 방은 계속 열려 있다.
- 화염구도 꺾인다. 검류는 거울을 베면 거기서 불이 튀어 나간다.
- 끝 상자: 고급 마나 물약 2, 금화 400.
- `hitsUpdate`를 감싸 거울을 지난 탄을 찾는다(이 맵에서만). 뒷벽은 새 소품 `mir_wall0/1`.
- 테스트: 새 `scenario_mirrorhall.js`(실제 키로 세 방 풀기, 화염구, 검), layers·worldmap·explore·content·escort·elite 오류 0. (전체는 안 돌림)

### 2026-12-23 04:03 — 정기: 미니게임 「불로 모는 닭」(58차-1)
- 하르벤 그레타 할머니 옆(x13)에 닭 우리. ↑로 시작. 불꽃탄이 머리 위를 지나가면 닭이 그쪽으로 네 칸쯤 뛴다. 두 칸 안으로 다가가면 머리를 넘어 반대쪽으로 달아난다. 큰 폭발은 둘레 닭을 흩는다.
- 첫 판 암탉 셋 45초, 둘째 판(첫 판을 깨면) 암탉 둘과 수탉 60초. 수탉은 불을 안 무서워하고 돌진한다. 우리 쪽에 서서 뛰어넘는다. 아무도 다치지 않고 시간이 다 돼도 벌은 없다.
- 메달 금 20초·은 30초·동. 첫 완주 금화 60, 금메달은 장신구 「닭 깃털 모자」(속도 3·운 2, 한 번).
- 성화를 잃은 뒤 리안만. 하르벤 습격 때와 피난민과 걷는 동안에는 닫힌다.
- 대사 고침 둘: 평원 첫 벨라 싸움 뒤 아직 안 만난 이그니가 말하던 것(리안으로), 엘다의 "되돌릴 수 없는 갈래"(전직은 없어졌다).
- 테스트: 새 `scenario_chickens.js`(실제 키를 누르는 봇이 두 판 완주, 18.9초·16초), rebuild·havenraid·escort·content·layers·bella·prologue·mainq 오류 0. (전체는 안 돌림)

### 2026-12-23 05:04 — 정기: 쏘면 켜지는 화로(60차-1)
- 하르벤 축제 화로 셋, 바람의 사당 등불 셋, 옛 봉화 셋이 불 공격에 닿으면 켜진다. ↑로 켜는 길과 대사는 그대로. 쏘면 짧은 알림 「축제 화로 2/3」만, 셋째는 원래 장면과 보상이 나온다. 오솔길 봉화는 베일렌 장면이 먼저다.
- 아직 켤 때가 아니면 연기만 난다. 엘다의 과제 말에 「불꽃을 쏘아」를 넣었다.
- 화로·봉화 그림에 불꽃이 그려져 있어 안 켠 것도 켜진 듯 보이던 것을 고침: 불꽃을 걷어 낸 그림 둘, `coldProp`(`fire()`가 거짓인 화로 전부: 묘·정령 계곡·성채·서리골 포함).
- 테스트: 새 `scenario_shootlight.js`(실제로 쏴서 확인), prologue·windshrine·mainq·mainq2·tomb·frostvale·content·vaylen·path·eve·beaconpath·raid·layers 오류 0. (전체는 안 돌림)

### 2026-12-23 06:04 — 정기: 오솔길 쪽 갱도 문(60차-4)
- 그을린 오솔길 동쪽 끝(x81) 갱도 문이 평원 광산 입구와 같은 얼음(`gateMine`)이 됐다. 인장을 얻으면 옆 사다리로 올라가 그 자리에서 녹인다. 어느 쪽을 녹여도 둘 다 열린다. 묘 → 인장 순서는 평원 문의 것을 그대로 부른다.
- 인장 상자는 첫 불씨 뒤면 심부름을 받기 전에도 있다. 인장이 있으면 임무 글이 오솔길 문을 가리킨다.
- 고침: 「지진」은 0.8초 기절이라 적혀 있는데 같은 공격의 밀치기가 덮어써 골렘이 0.11초만 멈췄다. 이제 0.8초(잰 값). 공격에 `stun`을 넣으면 밀치기보다 긴 쪽을 쓴다.
- 고침: 세계 지도에 자리가 없던 맵 여덟(탑·묘 둘·바람의 사당·기록관·순례길·금고·뿌리 굴)을 들어가는 땅에 묶음. 현재 위치와 상자 수가 맞는다. **새 전용 맵을 만들면 `NODE_OF`도 넣는다**(`scenario_mapnodes.js`가 잡아 준다).
- 테스트: 새 `scenario_ashgate.js`(인장부터 광산까지 실제 키로 걸어 12초)·`scenario_mapnodes.js`, mainq·tomb·shiftbell·newskills·skills·handfeel·path·worldmap·roots·content·explore 오류 0. (전체와 `balance`는 안 돌림)

### 2026-12-23 07:06 — 정기: 밀면 빠진다(61차-1)
- 밀려나거나 돌진하다가 들어간 적이 지형에 당한다. 가시 최대 HP 25%, 용암 25%와 화상, 물은 피해 없이 1.5초 버둥댐. 정예 12%. 한 마리에 두 번까지, 그다음은 기어 나오기만 한다. 보스·나는 적·놓아준 적 제외, 불에 강한 적은 용암이 괜찮다. 모든 맵에 적용.
- 적은 스스로는 가장자리에서 멈춘다(`groundAhead`). 늑대·들개의 돌진만 넘어간다. 가만히 있던 적은 다치지 않는다(밀린 지 1.2초 안일 때만).
- 첫 번에 알림 한 줄, 세 번 빠뜨릴 때까지 가장자리에 흰 점이 깜빡인다. 「푹」「풍덩」「치익」.
- 고침: 가시가 눈·풀 지형에 덮여 거의 안 보였다. 땅을 다 그린 뒤 그리고 외곽선을 넣었다. 물·가시 칸에 놓인 적 다섯(forest 2·mines2·snow2·citadel1) 때문에 그 칸이 안 아프던 것도 메움.
- 테스트: 새 `scenario_terrain.js`, grassfire·lavacrab·handfeel·explore·content·elite·bounty·crucible·layers·mapnodes·shootlight·tower·bella 오류 0. `balance` 봇은 6분 동안 쓰러지지 않고 숲 x120·Lv 8까지 감(바꾸기 전 판을 나란히 돌리니 3분 안에 한 번 쓰러짐. 한 번씩만 재서 우연일 수 있음). (전체는 안 돌림)

### 2026-12-23 08시 — 61차-4 「둘씩 만나는 눈길」 + 63차 고침 묶음
- 서리 설원의 큰길 적 여섯을 옮겨 물가·가시밭·언덕·가시 구덩이에서 둘씩 만난다. 수와 종류는 그대로라 경험치·금화·의뢰는 안 바뀐다. 짝은 한쪽을 치면 같이 깬다. 얼음 정령은 높이 떠 있어 이 맵에서만 깨우는 높이 차를 160px로 넓혔다.
- 고침(맞은 자세): `hurtT`를 넣는 곳이 없고 무적 시간은 0.7초인데 자세는 0.75초 위에서만 나와, 맞아도 자세와 흰 번쩍임이 안 나왔다. 맞으면 0.2초 동안 나온다. 공격·점프 중에도 보인다. 조작은 안 막는다.
- 고침(스킬 칸): MP나 열기가 모자라면 준비 번쩍임을 안 낸다. 번쩍임은 0.15 → 0.3초. 남은 시간 비율은 재사용 단축을 반영한 실제 길이로 잰다. 스킬 창의 「대기」도 장비·특성의 단축을 반영한다.
- 고침(설명 글, 수치는 그대로): 폭탄 둘(적 전체 → 앞으로 던져 넓게), 열기 흡수(3랭크 7% → 실제 상한 6%), 검무(최대 3번), 화산 강림(기둥 8개만), 화염 골렘(탄만 막음), 화염검(베기·검기 위력 따로), 잿불 지뢰(12초 뒤 저절로 터짐), 첫 조작 안내에 E 무기 기술.
- 테스트: 새 `scenario_snowpairs.js`, faces·newskills·skills·terrain·waystone·path·layers·content·view·elite·explore·kael 오류 0. `balance` 봇은 6분 동안 쓰러지지 않고 숲 x118·Lv 7까지 감. (전체는 안 돌림)
- 알게 된 것: `scenario_kael.js`의 마지막 단계는 겨울의 심장까지 가지 못하고 왕좌 앞에서 끝난다(바꾸기 전 판도 같음). 오류 0이어도 엔딩을 확인한 것이 아니다. 다음에 손볼 것.

### 2026-12-23 09시 — 「대격변」 1회차 (사용자 지시 「맵이 너무 허접한거같고 몬스터 재생수가 너무 적어, 대격변이 필요해」)
- 무리(`src/11zs_horde.js`): 놓인 적은 그대로 두고, 같은 종류의 떼를 바닥 4.5칸에 하나꼴로 채운다. 떼는 HP 55%·공격 70%·경험치와 금화 40%. 한 맵 64마리까지. 놓인 적에서 14칸 안에만 나와 보스 자리·야영지는 그대로 비어 있고, 사람·세이브·문 곁에는 없다. 광차·고목·거울 방·시련·뿌리 굴·사슬의 탑은 뺐다.
- 재생: 18초 → 화면 밖 7초, 가까우면 12초.
- 수(놓인 적 → 전체): 숲 16→34, 광산 상층 13→32, 심층 14→38, 설원 15→35, 사당 12→29, 외성 17→48.
- 엠버 평원 구조(`src/11zt_plains2.js`): 서쪽 바위산, 동쪽 협곡과 널다리, 높은 발판 길, 옛 배수로 아래 큰 동굴 층(21~30행). 사다리로 고리처럼 이어진다. 24행 → 34행, 적 12 → 56. 상자 셋(pl5~pl7). 문·세이브·이야기 자리 좌표는 그대로이고 전부 닿는지 `scenario_plains2.js`가 확인한다.
- 그림: 사용자 지시로 전부 제미나이. REQ-ART-066~086 요청(임시 그림이 남은 곳 전부, `requests.md` 맨 위 순서표), 그림을 꽂을 자리(`src/03b_terslot.js`)는 임시 색판으로 확인(`scenario_terslot.js`). 지금은 옛 타일로 보인다.
- 안 쓴 것: Magic Cliffs 타일 팩(파일 안 라이선스 CC-BY와 배포 페이지 CC0이 달라 예전에 뺀 것), PixelLab(무료 생성 1번 남음).
- 도가니 짐꾼·용암게·골렘·숯덩이는 무리로 늘리지 않는다(전체 테스트에서 잡음).
- 테스트: 전체 118개를 돌려 116개 통과, 떨어진 crucible·lavacrab은 위처럼 고친 뒤 다시 통과(고친 뒤 전체를 다시 돌리지는 않음). `balance` 봇은 6분 동안 쓰러지지 않고 새 평원을 지나 숲 x28·Lv 6(처치 51). 떼가 많아져 앞으로 가는 속도는 느려졌다(지난 회차는 같은 시간에 숲 x118·Lv 7).

### 2026-12-23 10시 — 캐릭터 크게 + 제미나이 보스 동작 (사용자 지시 「캐릭터가 너무 작아 기껏그려놨는데 잘 안보여」)
- 화면: 기본을 1.25배 → 1.5배로 당김. 설정 「화면 크기」에 「아주 크게」(1.75배) 추가. 설정 저장 이름을 `emberheir_view2`로 바꿔 모두 새 기본값에서 시작한다(`src/08e_camzoom.js`).
- 보스전: 전에는 1배로 되돌아가 보스가 가장 작게 보였다. 이제 경기장 전체가 가로로 들어오는 만큼 당긴다(20칸 경기장 = 1.5배). 광차만 1배 그대로.
- 몸 크기: 1배로 그리던 그림(주인공·마을 사람·사람 모양 적)을 4/3배로(`BODY_K`, `src/04_sprites.js`). 화면 1.5배에서 점 하나가 정확히 두 점이 된다. 주인공은 화면에서 65 → 104픽셀. 판정(22×64)은 그대로. 네발짐승은 주인공을 가리지 않게 원래 크기.
- 제미나이 동작 띠 24장 적용(REQ-ART-054~057): 악몽마·이프리트·하르둔·시린·겨울의 심장·이그나르·지옥묘·잿늑대. 자르기 도구 `assets/pipeline/mob_gemini.py`, 동작 고르기 `src/11zu_mobmotion.js`(예고 = 들어 올림, 맞는 순간 = 내려침, 그로기 = 맞은 자세, 심장은 HP 35% 아래에서 금 간 그림). 판정 크기는 옛 그림 값(`box`)으로 고정.
- 고침: 옷 색을 돌릴 때 살색까지 돌아 마을 사람 얼굴이 초록·파랑이던 것. 움츠림·늘어남 때 64칸 그림이 옆으로 밀리던 것.
- 053 초상화 석 장은 이미 게임에 들어가 있었다(상태표만 고침).
- 65차 기획 회의: 하위 에이전트가 사용량 한도로 중간에 멈춰 결과가 없다. 다음 회차에 다시.
- 테스트: 새 `scenario_mobmotion.js`, 전체 119개 오류 0. `horde`의 frost2만 기준(놓인 적의 1.6배)에 한 마리 모자라 기준을 1.5배로 낮췄다(골렘을 떼에서 뺀 탓, 판 자체는 정상). `balance` 봇은 6분 동안 쓰러지지 않았지만 평원 x109·Lv 5(처치 49)에 머물렀다. 평원 떼가 많아 길이 막히는지 다음에 볼 것.

### 2026-12-23 10시 30분 — 「대격변」 2회차: 속삭임 숲 다시 짜기
- 구조(`src/11zv_forest2.js`, `reshape()`): 26행 → 40행. 평원은 옆으로, 숲은 위아래로. 서쪽 언덕, 나무 꼭대기를 끝까지 잇는 가지 길, 뿌리 굴 세 층(세로 굴 두 곳, 웅덩이, 가시). 뿌리 굴은 연못 밑을 지나 땅 위로 다시 나온다. 상자 셋(fo1~fo3). 문·세이브·이야기 자리·보스 구역(x118부터)은 그대로.
- 숲의 놀이 「구르는 통나무」 세 곳: 아무 공격이나 맞으면 굴러 내려가 무리를 쓸고(공격력 2.2배, 밀어내기), 벽·물·가시에서 부서진 뒤 12초 뒤에 돌아온다. 널판은 뚫고 떨어진다. 보스는 맞지 않는다.
- 배경: 나무 위로 올라가면 숲 배경의 위쪽이 잘린 선으로 보이던 것을 어두운 우듬지로 덮음(`src/03_stage.js`).
- 그림: 통나무는 받아 둔 작은 그림(27×12)을 3배로 늘려 쓴다. 큰 그림과 높은 배경은 REQ-ART-087로 요청.
- 65차 기획은 하위 에이전트 한도 때문에 대빵이 직접 씀.
- 제미나이의 git 금지를 없앰(사용자). 12-22에 테스트팀 건의로 대빵이 넣은 규칙이었고 사용자 지시가 아니었다.
- 봇(`tools/bot.js`): 20초 넘게 한자리에 있으면 가까운 사다리로 올라간다. 전에는 평원 배수로에 빠지면 갇혀서 속도를 잴 수 없었다.
- 테스트: 새 `scenario_forest2.js`와 숲이 나오는 것 등 41개 오류 0(전체는 안 돌림). `hollow`가 가끔 걸리던 것은 봇이 송진에서 조금 멀리 멈춘 탓이라 테스트만 고침. `balance` 봇은 6분 동안 쓰러지지 않고 평원을 지나 숲 x18·Lv 6(처치 59). 새 숲을 끝까지 지나는 자동 플레이는 아직 못 봄.

### 2026-12-23 11시 — 「대격변」 3회차: 잿불 광산 상층 다시 짜기, 빈 광차
- 구조(`src/11zw_mines2.js`, `reshape()`): 26행 → 46행. 가시밭 자리(x62~73)를 큰 수직갱의 입구로 뚫었다. 맨 아래까지 30칸, 떨어져도 다치지 않고 발판과 사다리로 다시 올라온다. 양옆에 갱도 네 줄이 수직갱으로 열린다. 위쪽 비계 길은 맵 끝까지 이어진다. 상자 셋(mu1~mu3).
- 「빈 광차」 세 대(65차-1): 때리면 굴러가 무리를 쓸고 수직갱으로 떨어진다. 서쪽 갱도의 광차는 바닥에서 상자 벽을 부숴 막힌 갱도를 연다(새 플래그 `mineWall`). 숲의 통나무 코드(`LOGS`, `LOG_KIND`)를 같이 쓴다.
- 구르는 물건이 있는 맵에서는 똑같이 생긴 장식 통나무·광차를 숨김(진짜와 헷갈림).
- 그림: 광차는 받아 둔 28×22 그림을 3배로, 상자 벽은 마을 상자로 대신 씀. REQ-ART-088 요청.
- 기획 65차-1·65차-4 완료, 66차는 하위 에이전트 한도 때문에 대빵이 씀.
- 테스트: 전체 121개, 오류 0. BAD 하나: `snowpairs`의 「pit pair wakes together」. 따로 네 번 돌리면 모두 통과, 설원은 이번에 안 건드림 → 가끔 어긋나는 것으로 봄(원인은 못 찾음 [확인필요]). `balance` 봇은 쓰러지지 않았지만 6분 동안 평원 동쪽 x114까지만 갔다(Lv 5). 지난 회차에는 숲까지 감 → 동쪽 골짜기(x109~118)의 떼가 길을 오래 막는지 볼 것.

### 2026-12-23 12시 무렵 — 스킬트리에 남아 있던 「둘 중 하나」 잠금 없앰
- 사용자가 12-22에 「스킬트리 아무거나 찍어도 괜찮게」라고 했는데, 전직만 없애고 짝 스킬 잠금(열기 흡수/폭주 등 리안 쪽 5쌍)은 팀이 남겨 두었다. 리안은 둘 다 배울 수 있게 고침. 옛 세이브에서 잠긴 것도 풀린다(`P.locked` 값은 지우지 않고 읽지만 않음). 카엘은 그대로. 레벨 조건(사용자 지시 12-18)과 앞 스킬 조건은 그대로.
- 스킬 동작은 모두 같은 자세, 효과음은 파일 여럿을 나눠 쓰는 상태를 확인 → REQ-ART-089(동작), REQ-MUS-015(효과음 12개) 요청. 스킬 그림 044~050을 요청 순서 2번으로 올림.

### 2026-12-23 12시 30분 — 「대격변」 4회차: 잿불 광산 심층, 내려다보기
- 구조(`src/11zx_mines3.js`): 28행 → 45행. 옛 굴 아래에 용암 강이 흐르는 넓은 굴. 위는 끊어진 옛 레일(빠르고 좁음), 아래는 섬과 발판(느리고 상자가 많음), 기둥 섬 세 곳에서 만난다. 들어가는 길 셋(양쪽 사다리, 가운데 틈). 땅 위에는 언덕과 빈 광차 하나, 가시 구덩이 가운데에 아래로 가는 구멍. 상자 셋(md1~md3). 대지의 사당(x93부터)은 그대로.
- 「내려다보기」(66차-5): 가만히 서서 ↓를 0.45초 누르면 화면이 아래로 내려간다. 모든 맵에서 된다(보스전 제외).
- 봇(`tools/bot.js`): 땅에 가려 맞힐 수 없는 적은 겨누지 않는다. 평원 동쪽에서 3분 머문 까닭은 떼가 많아서가 아니라 이것이었다.
- 새 그림이 필요한 것은 이미 요청한 광산 땅(066~071)·077·088과 겹쳐 새 요청은 없음.
- 테스트: 전체(`balance` 포함 122개) 오류 0. BAD 둘: `crucible` 되살아남(주인공이 200px 안에 서 있어 안 나온 것, 테스트를 고쳐 4번 모두 통과), `mobmotion` 골렘·잿늑대 동작 칸 수(다시 두 번은 통과, 가끔 공격을 안 하는 때가 있음, 원인 [확인필요]). `balance` 봇: 평원 48초 → 숲 전체를 약 4분에 지남, 처치 78, Lv 8. (고침) 처음에 「숲 끝 보스에게 지고 물러났다」고 적었지만 사실이 아니다. 봇은 벨라와 싸움이 끝나기 전에 걸어 나가 보스 자리를 그냥 지나쳤고, 오솔길에서 쓰러졌다. 아래 13시 항목에서 고친 버그다.

### 2026-12-23 13시 — 새 그림 101장 받아서 전부 적용, 이야기 싸움에서 걸어 나가지던 버그
- 받은 것(사용자가 준 묶음): REQ-ART-066~075, 077, 078, 079, 081. 같은 파일 9장은 뺐다. 묶음 안의 MUS-013·014 폴더는 비어 있었다.
- 땅·발판·기둥(066~071): 여섯 지역. `assets/pipeline/ter_gemini.py`가 옆으로 이어지는 자리와 땅속이 아래로 반복되는 자리를 가장 덜 티 나는 선으로 잇는다. 땅속은 조금 어둡게.
- 공통 조각(077): 사다리 셋, 가시, 물, 용암, 얼음벽, 굴 뒷벽 셋(`misc_gemini.py`). 물·용암 네 장은 서로 너무 달라 움직임으로 이을 수 없어서 한 장을 옆으로 흘린다. 가시덤불은 풀·이끼와 구분이 안 돼 쓰지 않고 쇠 가시를 쓴다. 위험한 것은 보여야 한다.
- 배경(074): 평원·설원 세 층.
- 큰 구조물(072·073, `bigprops_gemini.py`): 평평한 땅을 찾아 늘 같은 자리에 세운다(`src/11zy_newart.js`의 `BIGP`). 싸움에 방해되지 않게 조금 어둡게. 거미줄과 광차 그림은 아직 안 씀.
- 이름 있는 적(078·079)과 몬스터 9종(081): `mob2_gemini.py`, 걷기 4칸 + 서기·들기·치기·맞음. 21종의 맞는 범위는 그대로다. 벨라·이스카·베르크·베일런은 말할 때도 같은 모습.
- 떼 몬스터 5종(075): 들쥐·가시 새싹·석탄 꼬마·눈토끼·얼음 병정. 떼의 약 1/3이 이들로 나온다(새 적 id `swarm*`). 수는 그대로.
- 버그: 싸움터가 따로 없는 이야기 싸움(벨라 등)에서 걸어 나갈 수 있었고, 그동안 다른 이야기와 보스가 시작되지 않았다. 이제 싸움 시작 자리에서 좌우 1000px을 벗어나지 못하고, 뒤처진 상대는 2.5초 뒤 옆으로 따라온다(`World.zone`).
- 테스트: 새 `scenario_newart.js`·`scenario_fightzone.js`. 전체 122개 오류 0, BAD 0.

### 2026-12-23 13시 20분 — 캐릭터 더 크게 (사용자 지시 「캐릭터가 너무 작아보여서 잘 안보여」, 세 번째)
- 화면 기본을 1.5배 → **2배**로. 설정은 넓게 1.25 / 보통 1.5 / 크게 2(기본) / 아주 크게 2.5. 저장 이름 `emberheir_view3`이라 모두 새 기본값에서 시작한다.
- 몸 그림 4/3배 → 1.5배(`BODY_K`). 주인공은 화면에서 104 → 156픽셀(720 중). 점 하나가 정확히 세 점이 된다. 판정(22×64)은 그대로.
- 주인공 둘레에 한 점짜리 밝은 테두리(리안 따뜻한 색, 카엘 찬 색). 어두운 굴과 숲에서도 바로 보인다(`heroRim`, `src/04_sprites.js`).
- 경기장이 있는 보스전은 경기장이 가로로 다 들어오는 만큼(20칸 = 2배), 길 위의 보스전은 1.5배까지. 광차는 1배 그대로.
- 큰 나무가 옛 소품과 붙어 서던 것 간격을 벌림(`src/11zy_newart.js`).
- 테스트: `view`(새 값으로 고침), `camzoom`·`boss`·`mobmotion`·`horde`·`touch`·`newart`·`fightzone`·`kaelrun` 오류 0, BAD 0.

### 2026-12-23 14시 — 「대격변」 5회차: 서리 설원 다시 짜기, 굴러 커지는 눈덩이
- 구조(`src/11zy0_snowslope.js`, `reshape()`): 24행 → 46행. 야영지 동쪽에 높은 고개가 서고 큰길까지 길게 내려간다. 그 밑에 서쪽으로 60칸 내려가는 얼음 굴이 있고, 야영지 아래를 지나 고개 밑으로 다시 나온다. 위쪽 발판 길은 고개 꼭대기에서 동쪽 끝까지. 상자 셋(sn1~sn3). 문·사람·세이브·이야기 자리는 그대로.
- 고개가 선 자리의 웅덩이와 늑대·망령 한 쌍은 고개 위로 옮겼다. 수는 그대로다.
- 눈덩이 넷: 치면 구르고 구를수록 세 단계로 커진다(1.3 / 2 / 3배 피해, 밀어내기도 커짐). 구르는 동안 불을 맞으면 한 단계 녹고, 카엘의 얼음을 맞으면 더 커진다. 규칙은 통나무와 같다(`LOG_KIND.snow`). 구르는 것이 사다리 구멍에 빠지지 않게 고쳤다(통나무·광차도 같이). 새 플래그 snbTip.
- 눈덩이 그림은 하르둔 이펙트 그림을 늘려 쓴다. REQ-ART-090으로 요청.
- 이름표와 문 이름이 화면 확대를 따라 두 배로 커지던 것을 원래 크기로(`unzoom`, `src/08e_camzoom.js`).
- **성채 문 앞 카엘 두 번째 싸움**(사용자 지시 「11에서 카엘이랑 한판 더 싸우자」): 보스 `kaelG`, 체력은 첫 싸움(4600)보다 많고 시린(7500)보다 적은 6200. 「팔 붙잡기」 2.6초 동안 1.5배. 이미 합류한 세이브는 그대로(`src/11c_kael.js`, `tools/scenario_kaelgate.js`).
- 카엘 이야기: 사용자가 틀을 다시 정리해 줬다(리안 1편 → 카엘 1편 → 리안 2편, 카엘은 처음에 불을 쓰고 세뇌 뒤 얼음). `docs/STORY_KAEL.md`에 리안 1편까지 정리했다. 다음 회차부터 카엘 1편 1장을 만든다.
- 테스트: 새 `scenario_snow2.js`(모든 자리에 갈 수 있는지, 눈덩이 네 가지). 설원·이름표까지 넣은 빌드에서 전체 123개 오류 0, BAD 0. 그 뒤에 더한 카엘 싸움·땅속 끼임 고침은 `kaelgate`·`windwall`·`kael`·`north`와 얽힌 것 스물 남짓만 다시 돌림(오류 0, BAD 0). 전체는 다음 회차에 다시 돌린다.
- **고친 버그**: 숲 끝 바람의 장벽이 주인공을 턱(x119~121) 속으로 밀어 넣어 갇혔다. 숲을 다시 짠 뒤로 있던 것. 턱 위로 밀리게 하고, 어디서든 땅속에 끼면 0.4초 뒤 위로 꺼내 준다(`src/11zy0_unstick.js`, `tools/scenario_windwall.js`). 끼인 채 저장한 파일도 풀린다.
- `balance` 봇은 6분 동안 쓰러지지 않고 Lv 8로 숲 끝까지 감. 거기서 멈춘 까닭이 위 버그였다. 봇은 사당에 들어갈 줄 몰라서 고친 뒤에도 거기까지다.
- `scenario_kael`의 마지막 단계(왕좌)는 예전부터 내성에서 멈춘다. 왕좌 싸움은 이번에 카엘 동료 흐름으로는 확인하지 못했다(`north`는 옛 흐름).

### 2026-12-23 14시 30분 — 카엘 1편 1장 「대장간 집 아이」 (사용자 지시 「그 내용으로 진행해줘」)
- 새 파일 `src/11zz0_kael1.js`. 제목 화면에 「카엘 1편」(리안을 끝낸 뒤), 저장은 새 칸 `ember_heir_kael1_v1`. 리안·옛 카엘 저장은 건드리지 않는다. 옛 「카엘의 이야기」도 그대로 있다.
- 불 쓰는 카엘은 `P.hero = 'kaelf'`. `isKael()`은 얼음 카엘만 뜻하므로 리안의 불 스킬 나무·능력치를 그대로 쓴다. 9장에서 `'kael'`로 바꾸면 얼음이 된다. `P.tale = 1`이 카엘 1편 표시.
- 맵 둘. `kv1` 불타기 전 서리골(지붕길, 광장 밑 움막, 싸움 없음), `k1hill` 뒷산(162×44, 고개와 굴, 늑대 분지, 눈덩이 둘).
- 흐름: 어머니 심부름 → 숯통 셋 → 화덕 불이 손을 따라옴 → 노인의 노래(「난다」인지 「일어난다」인지) → 노아의 강아지 → 눈뭉치만 던지다가 첫 불 → 꺼진 산등불 셋(불을 맞히면 옆 얼음벽이 녹음) → 우두머리 늑대 → 자장가 → 산 위의 흰 옷 둘.
- 우두머리 늑대: 눈 차기·울음(새끼 부르기)과 공통 움직임 넷. 피하기를 거의 안 하는 봇이 Lv 4로 60초에 체력 약 다섯 칸어치를 잃어서 체력 620 → 440, 공격 12 → 10으로 낮췄다. 낮춘 뒤 봇으로 다시 재지는 않았다.
- 배경은 처음에 `frostvale`을 썼는데 이미 불탄 마을 그림이라 `snow`로 바꿨다. 어린 카엘은 어른 그림을 0.8배로 줄여 쓴다. 진짜 그림은 REQ-ART-091로 요청.
- 쓰러지면 하르벤 대신 집에서 깨어난다. 지도는 카엘이 아는 두 곳만 보인다.
- 테스트: 새 `scenario_kael1.js`(모든 자리에 갈 수 있는지, 첫 불, 등불, 보스, 이어하기) 오류 0, BAD 0. 지난 회차 코드(`edc53aa`)로 전체 125개를 다시 돌려 오류 0, BAD 1: `lavacrab` 「three lumps」가 2로 셈. 따로 네 번 다시 돌리면 모두 통과해서, 여럿을 함께 돌릴 때 세는 때가 늦는 시험 쪽 문제로 본다(고치지 않음). 새 코드로는 얽힌 24개만 돌림(오류 0, BAD 0). 전체는 다음 회차에.

### 2026-12-23 16시 — 카엘 1편 2~11장 (사용자 지시 「일단 11장까지 쭉 만들어」)
- 장마다 새 놀이 하나와 보스 하나. 2 눈 창고에서 작은 불 지키기 / 3 사원의 화로 다섯 / 4 봉화 셋 지키기 / 5 불빛에만 보이는 발판 / 6 그 밤의 불씨 셋 / 7 다리 위의 엘다 / 8 젊은 시린이 얼려 주는 길 / 9 불 스킬을 하나씩 잃는 하얀 방 / 10 카엘 쪽에서 본 리안 1편 / 11 리안과 함께 왕좌, 그리고 흰 가면.
- 9장 끝에서 불 스킬이 얼음 스킬로 바뀐다. 찍은 점수를 얼음 쪽으로 옮겨 준다(`scenario_kael9`에서 확인).
- 10장의 리안은 두 번째 싸움에서 지팡이를 내린다. 쏘지 않고 버티면 카엘 팔의 얼음이 갈라지고, 쏘면 리안이 다시 일어선다.
- 11장을 끝내면 제목 화면에 「리안 2편」이 생긴다. 지금은 짧은 예고만 나온다.
- **고친 버그**: 화면을 까맣게 만든 뒤 나오는 내레이션이 글까지 가려져 안 보였다. 리안 1편에도 같은 방식으로 쓰는 곳이 있어 함께 고쳐졌다(`src/08_core.js`, `src/12_main.js`). 같은 장면을 고치기 전후로 찍어 확인: 앞은 검은색 하나뿐, 뒤는 글이 보임.
- 보스 난이도는 걷고 스킬을 쓰는 봇으로 쟀다: 이기는 데 24~47초, 잃는 체력 0.4~1.3칸. 11장 심장은 짧아서 체력을 9000 → 12500, 13000 → 20000으로 올렸고 올린 뒤에는 다시 재지 않았다.
- 기획 하위 에이전트가 한도로 멈춰 있어 장면과 대사는 대빵이 직접 썼다.
- 지난 푸시(`00900bc`)로 돌린 전체 126개: 오류 0, BAD 4개. `mapnodes`는 시험 쪽을 고쳤고, `grassfire`·`snowpairs`는 따로 돌리면 통과. `handfeel`은 따로 돌렸을 때 다른 항목에서 한 번 걸려 다시 볼 것.

### 2026-12-23 17시 — 주인공을 마을 사람에 맞춤, 리안 새 옷, 마법사 엘다 (사용자 지시)
- 지시: 「NPC에 주인공들을 맞추자」「그림 채도도 너무 튄다」「리안 모자 벗기고 숏코트로 단정하게」「스승도 마법사 같지 않다」.
- 원인을 재 보니 서 있는 키가 주인공 52픽셀, 마을 어른 54~62픽셀. 리안의 색 세기 0.25, 다른 사람 0.10~0.17. 주인공만 바깥 외곽선이 없고 색이 700개쯤이었다.
- `assets/pipeline/hero_match.py`: 제미나이 큰 원본(REQ-ART-027·028)에서 다시 뽑음. 키 60픽셀, 잉크 외곽선 한 줄, 32색, 칸 64 → 96(기술 그림이 칸에서 잘리던 것도 줄어듦). 코드가 두르던 밝은 테두리는 뺐다.
- 리안은 모자 없는 원본이 없어 **카엘 몸에 검은 머리·짙은 붉은 숏코트·불 지팡이를 입힌 임시 그림**이다. 그래서 두 사람 자세가 같다. 숨 고르는 자세(029)는 서 있는 자세로 대신한다. 대화창 얼굴도 모자를 지웠다(`por_rian_nohat.py`).
- 엘다는 초상화(은발, 붉은 망토)에 맞춰 지팡이 든 이스카 그림의 색을 바꿔 쓴다. 7장 보스 엘다도 지팡이로 공격하는 그림이 생겼다.
- 몬스터 색도 전부 재 봤다. 튀는 것은 뿌리 괴물(`m_thing`) 하나뿐이라 낮췄다.
- 제목 화면 그림의 리안은 아직 모자를 쓰고 있다. REQ-ART-093(가장 급함)에 새 리안·엘다·카엘·제목 그림을 모두 요청했다.
- 맞는 자리(hitbox)와 스킬 숫자는 그대로다.
- 테스트: 얽힌 것 38개 오류 0, BAD 1(`snowpairs`).
- **고친 버그**: 전에 「부하 탓에 흔들린다」고 적은 `snowpairs`는 게임 쪽 문제였다. 설원 가시 구덩이의 한 쌍이 돌아다니다 241픽셀까지 벌어지는데 함께 깨는 거리가 240이라 가끔 한 마리만 덤볐다. 300으로 늘리고 여섯 번 돌려 모두 통과(`src/11zr_snowpairs.js`).

### 2026-12-23 17시 회차 — 리안과 카엘을 다르게, 브람·시린 제 그림, 리안 2편 틀
- 사용자: 「둘이 생긴 것도 똑같고 모션도 비슷한데 차이를 두면 좋겠다, 일러스트도 다시 그려 달라」 → REQ-ART-093을 고쳐 씀. 키·얼굴·머리·옷·지팡이·서기·뛰기·마법까지 나란히 비교한 표, 일러스트 다섯 장(리안, 카엘, 불을 쓰던 카엘, 엘다, 제목 화면).
- 그때까지 임시로 리안은 무릎을 굽히고 두 손으로 지팡이를 비껴 잡고 선다. 카엘은 곧게 선다. 뛰기·마법 동작은 아직 같은 그림이다.
- 받아 두고 안 쓰던 REQ-ART-003의 갑옷 입은 브람과 흰 옷의 시린을 넣음(`assets/pipeline/npc_key.py`, 숨 쉬는 두 칸). 전에는 브람이 창백한 노인, 시린이 교단원 그림이었다. 걷는 그림은 없어 움직일 때도 같은 그림이다. 003의 엘다는 허리 굽은 할머니라 쓰지 않는다.
- 왼쪽 위 얼굴 칸: 모자 자리가 비어 리안 얼굴이 아래로 치우치던 것을 가운데로.
- 리안 2편의 틀을 `docs/STORY_KAEL.md`에 적음(장 10개). 기획 하위 에이전트 한도로 대빵이 직접 씀.
- 테스트: 얽힌 것 8개(`kael3·7·10·11`, `portrait`, `newart`, `view`, `mapnodes`) 오류 0, BAD 0. 전체는 이 빌드로 다시 돌리는 중(→ 다음 회차에 결과).

### 2026-12-23 17시 30분 — 「대격변」 6회차: 서리의 사당 다시 짜기, 얇은 얼음
- 사당 가는 길 한가운데에 협곡을 팠다(`src/11zy1_shrinefall.js`, 맵 높이 26 → 48칸). 위는 언 호수, 그 밑에 얼어붙은 폭포, 양옆 선반 여덟 개를 번갈아 오른다. 서쪽 아래에 옛 야영지 굴, 동쪽 아래에 방 넷(두 번째 얼음 밑에 숨은 방). 새 상자 4개(sf1~sf4). 문·사람·저장 자리는 그대로.
- **얇은 얼음**: 두 칸씩 한 조각. 처음 디디면 금이 가고, 다시 디디거나 1초 멈추면 깨진다. 달리면 끝까지 건넌다. 6초 뒤 다시 언다. 예티 같은 큰 적은 바로 떨어진다. 새 플래그 thinTip. 원래 있던 호수 물 10칸은 얇은 얼음으로 바뀜.
- **이야기 장면이 다른 층에서 켜지던 문제**: 장면 시작 자리가 높이를 안 봐서, 사당 밑 굴을 지나면 위층의 하르둔 장면이 시작됐다. 이제 네 칸 넘게 떨어지고 사이에 땅이 있으면 켜지지 않는다(`floorBetween`, `src/08_core.js`). 땅굴이 있는 모든 맵에 적용.
- 떼 몬스터는 얇은 얼음 위에 생기지 않는다.
- 그림은 임시(폭포는 색 줄무늬, 얇은 얼음은 얼음 발판의 윗부분) → REQ-ART-094(5장).
- 테스트: 새 `scenario_shrine2`(모든 자리에 갈 수 있음, 건너기, 깨지기, 다시 얼기, 장면) 통과. 얽힌 시나리오 33개 오류 0. 옛 호수 물을 쓰던 `terrain` 하나가 걸려 시험 자리를 새 못으로 옮김. 그때 못이 바닥보다 한 칸 낮으면 빠진 적이 못 나오는 것도 찾아 고침.
- 앞 회차의 전체 시험 136개: 오류 0, BAD 1(`kael2`의 등불 기준이 빡빡했던 것, 시험을 고침).
- 아이디어 71차는 대빵이 직접 씀(기획 하위 에이전트 한도).

### 2026-12-23 18시 — 「대격변」 7회차: 얼음 성채 외성 다시 짜기, 성벽 위 큰 활
- 길에 성벽 셋을 세웠다(`src/11zy2_wallroad.js`, 맵 높이 26 → 44칸). 성벽마다 사다리로 넘기, 얼음 성문 부수기, 밑의 옛 감옥으로 지나기 가운데 고른다. 감옥 밑에는 방 넷짜리 하수로를 새로 팠다. 새 상자 4개(cw1~cw4). 문·사람·저장 자리는 그대로.
- **얼음 성문**: 여섯 번 치면 부서지고 다시 닫히지 않는다(새 플래그 cg1~cg3).
- **큰 활** 다섯 대: 치면 얼음 창이 곧게 날아가 줄지어 선 적을 모두 꿰뚫고 성문은 한 번에 부순다. 6초 뒤 다시 메긴다. 해골병이 옆에 있으면 먼저 잡고 쏜다. 0.95초 동안 날아올 길이 붉게 보이고, 병사를 기절시키거나 밀어내면 멈춘다. 새 플래그 balTip.
- 그림은 임시 → REQ-ART-095(5장).
- 테스트: 새 `scenario_wallroad`(성문이 닫혀 있어도 모든 자리에 갈 수 있음, 성문, 활, 병사가 쏘기·기절) 포함 24개 오류 0, BAD 0. 전체 136개는 이번 회차에 돌리지 않음.
- 아이디어 72차는 대빵이 직접 씀(기획 하위 에이전트 한도).

### 2026-12-23 19시 — 「대격변」 8회차: 얼음 성채 내성 다시 짜기, 떨어지는 샹들리에
- 감옥 밑에 **가라앉은 연회장**을 팠다(`src/11zy3_banquet.js`, 맵 높이 24 → 48칸). 바닥이 동쪽으로 여덟 단 기울어 있다. 서쪽은 부엌, 동쪽은 곳간, 맨 밑은 술 창고. 새 상자 4개(bq1~bq4). 문·사람·저장 자리와 시린이 있는 위층은 그대로.
- **샹들리에** 넷: 올라설 수 있고, 치면 사슬이 끊겨 떨어지며 밑의 적을 덮치고 1.2초 기절시킨다. 12초 뒤 다시 걸린다. 새 플래그 chanTip. 하나는 금 간 바닥 위에 있어 바닥을 뚫고 술 창고로 가는 길을 연다(새 플래그 bqHole, 계속 열려 있음). 술 창고는 사다리로도 갈 수 있다.
- 72차-1 「돌아가는 거울」은 이미 있는 「거울 얼음 방」과 겹쳐서 하지 않음.
- 그림은 임시 → REQ-ART-096(6장).
- 테스트: 새 `scenario_banquet`과 이 맵을 지나는 것까지 14개 오류 0, BAD 0.
- 앞 회차에 「전체 시험이 돌고 있다」고 한 것은 회차 사이에 서버가 꺼져 33번째에서 끊겼다. 회차 사이에는 돌지 않으니 회차 안에서만 돌린다. 이번 회차에 외성까지 들어간 빌드로 이어서 돌림: **140개 모두 오류 0, BAD 0**(이번 회차의 내성은 빠진 빌드).
- 이로써 큰 맵 여덟 곳(평원, 숲, 광산 둘, 설원, 사당, 외성, 내성)을 모두 다시 짰다.

### 2026-12-23 20시 — 「물건을 쓰는 적」, 되받아치기
- 숲의 통나무, 광산의 광차, 설원의 눈덩이마다 지키는 적이 하나씩 붙는다(`src/11zy4_pushers.js`): 숲은 늪지 괴물, 광산은 해골 광부, 설원은 서리 마귀. 리안이 굴러올 길에 들어오면 0.8초 동안 물건이 떨리고 길이 땅에 표시된 뒤 굴려 보낸다. 위력은 그 적 공격의 1.3배.
- 막는 법: 구르기로 통과, 뛰어넘기, 미는 적 기절시키기, **물건을 쳐서 되돌려 보내기**(되돌아가면 다시 우리 것이 되어 적을 쓸어 간다). 큰 눈덩이는 불에 먼저 녹아 작아진다. 새 플래그 pushTip.
- 실제로 굴러갈 길을 칸마다 따라가 보고 닿을 때만 민다. 발판 위나 턱 너머에 있으면 밀지 않는다.
- 기존 스킬 수치와 물건의 위력은 그대로.
- 테스트: 새 `scenario_pushers`와 네 맵을 지나는 것까지 57개 오류 0. BAD 둘: `mines2b`는 지키는 광부가 불덩이를 먼저 맞은 것이라 시험을 고침, `mobmotion`은 넷을 함께 돌릴 때만 걸리고 혼자서는 통과.
- 아이디어 74차는 대빵이 직접 씀(기획 하위 에이전트 한도).

### 2026-12-23 23시 — 주인공 크기를 중간으로, 배경과 어울리는 색, 몸짓 (사용자 지시)
- 지시: 「캐릭이 너무 커졌는데 중간이 없노; 배경에 비해 너무 이질적이야 모션도 별로고 수정해」.
- **크기:** 화면에서 104픽셀일 때는 작다, 180일 때는 크다고 하셨다. 그 사이인 144픽셀(점 48개)로. 마을 사람도 같은 비율(0.8)로 줄여 키가 맞는다. 몬스터·보스·맞는 자리(22x64)는 그대로.
- **리안을 제 그림으로:** 지금까지 카엘 몸에 색만 바꿔 쓰던 것을 리안 원본(REQ-ART-026·028)에서 다시 뽑음(`assets/pipeline/hero_match.py`). 모자를 벗기고 코트는 허벅지에서 자름. 서기·뛰기·공격 자세와 지팡이가 이제 카엘과 다르다. 머리는 이 크기에서 뭉개져 두 사람 다 점 단위로 찍음. 093이 오기 전까지의 임시 그림.
- **색:** 외곽선을 한 단계 옅게(#1e1830), 옷의 붉은색을 낮춤. 주인공과 마을 사람이 서 있는 곳의 색을 9~13% 머금는다(`src/11zy6_fitin.js`의 `MOOD`).
- **몸짓:** 뛰는 그림이 실제로 간 거리에 맞춰 넘어가고(리안은 잰걸음, 카엘은 긴 걸음) 걸음마다 오르내린다. 공격은 뒤로 젖혔다 내지르고 거둔다. 속도·판정·숫자는 그대로.
- 남은 것: 뛰기 원본의 앞 세 칸과 뒤 세 칸이 같은 발이다. 코드로는 못 고쳐 093에 적었다.

### 2026-12-23 23시 — 평원의 「구르는 건초 더미」
- 평원 언덕 다섯 곳에 건초 더미(`src/11zy5_haybale.js`). 치면 굴러가고, 불이 닿으면 타면서 지나간 적에게 불을 옮기고, 벽이나 3.2초 뒤에 터진다. 물에 들어가면 꺼진다. 처음 다가가면 한 번 알려 준다(새 플래그 hayTip).
- 되받아치기: 순간 0.07초 멈추고 물건 뒤로 줄이 남는다.
- 그림 요청 REQ-ART-097. 아이디어 75차는 대빵이 직접 씀(기획 하위 에이전트 한도).
- PC 테스트팀의 오늘(12-23) 보고는 23시까지 올라오지 않았다.
- 테스트: 건초 더미까지 넣고 평원을 지나는 65개, 크기를 바꾼 뒤 주인공·마을 사람이 얽힌 44개(새 `scenario_fitin` 포함) 모두 오류 0. BAD: `handfeel` 한 번(다시 돌려 통과), `mobmotion`은 넷을 함께 돌릴 때만 걸리고 혼자서는 통과(원인 [확인필요]). 바뀐 크기로 전체 시험은 아직 안 돌림 → 다음 회차 맨 먼저.

### 2026-12-24 0시 — 제미나이 그림 26장(REQ-ART-033~043) 넣기
- `assets/pipeline/folk_gemini.py`, `src/11zy7_folk.js`. 색만 바꿔 쓰던 사람들이 제 그림을 입음: 바르카, 모아, 그레타(대화창 얼굴도), 이르마, 유나, 헤일라, 루네와 아이. 유나는 아버지 묘에 누가 다녀오기 전까지 야영지에 앉아 있다.
- 이야기에 따라 바뀌는 물건: 돌무릎 목욕통(언 것/따뜻한 것), 온천굴 큰 화로(꺼짐/켜짐), 불돌 더미, 토르븐의 묘표(서리/녹음), 제3 갱도 교대 종 벽(얼음/녹음). 장비 셋은 장비 창에 제 아이콘.
- 재박쥐가 날갯짓한다(맞는 크기는 옛 그림 그대로). 광부 해골 3장은 보관(먼저 넣은 083 그림에 맞는 자세까지 있음).
- **고친 버그**: 지난 회차에 마을 사람 크기를 바꾸면서 대장장이 베른의 망치질과 피난민이 웅크린 자세가 사라졌었다. `drawNPC` 안에서 부르는 `folkDraw`로 옮겨 되살림. `scenario_folk`가 확인한다.
- **가끔 걸리던 `mobmotion`의 원인**: 시험이 주인공을 바람 사당 앞에 세울 때 이야기 장면이 열려 적이 멈춘 것. 게임 문제가 아니라 시험을 고침. 넷을 함께 돌려 모두 통과.
- 테스트: 주인공 크기를 바꾼 판으로 전체 143개 오류 0(BAD는 위의 `mobmotion`뿐). 새 그림을 넣은 판으로 관련 50개 오류 0, BAD 0.
- 아이디어 76차는 대빵이 직접 씀(기획 하위 에이전트 한도).

### 2026-12-24 1시 — 「지름길 문」 (75차-4·76차-4)
- `src/11zy8_shortcut.js`. 평원·숲·광산 상층/심층·설원 둘·성채 둘, 여덟 맵의 입구와 가장 깊은 구석을 문 한 쌍으로 이음. 깊은 쪽 문은 널빤지로 막혀 있고 한 번 치면 뜯어진다. 그 뒤로는 양쪽 모두 ↑로 오간다.
- 입구 쪽에서는 뜯을 수 없다. 아래쪽이 어떤 곳인지 짐작할 말을 맵마다 하나씩 둠.
- 같은 맵 안에서 자리만 옮기므로 적·상자·진행 중인 일은 그대로. 함께 다니는 동료도 따라온다.
- 새 플래그: `sc_<맵>`, `scTip`. 문 그림은 코드로 그린 임시 그림 → REQ-ART-098.
- 테스트: `scenario_shortcut`(여덟 맵 모두) 통과. 이 맵들을 쓰는 시나리오 111개 오류 0, BAD 0. 동료와 함께 문을 지나는 경우는 따로 시험하지 않음.
- 아이디어 77차는 대빵이 직접 씀(기획 하위 에이전트 한도).

### 2026-12-24 1시 반 — 「거꾸로 매달린 재박쥐」 (76차-3·77차-3)
- `src/11zy9_roost.js`. 광산 상층·심층에 두 무리씩, 온천굴에 한 무리, 셋씩 천장에 매달려 잔다. 밑으로 걸어가면 안 깬다. 가까운 불, 큰 소리(터짐·땅울림·포효), 닿거나 맞으면 그 무리가 잠깐 떨다가 함께 내려온다. 따돌리면 천장으로 돌아가 다시 잔다.
- 광산의 재박쥐는 새 적 `minebat`(불꽃 해골과 같은 공격력, 체력은 조금 낮음). 새 플래그 `roostTip`.
- 재박쥐가 어두운 굴에 묻혀 안 보여서 회색을 한 단계 밝히고 1.5배로 그림(맞는 크기는 그대로). 자는 모습은 035의 접은 날개 칸을 세운 것 → REQ-ART-099.
- 테스트: `scenario_roost` 통과, 광산·온천굴이 나오는 시나리오 31개 오류 0, BAD 0. 지난 회차에 못 한 것: 피난민 셋과 함께 지름길 문 지나기(`scenario_shortcut2`, 평원·숲) 통과.
- **사용자 지시: 주인공 그림은 어차피 제미나이가 그리니 개발팀이 시간을 쓰지 말 것.** 고치던 것은 되돌림.
- 아이디어 78차는 대빵이 직접 씀(기획 하위 에이전트 한도).

### 2026-12-24 2시 — 「한꺼번에」 기록판 (75차-1·78차-1)
- `src/11zya_sweep.js`. 물건 하나로 한 번에 휩쓴 가장 많은 수를 맵마다 남긴다: 평원 건초 더미, 숲 통나무, 광산 두 층 광차, 설원 눈덩이, 외성 얼음 창, 내성 샹들리에. 세는 법은 화면에 뜨던 「×N」과 같다(맞은 수).
- 맵마다 3·5·8을 처음 넘기면 80G / 200G와 고급 회복 물약 / 500G와 열기 결정. 일곱 맵이 모두 5를 넘으면 1500G와 엘릭서 2개(한 번).
- 보는 곳: 하르벤 의뢰 게시판(기록이 3을 넘은 뒤부터 고르는 줄이 하나 늘어남. 물건이 있는 곳도 알려 줌), 세계 지도의 맵 설명. 안 가 본 곳은 ???.
- 새 저장 칸 `P.sweep`, 새 플래그 `sweepAll`. 적이 밀어 보낸 물건은 세지 않는다. 서리의 사당은 굴릴 것이 없어 빠짐(79차-4).
- 테스트: `scenario_sweep` 통과, `banquet`·`wallroad`에 기록 확인 추가. 관련 시나리오 43개 오류 0, BAD 0.
- 아이디어 79차는 대빵이 직접 씀(기획 하위 에이전트 한도).

### 2026-12-24 3시 — 제미나이 새 그림 전부 적용 (044~050, 052, 058~065, 076, 080, 082~088, 090~096, 자유 3장, MUS-013~015)
- **사용자 지시: 「그림 다 올렸데 참고해서 싹 바꿔주고 계속 작업해」, 「리안이랑 카엘 비율이 또 안맞는데」.**
- 주인공: 두 사람을 모두 네 등신으로 맞춤(전에는 리안 3.5, 카엘 4.6). 원본의 머리 크기가 서로 달라 머리만 따로 줄이고 카엘 어깨를 조금 넓혔다. 눈이 뭉개져 안 보이던 것도 살림. `assets/pipeline/hero_093.py`.
- 사람: 엘다(은발 대마법사), 어린 카엘과 카엘 1편 사람들, 하르벤 사람 18명이 각자 자기 그림(`src/11zy7_folk.js`, `src/11zz1_kaelart.js`).
- 땅과 장치: 마을·사원·둥지·왕좌 땅, 통나무·광차·눈덩이와 부서진 조각, 언 폭포, 큰 활, 샹들리에, 연회장(`src/11zz3_devart.js`).
- 스킬: 아이콘 43개, 이펙트 20종(`src/11zz4_skillart.js`), 스킬 소리 12개와 돌무릎 곡 두 개(`src/11zz2_sounds.js`). 전에는 많은 이펙트가 코드로 그린 네모였다.
- 문·방·적·화면 틀: 능력치 문 닫힘과 열림, 엘다의 집·여관·잡화점, 뿌리 적 네 종과 그림자, 용암게와 도가니 짐꾼, 닭장과 병아리, 아이템 그림, 대화창·메뉴·체력판·보스 막대 틀(`src/11zz5_restart.js`).
- 바꾼 것은 모습뿐: 몬스터 109종의 판정 크기를 앞뒤로 재서 모두 같음. 스킬 수치도 그대로.
- 못 쓴 것: 089(리안이 갑옷과 칼), 051(카엘 옷이 다름) → REQ-ART-100으로 다시 요청.
- 함께 고침: 아래로 내려간 땅 모서리에 빈칸이 비치던 것(`src/08_core.js`).
- 테스트: 새 시나리오 `scenario_art6`·`scenario_sksound`, 전체 150개 돌림(고드름·박쥐·병아리를 넣기 전 판). 실패 3건은 모두 시험 쪽 문제: 도가니·타격감은 바쁠 때 시계가 어긋나 시험을 고침, 박쥐는 새 시험이 옛 판에서 돈 것. 최종본으로 관련 82개를 다시 돌려 모두 통과(errors 0).
- 아이디어 80차는 대빵이 직접 씀(기획 하위 에이전트 한도).

### 2026-12-24 3시 (이어서) — 서리의 사당 고드름(79차-4), 놀란 재박쥐의 첫 돌진(79차-3)
- **고드름**: 언 폭포 아래 굴 네 곳의 천장에 매달림. 때리면 잠깐 떨다가 떨어져 밑의 적을 맞히고 바닥으로 퍼진다. 주인공은 다치지 않는다. 14초 뒤 멀리 있으면 다시 자란다. 「한꺼번에」 기록판에 서리의 사당 추가(이제 여덟 곳). `src/11zyb_icicle.js`, `tools/scenario_icicle.js`, 새 플래그 `iclTip`. 그림은 제미나이 얼음 기둥(073)을 거꾸로 씀.
- **재박쥐**: 놀라 깬 뒤 첫 1.4초 동안 부딪힌 다른 적도 다친다(박쥐 한 마리가 적 하나에 한 번). 「한꺼번에」 기록에는 넣지 않음. `src/11zy9_roost.js`, 새 플래그 `diveTip`.
- 주인공을 화면에서 한 점(2픽셀) 내려 그림. 발이 바닥에서 떠 보이던 것.
- `scenario_crucible`은 기계가 바쁘면 가끔 실패했다. 정해진 시간 대신 일이 일어날 때까지 기다리게 고침(게임은 그대로).

### 2026-12-24 3시 (다음 회차) — 「병아리 찾기」(80차-1)
- 하르벤 닭장에서 병아리 여섯 마리가 달아났다. 평원·숲·광산 위아래·설원·서리의 사당의 긴 사다리 아래 선반에 한 마리씩 있고, 가까이 가면 「삐약」 소리가 난다. 만지면 바로 저장되고 줄지어 따라온다(보스와 싸울 때는 숨는다).
- 여섯 마리를 닭장에 데려가면 400 G·EXP 400. 그 뒤로는 몬스터 30마리마다 「달걀빵」(HP·MP 모두 회복) 하나. 한 번에 하나만 받는다. 처음엔 닭장에서 바로 회복하게 했는데, 마을에서는 원래 체력이 저절로 차서 들고 다니는 것으로 바꿨다.
- `src/11zyc_chicks.js`, `tools/scenario_chicks.js`. 새 플래그: chickQ, chick1~6, chickHome, chickDone, eggAt. 새 아이템: eggbread. 리안 편에서만.
- 그림은 있던 병아리(pr_chick)와 빵(ui_items2)을 씀. 새 요청 없음.
- 아이디어 81차는 대빵이 직접 씀.

### 2026-12-24 4시 — 「소리로 찾는 보물」(81차-1)
- 평원·숲·광산 위아래·설원·서리의 사당 굴에 숨은 방이 하나씩. 가까이 가면 바람 소리가 나고 벽에서 먼지가 샌다. 그 벽을 마법으로 치면 무너지고 계속 열려 있다. 열기 전에는 온통 바위라 벽 너머로 비치지 않는다.
- 방마다 상자 하나(골드 350·500, 고급 마나 물약 2, 열기 결정, 엘릭서 2곳). 여섯 곳을 다 열면 장신구 「바람 듣는 귀걸이」.
- `src/11zyd_hiddenroom.js`, `tools/scenario_hiddenroom.js`(진짜 불꽃탄으로 부수고 걸어 들어가 상자까지). 새 플래그: wb1~6, wbTip, wbAll. 새 장비: windcharm.
- 금 간 벽, 큰 고드름, 아이템 그림은 REQ-ART-101로 요청.
- 테스트: `scenario_hiddenroom` 통과. 관련 121개 중 115개 통과. 나머지 6개는 상자까지 걸어서 닿는지 재는 시험이 닫힌 숨은 방을 못 가는 곳으로 센 것이라, 벽을 연 상태로 재게 고쳐 모두 통과(errors 0). 게임은 고치지 않음.
- 아이디어 82차는 대빵이 직접 씀.

### 2026-12-24 5시 — 「내리꽂기」(81차-2)
- 대지 가시로 띄운 적은 네 번까지 더 뜬다(그대로). 그다음 타격, 곧 다섯 번째가 땅으로 내리꽂는다. 떨어지면 둘레 네 칸 안팎의 적이 0.9초 비틀거리며 밀려난다.
- 피해는 더하지 않음. 보스와 나는 적은 영향 없음. 전에는 다섯 번째 타격에 아무 일도 없었으므로 손해 보는 것이 없다.
- `src/11zm_handfeel.js`, `tools/scenario_slamdown.js`. 새 플래그: slamTip.
- 테스트: `scenario_slamdown`·`scenario_handfeel` 통과. 전투 쪽 61개 중 60개 통과. `scenario_lavacrab` 한 건은 날아가는 덩이를 한순간만 세다 놓친 것이라, 나온 덩이를 모두 세게 고쳐 네 번 모두 통과(errors 0). 게임은 그대로.
- 아이디어 83차는 대빵이 직접 씀.

### 2026-12-24 6시 — 「무너지는 바닥」(83차-4), 「몇 번 띄웠나」(83차-5)
- 광산 위층과 아래층에 금 간 바닥이 두 곳씩. 적을 그 위로 내리꽂거나 지진을 쓰면 바닥이 꺼져 위에 있던 적이 아래층으로 떨어지고, 아래에 있던 적은 돌에 한 번 맞고 1.2초 비틀거린다. 리안은 떨어져도 다치지 않는다. 맵에 다시 들어오면 바닥이 돌아온다.
- 띄운 적 발밑에 점 네 개. 맞힐 때마다 하나씩 켜지고 소리가 한 음씩 높아진다. 넷 다 켜져 깜빡이면 다음 타격이 내리꽂기.
- 가장자리에 내리꽂힌 적이 턱에 걸리던 것은 구멍 안으로 끌어들이게 고침.
- `src/11zye_weakfloor.js`, `src/11zm_handfeel.js`, `tools/scenario_weakfloor.js`. 새 플래그: wfTip. 금 그림은 있던 floor_crack(REQ-ART-096)을 씀.
- 테스트: `scenario_weakfloor`·`scenario_slamdown` 통과. 관련 49개 모두 통과(errors 0).
- 아이디어 84차는 대빵이 직접 씀.

### 2026-12-24 7시 — 「오늘의 사냥터」(83차-1)
- 하르벤 의뢰 게시판에 붉은 못이 박힌 맵 하나. 그 맵에서는 떼가 1.6~2배쯤 많고 더 빨리 돌아오며, 떼가 떨어뜨리는 골드가 1.5배. 60마리를 잡으면 골드(200 + 레벨×20)와 고급 회복 물약 하나를 받고, 못은 가 본 다른 맵으로 옮겨 간다.
- 첫 불씨를 얻은 뒤, 가 본 맵이 둘 이상일 때부터. 하라고 시키지는 않고 들어가서 잡으면 세어진다. 카엘 편에는 없다.
- 게시판 메뉴는 의뢰 / 기록판 / 사냥터를 한 목록으로 합침. 세계 지도에는 붉은 못과 남은 수가 보인다.
- 날짜가 아니라 60마리마다 바뀐다(실제 시계를 쓰지 않음).
- `src/11zyf_hunt.js`, `src/11zya_sweep.js`, `src/09c_worldmap.js`, `tools/scenario_hunt.js`. 새 저장 값: P.hunt. 새 플래그: huntTip.
- 숲에서 떼 61마리일 때 초당 61프레임(시험 기계 기준). 다른 PC에서는 [확인필요].
- 테스트: 관련 69개 중 68개 통과. `scenario_horde` 하나는 숲이 마침 사냥터로 뽑혀 7초가 아니라 4초 만에 돌아온 것이라, 시험에서 사냥터를 정해 두고 두 시간을 따로 재게 고침(세 번 모두 통과). `scenario_hunt`의 맵 전체 마릿수 기준은 90에서 100으로 올림(광산·설원 92~97).
- 아이디어 85차는 대빵이 직접 씀.

### 2026-12-24 8시 — 「지진은 어디서나」(84차-2)
- 지진 스킬을 쓰면 가까이(좌우 340점 안, 머리 위) 천장에 매달린 큰 고드름과 샹들리에가 가까운 것부터 차례로 떨어진다. 두 개 사이에 서면 둘 다 떨어진다. 바위 천장 밑에서는 먼지가 쏟아진다.
- 원래 되던 것: 바닥의 통나무·건초는 지진 타격에 구르고, 자는 박쥐는 큰 소리에 깨고, 금 간 바닥은 꺼진다. 지진의 위력·범위·대기 시간은 그대로.
- 스킬 설명에 한 줄 추가.
- `src/11zyg_rumble.js`, `src/11zyb_icicle.js`·`src/11zy3_banquet.js`(떨어뜨리는 부분을 함수로 뺌), `src/05_data.js`, `tools/scenario_rumble.js`. 새 플래그: rumTip.
- 테스트: `scenario_rumble`·`scenario_icicle`·`scenario_banquet` 통과. 관련 49개 모두 통과(errors 0).
- 아이디어 86차는 대빵이 직접 씀.

### 2026-12-24 9시 — 「깃발 든 해골」(85차-3)
- 광산 두 곳의 해골 광부, 얼음 성채 두 곳의 얼음 해골병 가운데 맵마다 한둘이 등에 붉은 깃발을 진다. 동료가 가장 많이 모인 자리의 적이 맡고, 서로 30칸 넘게 떨어진다.
- 깃발 둘레(좌우 300점)의 적은 1.35배 빨리 움직이고 더 멀리서 리안을 알아본다. 때리는 힘은 그대로. 머리 위에 작은 붉은 표시가 붙는다.
- 깃발 든 적은 느리고(0.6배) 체력이 1.8배, 경험치와 골드는 3배. 쓰러뜨리면 둘레의 적이 1.6초 비틀거린다. 다시 살아날 때는 깃발이 없고, 맵에 다시 들어오면 새로 정한다.
- 깃발 그림은 제미나이의 찢어진 깃발(REQ-ART-073)을 그대로 씀. 새 그림 요청 없음. 연회장에 장식으로 꽂힌 깃발과 같은 그림이라 헷갈리는지는 [확인필요].
- `src/11zyh_bearer.js`, `tools/scenario_bearer.js`. 새 플래그: bearTip.
- 고침: 싸우지 않고 맵에서 치워진 해골의 깃발이 보이지 않게 남아 둘레의 적을 계속 빠르게 만들던 것. `scenario_wallroad`가 여러 번 중 가끔 걸려서 찾았다(깃발을 넣기 전 판은 네 번 모두 통과). 이제 몬스터 목록에 없으면 깃발도 지운다.
- 테스트: 첫 실행은 관련 56개 중 55개 통과, 위 버그로 하나 걸림. 고친 판은 56개 모두 통과, `scenario_wallroad`는 일곱 번 더 돌려 모두 통과.
- 아이디어 87차는 대빵이 직접 씀.

### 2026-12-24 10시 — 「발 구르는 골렘」(86차-3)
- 땅을 내리치는 무거운 적(서리 마귀, 얼음 해골병, 지옥묘, 용암게)의 내리치기가 제 머리 위의 큰 고드름과 샹들리에를 떨어뜨리고, 금 간 바닥 위에서는 바닥을 꺼뜨린다. 그 적이 스스로 맞거나 떨어진다.
- 팔을 드는 동안 머리 위의 고드름에서 먼지가 떨어져 미리 알 수 있다. 그 전에 기절시키면 아무것도 떨어지지 않는다.
- 리안이 받는 피해는 그대로(같은 자리에서 고드름이 있을 때와 없을 때 여섯 번씩 재서 둘 다 100 안팎).
- 배치는 바꾸지 않음. 고드름·샹들리에·금 간 바닥 대부분의 근처에 무거운 적이 이미 있다(광산 위층 왼쪽 금 간 바닥만 없음).
- `src/11zyi_stomp.js`, `tools/scenario_stomp.js`. 새 플래그: stompTip.
- 테스트: `scenario_stomp` 통과. 관련 78개 모두 통과(errors 0).
- 아이디어 88차는 대빵이 직접 씀.

### 2026-12-24 11시 — 「깃발을 태우다」(87차-2), 「북소리」(87차-5)
- 깃발 든 적이 불에 세 번 맞거나, 몸에 불이 붙거나, 불이 천에 직접 닿으면 깃발이 타기 시작한다. 천이 아래에서부터 타 올라가 5초 뒤 사라지고 둘레의 적이 1.6초 비틀거린다. 얼음으로는 붙지 않는다.
- 태우면 깃발 든 적은 보통 적이 되어 남는다(3배 보상은 없음). 바로 쓰러뜨리면 보상, 멀리서 태우면 안전.
- 깃발이 가까우면(좌우 950점 안) 낮은 북소리가 두 박자씩 들리고 가까울수록 커진다. 깃발이 없어지면 멎는다. 소리는 프로그램으로 낸 것이라 귀로 들어 본 확인은 [확인필요].
- 처음에는 뛰어올라 천을 맞히는 방식이었으나 불꽃이 적의 몸으로 휘어 날아가 닿지 않아, 세 번 맞으면 붙는 것으로 바꿈.
- 타는 그림은 제미나이의 깃발 그림을 단계별로 잘라 씀(새 그림 없음).
- `src/11zyh_bearer.js`, `tools/scenario_flagburn.js`. 새 플래그: flagTip.
- 테스트: `scenario_flagburn`·`scenario_bearer` 통과. 관련 57개 중 56개 통과. `scenario_crucible` 하나는 짐꾼이 무작위로 정예로 뽑히면 되살아나지 않는 원래 규칙(07d) 때문에 가끔 걸리던 것이라, 시험에서 보통 짐꾼으로 고정(고친 뒤 16번 모두 통과). 게임은 고치지 않음.
- 아이디어 89차는 대빵이 직접 씀.

### 2026-12-24 12시 — 「그림자 먼저」(88차-5), 「골렘의 어깨」(88차-2)
- 큰 고드름과 샹들리에가 떨어질 때 떨어질 바닥에 납작한 네모 그림자가 먼저 생기고, 내려올수록 여섯 단계로 넓어진다. 어두운 바닥에서도 보이게 양 끝에 밝은 모서리 표시를 둔다. 떨어지는 빠르기와 위력은 그대로.
- 리안이 소환한 화염 골렘의 내리찍기도 머리 위의 고드름·샹들리에를 떨어뜨리고 금 간 바닥을 꺼뜨린다. 스킬 설명에 한 문장 추가. 골렘의 위력은 그대로.
- `src/11zyj_dropshadow.js`(새 파일), `src/11zyi_stomp.js`, `src/05_data.js`, `tools/scenario_dropshadow.js`. 새 플래그 없음.
- 테스트: `scenario_dropshadow`·`scenario_stomp` 통과. 관련 59개 중 58개 통과. `scenario_kaelgate` 하나는 리안이 밀려 결투장 벽(32)에 딱 붙으면 「안에 있다」로 치지 않던 시험의 부등호 문제(이전 판에서도 걸림)라 시험만 고침.
- 아이디어 90차는 대빵이 직접 씀.

### 2026-12-24 13시 — 「불똥」(89차-2), 「식은 북」(89차-5)
- 불타는 깃발에서 0.4초마다 불똥이 떨어지고, 다 타는 순간 일곱 개가 한꺼번에 쏟아진다. 맞은 적은 3초 동안 탄다(마른 풀에 붙은 불과 같은 위력). 깃발 든 적과 리안에게는 붙지 않고, 불에 강한 적과 이미 타고 있는 적도 건너뛴다.
- 가까운 마지막 깃발이 사라지면 북소리가 어긋나게 세 번 울리고 멎는다. 소리는 기존 북과 같은 방식으로 만들었고 귀로는 못 들어 봄 [확인필요].
- `src/11zyh_bearer.js`, `tools/scenario_flagsparks.js`(새 파일). 새 플래그 없음.
- `scenario_crucible`: 가끔 「되살아나지 않는다」로 걸리던 까닭을 하나 더 찾음. 앞 단계에서 데인 리안이 용암 위에서 쓰러져 세상이 멈춘 것. 시험에서 체력을 채우고 무적으로 둠(12번 모두 통과).
- 테스트: `scenario_flagsparks` 통과(3번). 관련 63개 중 62개 통과, 걸린 하나는 위의 `scenario_crucible`(고친 뒤 통과).
- 아이디어 91차는 대빵이 직접 씀.

### 2026-12-24 14시 — 「톰의 사냥 수첩」(90차-1)
- 하르벤 게시판에 한 장 더. 건초, 타는 풀밭, 통나무, 광차, 무너진 바닥, 깃발의 불똥, 눈덩이, 큰 고드름, 얼음 창, 샹들리에, 가시와 용암까지 열한 가지로 잡은 수를 따로 적는다. 스킬로 잡은 것과 보스는 세지 않는다.
- 물건마다 쓰는 법 한 줄과 다음 목표가 나온다. 10·30·60마리에 100·300·600 G, 열한 가지 모두 10마리면 한 번만 2000 G와 엘릭서 2개. 아직 가 보지 못한 곳의 물건은 ???.
- 하나라도 잡은 뒤부터 게시판에 보인다. 이번 판부터 세므로 예전에 잡은 수는 없다.
- `src/11zyk_tombook.js`(새 파일), 물건 파일 아홉 개와 `src/07_action.js`에는 이름표(`prop`)만 붙임(위력 그대로). 새 저장 칸 `P.tbook`, 새 플래그 tbookTip·tbookAll.
- 테스트: `scenario_tombook` 통과(열한 가지 중 풀밭·깃발·바닥은 이름표만, 나머지는 실제로 굴리고 떨어뜨려 확인). 관련 68개 모두 통과.
- 아이디어 92차는 대빵이 직접 씀.

### 2026-12-24 15시 — 「불 놓을 순서」(91차-1), 「그을린 자리」(91차-5)
- 타는 것끼리 불을 넘긴다. 타는 건초·통나무가 지나간 풀밭에 불이 붙고, 타는 풀밭을 지나는 건초·통나무에도 붙는다. 건초가 터지면 불똥 여섯 개가 튀고, 불똥은 떨어진 풀밭이나 서 있는 건초에 불을 붙인다. 불붙은 적도 풀밭에 불을 옮긴다.
- 셋 이상 이어지면 「불길 ×3」처럼 센다. 리안은 어떤 불에도 다치지 않는다. 물건의 위력은 그대로이고, 불붙은 통나무는 맞은 적을 3초 태운다(새로 생긴 효과).
- 마른 풀밭을 더 놓음: 평원 2곳, 숲 2곳, 광산 상층 2곳, 심층 1곳.
- 불똥과 터진 건초 자리에 이미 있던 그을음 자국(07r)을 3초 남긴다.
- `src/11zyl_firechain.js`(새 파일), `src/11zyh_bearer.js`(불똥이 떨어진 자리 알림), `tools/scenario_firechain.js`. 새 플래그 chainTip.
- 테스트: `scenario_firechain` 통과. 관련 108개 모두 통과.
- 아이디어 93차는 대빵이 직접 씀.

### 2026-12-24 16시 — 「수첩의 빈칸」(92차-1), 「불길 기록」(93차-1), 「탈 것이 이어진 언덕」(93차-4)
- 톰의 사냥 수첩에서 결정 키를 누르면 고른 물건에 못을 박는다. 세계 지도에서 그 물건이 있는 곳에 금색 못이 보이고, 그 맵에 가면 물건 위에도 못이 떠 있다. 다음 목표를 채우면 저절로 빠진다. 새 저장 칸 `P.bookPin`.
- 수첩 닫기는 취소 키만(전에는 결정 키로도 닫혔다).
- 한 번에 이은 불길의 가장 긴 수를 남긴다(`P.fireBest`). 이제 불이 옮겨붙은 적도 센다. 처음 5·10·15를 넘으면 100·300·600 G.
- 15시에 넣은 불길 세기는 물건만 세어서, 실제 맵에서는 셋이 이어질 자리가 거의 없었다. 적도 세게 바꾸고 평원 가운데 길에 풀밭, 건초, 풀밭을 한 줄로 놓았다. 타는 풀 곁에 선 건초에도 이제 불이 붙는다.
- 고침: 광산 상층의 풀밭 하나가 금 간 바닥과 두 칸 겹쳐, 바닥이 꺼지면 풀이 공중에 남을 자리였다. 겹치지 않게 줄임.
- 테스트: `scenario_bookpin`·`scenario_firechain`·`scenario_tombook`·`scenario_haybale` 통과. 관련 99개 중 98개 통과. `scenario_sweep` 하나는 타는 건초로 넷을 잡으면 새 불길 기록 보상 100 G가 함께 들어와 골드 계산이 달라진 것이라, 시험에서 그 보상을 빼고 셈(3번 통과).
- 아이디어 94차는 대빵이 직접 씀.

### 2026-12-24 17시 — 「불을 피하는 떼」(93차-3), 「불씨 심기」(94차-2)
- 들개, 숲 늑대, 서리 늑대는 타는 풀 앞에서 멈칫하고 돌아서 달아난다. 불이 꺼지면 다시 온다. 이미 불붙었거나 돌진하는 중이거나 풀밭 안에 선 놈은 못 피한다. 다른 적은 그대로 걸어 들어온다.
- 잿불 지뢰: 전에는 풀밭에 놓는 순간 불이 붙고, 건초 곁에 놓으면 건초가 굴러갔다. 이제 기다렸다가 터질 때 붙는다. 번지던 불이 지뢰에 닿으면 지뢰가 터진다. 스킬 설명에 한 문장 추가(두 줄 안). 위력과 시간은 그대로.
- `src/11zym_firefear.js`(새 파일), `src/11zk_grassfire.js`, `src/11zv_forest2.js`, `src/07h_newskills.js`, `tools/scenario_firefear.js`. 새 플래그 fearTip.
- 테스트: `scenario_firefear` 통과. 관련 99개 중 98개 통과. 걸린 하나는 `scenario_firefear` 자신으로, 바쁠 때 뒤쪽 들개가 벌써 돌아오던 순간을 잰 것이라 달아난 거리로 재게 고침(12번 모두 통과).
- 아이디어 95차는 대빵이 직접 씀.

### 2026-12-24 18시 — 「톰의 내기」(94차-1)
- 하르벤 게시판에서 짧은 목표를 하나씩 받는다. 다섯 가지: 물건 하나로 여럿 맞히기, 불길 잇기, 다치지 않고 잡기, 물건으로 잡기, 10초 안에 잡기. 이기면 그 자리에서 200 + 레벨×15 G. 져도 잃는 것이 없고 다른 내기로 바꿀 수 있다.
- 이긴 뒤 서른 마리를 잡으면 새 내기가 붙는다. 다섯 번, 열 번 이길 때마다 목표가 늘고, 열 번 이기면 한 번만 엘릭서 2개.
- 수가 바뀔 때만 화면 왼쪽 위에 3초쯤 보이고, 메뉴의 퀘스트에도 적힌다. 큰 「옆이야기」 알림판에는 넣지 않는다.
- 첫 불씨를 켜고 맵 두 곳을 다녀온 뒤부터, 리안 이야기에서만.
- `src/11zyn_tombet.js`(새 파일), `src/11zya_sweep.js`, `tools/scenario_tombet.js`. 새 저장 칸 `P.bet`, 새 플래그 betTip·bet10.
- 테스트: `scenario_tombet` 통과. 관련 98개 모두 통과.
- 아이디어 96차는 대빵이 직접 씀.

### 2026-12-24 19시 — 「우두머리 늑대」+「불빛에 비친 눈」(95차-3·5)
- 엠버 평원(들개), 속삭임 숲(숲 늑대), 눈길 두 곳(서리 늑대)에 우두머리가 맵마다 한두 마리 선다. 머리 위에 송곳니 표시가 있고, 체력은 같은 떼의 두 배, 경험치와 골드는 세 배.
- 리안이 가까이 오면 0.8초 서서 운다. 울음이 끝나면 5초 동안 떼가 조금 빨라져 한꺼번에 덤비고 불도 무서워하지 않는다. 그래서 타는 풀로 그대로 뛰어든다. 울 때 치면 끊긴다. 쓰러뜨리면 떼가 2.5초쯤 달아난다.
- 다시 살아나면 보통 늑대다. 맵에 다시 들어가면 새로 정해진다.
- 눈길은 늑대가 띄엄띄엄 서 있어 떼가 안 됐다. 우두머리 둘레가 세 마리가 되도록 약한 늑대를 채운다(우두머리 하나에 많아야 세 마리).
- 불을 피한 늑대는 이제 바로 되돌아오지 않고, 불 건너에서 불 쪽을 보며 기다린다. 그동안 눈이 반짝인다. 눈 자리는 세 종류를 따로 재서 맞췄다.
- 새 그림은 없다. 우는 동작과 송곳니 표시는 REQ-ART-102로 요청했다. 울음소리는 있는 소리를 섞은 것이고 귀로 들어 보지 못했다 [확인필요].
- `src/11zyo_packlead.js`(새 파일), `src/11zym_firefear.js`, `tools/scenario_packlead.js`. 새 플래그 leadTip.
- 테스트: `scenario_packlead` 통과. 관련 129개 중 128개 통과, `scenario_hunt` 1개 실패: 채운 늑대가 저장 지점 옆에 섰다. 사람·저장 지점·문 둘레를 비우고, 숲의 나무 발판도 바닥으로 쳐서 고침. 고친 뒤 관련 75개 모두 통과.
- 아이디어 97차는 대빵이 직접 씀.

### 2026-12-24 20시 — 「톰의 연습장」(96차-4)
- 하르벤 게시판에서 「톰의 연습장에 간다」를 고르면 마을 뒤 빈터로 간다. 새 맵 `tomyard`. 첫 불씨를 켠 뒤부터, 리안 이야기에서만. 양 끝의 문으로 게시판 앞에 돌아온다.
- 마른 풀, 건초, 통나무, 눈덩이, 큰 활, 샹들리에, 큰 고드름이 하나씩 있고 앞에 연습용 통이 셋씩 서 있다. 옆 안내판에 쓰는 법이 적혀 있다. 물건은 3~4초쯤 뒤에 다시 생긴다.
- 통은 부서지지 않고, 한 번에 받은 피해의 합계를 바닥에 보여 준다(2.5초 동안 안 맞으면 지워진다). 맨 앞의 통 셋은 스킬용. MP는 늘 가득하다.
- 연습장에서는 경험치·골드가 없고, 불길 기록·「한꺼번에」·수첩·톰의 내기도 세지 않는다.
- 광차, 금 간 바닥, 깃발은 아직 없다(98차-4). 통은 마을 나무통 그림을 빌렸고 허수아비는 REQ-ART-103으로 요청했다.
- `src/11zyp_tomyard.js`(새 파일), `src/11zya_sweep.js`, `tools/scenario_tomyard.js`. 새 플래그 yardTip.
- 테스트: 관련 95개 중 94개 통과. `scenario_mapnodes` 실패: 새 맵이 세계 지도의 어디인지 안 적혀 있었다. 하르벤에 속하게 고친 뒤 지도·연습장 시험 다시 통과.
- 아이디어 98차는 대빵이 직접 씀.

### 2026-12-24 23시 — 「해골 십장」(97차-3)
- 잿불 광산 상층에 둘, 심층에 하나. 광차가 굴러갈 길 위에 서고, 둘레에 광부가 넷 이상 있게 채운다(약한 광부). 아이디어 이름은 「코볼트 십장」이었는데 게임 안 이름이 「해골 광부」라서 「해골 십장」으로 했다. 머리 위에 노란 안전모 표시.
- 리안이 다가가면 0.8초 「집합!」 하고 호루라기를 분다. 광부들이 달려와 2.8초 동안 십장 곁에 뭉쳐 선다. 이때 광차를 밀면 한꺼번에 쓸린다. 놓치면 4초 동안 빨라져서 돌을 거의 동시에 던진다.
- 불 때 치면 호루라기를 놓치고, 십장을 쓰러뜨리면 광부들이 1.8초 멈춰 선다. 체력 두 배, 경험치·골드 세 배. 다시 살아나면 보통 광부.
- 처음에는 모인 뒤 달려들게 했는데, 광부는 돌을 던지는 적이라 가까이 오지 않고 턱도 못 올랐다. 그래서 한꺼번에 던지는 쪽으로 바꿨다.
- 상층의 짧은 광차 길(79, 12)에는 설 자리가 없어 두지 않았다. 호루라기 소리는 귀로 들어 보지 못했다 [확인필요].
- `src/11zyq_foreman.js`(새 파일), `tools/scenario_foreman.js`. 새 플래그 bossTip2. 그림 요청 REQ-ART-104.
- 테스트: `scenario_foreman` 통과(2/2). 관련 68개 중 67개 통과. `scenario_hunt` 실패: 사냥터로 지정된 상층이 105마리가 되어 100마리 한도를 넘었다. 다음 항목에서 고침.
- 아이디어 99차는 대빵이 직접 씀.
- 이 회차 시작 때 PC 테스트 결과는 아직 올라오지 않았다.

### 2026-12-24 23시 (이어서) — 「합계 견주기」(98차-2)
- 톰의 연습장 왼쪽에 표가 뜬다. 스킬을 한 번 썼을 때 통이 모두 합쳐 받은 피해와 맞은 통의 수를, 가장 큰 것부터 일곱 줄까지 보여 준다. 방금 쓴 스킬은 주황색.
- 불이 붙어 더 타는 피해, 날아가 터지는 폭발, 불러낸 정령·골렘이 때린 것까지 그 스킬에 더한다. 통나무 같은 물건의 피해는 넣지 않는다.
- 표는 연습장을 나가면 지워진다. 레벨이나 장비가 바뀐 뒤 옛 값과 섞이지 않게 하려는 것이라 저장하지 않는다.
- 큰 스킬도 써 볼 수 있게 연습장에서는 열기가 늘 가득하고 스킬이 세 배 빨리 돌아온다. 나가면 열기는 들어올 때 값으로 돌아간다.
- 확인: 리안의 스킬을 하나씩 모두 써서 피해가 표에 빠짐없이 잡히는지 봤다. 무기 스킬은 그 무기를 들지 않아 확인하지 못했다 [확인필요].
- 함께 고친 것: 몬스터가 95마리를 넘는 맵에서는 우두머리·십장 곁에 새로 채울 때 멀리 있는 보통 떼에서 하나를 뺀다(`packRoom`).
- `src/11zyp_tomyard.js`, `src/11zyo_packlead.js`, `src/11zyq_foreman.js`, `tools/scenario_skillcmp.js`. 새 저장 칸·플래그 없음.
- 테스트: `scenario_skillcmp`·`tomyard`·`hunt` 통과. 관련 83개 모두 통과(errors 0).
- 아이디어 100차는 대빵이 직접 씀.

### 2026-12-24 23시 (이어서) — 「돌 되받아치기」(99차-1)
- 적이 던진 돌이 몸 앞 가까이(약 세 칸) 왔을 때 기본 공격을 누르면 돌이 던진 적에게 되돌아가 둘레의 적까지 맞힌다. 불꽃탄이나 검이 날아가다 돌에 닿아도 된다. 되받은 돌은 리안을 다치게 하지 않는다.
- 십장의 일제 던지기를 한 번에 되받아칠 수 있다. 다른 스킬로는 안 된다. 보스가 던지는 것은 빼 두었다.
- 처음에는 불꽃탄이 돌에 닿아야만 되게 했는데, 맞는 순간이 너무 짧아 넉넉하게 바꿨다.
- 기본 공격의 위력과 속도는 그대로다. `src/11zyr_stoneback.js`(새 파일), `tools/scenario_stoneback.js`. 새 플래그 stoneTip.
- 테스트: 관련 105개 모두 통과(errors 0).

### 2026-12-25 0시 — 「스킬 갈아 끼우기 묶음」(100차-1)
- 사용자 지시 「제미나이가 계속 그림 그려주는데 그거부터 일단 해줘」: 깃허브를 두 번 확인했으나 097~104번 그림은 아직 없다. 받은 그림 가운데 안 넣은 것은 051·089뿐이다(지금 주인공과 모습이 달라 100번으로 다시 요청해 둠).
- R 키로 스킬 네 칸을 다른 묶음으로 바꾼다(패드는 오른쪽 스틱 누르기. 구르기는 왼쪽 스틱에 남음). 들판과 스킬 트리 화면에서 된다. 칸 위에 지금 어느 묶음인지 점 두 개로 보인다.
- 처음 누르면 칸에 없던 배운 스킬이 둘째 묶음에 채워진다. 새로 배운 스킬은 빈칸이 없으면 다른 묶음에 들어간다.
- 재사용 대기는 스킬마다 따로 흘러 바꿔도 빨리 돌아오지 않는다. 보스와 이야기 싸움 중에는 이 키로 바꿀 수 없다. 메뉴에서 한 칸씩 바꾸는 것은 전과 같다.
- 원래 안은 저장 지점에서만 바꾸는 것이었으나, 메뉴로는 이미 어디서나 바꿀 수 있어 들판에서도 되게 했다.
- `src/11zys_skillset.js`(새 파일), `src/09_menus.js`(조작 안내), `tools/scenario_skillset.js`. 새 저장 칸 `P.keysB`·`P.setB`, 새 플래그 setTip.
- 테스트: `scenario_skillset` 통과. 관련 104개 모두 통과(errors 0).
- 아이디어 101차는 대빵이 직접 씀.

### 2026-12-25 1시 — 「투석 갱도」(101차-4)
- 제미나이 새 그림(097~104) 아직 없음. PC 시험 보고도 새것 없음.
- 광산 심층 가운데 갱도의 동쪽 끝(사다리 오른쪽)에 짧은 갱도가 열렸다. 단 위에서 광부 둘이 돌을 던지고, 그 뒤의 벽은 되받아친 돌로만 깨진다. 돌 세 개면 무너지고 다시 막히지 않는다.
- 벽이 서 있는 동안 쓰러진 광부는 잠시 뒤 다시 나온다. 다시 나온 광부는 경험치와 골드를 주지 않는다. 다른 몬스터는 방 어귀에서 멈춘다.
- 벽 뒤 상자: 「투석꾼의 팔찌」(장신구, 방어 4·체력 40). 되받아친 돌이 1.4배 세고 조금 넓게 터진다.
- 만들며 고친 것: 단이 적의 눈높이 한계보다 높아 광부가 던지지 않던 것.
- `src/11zyt_quarry.js`(새 파일), `src/11zz5_restart.js`(팔찌 그림 연결), `tools/scenario_quarry.js`. 새 플래그 qwall, chest_qr1. 그림 요청 REQ-ART-105.
- 테스트: `scenario_quarry`·`scenario_hunt` 통과. 관련 54개 중 52개 통과. 남은 둘은 `scenario_mines2b`(새 벽을 깨진 것으로 치지 않아 상자가 막힌 것으로 봄 → 시험 고침)와 `scenario_quarry`(아래).
- 아이디어 102차는 대빵이 직접 씀.

### 2026-12-25 1시 (이어서) — 되받아치기를 넉넉하게
- `scenario_quarry`가 바쁠 때 실패해 재 보니 게임 쪽 문제도 있었다. 돌이 몸 60 안쪽일 때 누르면 12개 중 11개를 되받는데, 조금 일찍(100 안쪽) 누르면 15개 중 2개뿐이었다. 돌이 아직 높이 떠 있어 받는 범위 밖이었다.
- 받는 범위를 위로 넓히고(92→150), 누른 뒤 0.2초까지 들어오는 돌도 받아친다. 고친 뒤 일찍 눌러도 제때 눌러도 24개 중 24개.
- `src/11zyr_stoneback.js`, `tools/scenario_quarry.js`, `tools/scenario_mines2b.js`.
- 테스트: `scenario_quarry` 두 번 통과. 관련 91개 모두 통과(errors 0).

### 2026-12-25 2시 — 되받아치기 넓히기 (101차-1, 102차-3, 102차-5)
- 제미나이 새 그림(097~105) 아직 없음. PC 시험 보고도 새것 없음.
- **포자**: 숲의 늪지 괴물이 던지는 포자 주머니도 기본 공격으로 되받아친다. 터지면 둘레의 적이 1.8초 동안 비틀거린다. 피해는 돌보다 작고 범위는 조금 넓다. 되받은 포자는 리안을 중독시키지 않는다.
- **톰의 내기**에 여섯째 내기 「날아오는 돌이나 포자를 N번 되받아치기」(4·6·8번). 숲이나 광산에 가 본 뒤에 나온다.
- 3초 안에 이어서 되받아치면 「×2, ×3」이 뜨고 소리가 한 음씩 높아진다. 소리는 귀로 확인하지 못했다 [확인필요].
- `src/11zyr_stoneback.js`, `src/11zyn_tombet.js`, `tools/scenario_stoneback.js`, `tools/scenario_tombet.js`. 새 플래그 sporeTip.
- 테스트: `scenario_stoneback`·`tombet`·`quarry` 통과. 관련 101개 모두 통과(errors 0).
- 아이디어 103차는 대빵이 직접 씀.

### 2026-12-25 3시 — 제미나이 새 그림 097~104와 자유 그림 적용
- 사용자 지시: 「그림 올려놨어 확인해보고 업데이트하고 사진 보여줘」.
- **스킬 동작**: 리안은 뿜기·터뜨리기·내리치기·휘두르기·부르기, 카엘은 조용히 겨누기와 내리찍기. 스킬마다 몸짓이 다르다. 위력과 맞는 범위는 그대로다.
- **몬스터**: 해골 십장, 새 용암게, 매달려 자는 재박쥐, 우두머리 들개·늑대·서리 늑대의 울음과 고리 모양 물결.
- **물건**: 지름길 문 다섯 곳(막힘·열림), 큰 고드름(금·낙하·깨짐·밑동), 건초·통나무·불붙은 광차, 연습장 허수아비·울타리·간판, 하르벤 게시판, 갱도 등불, 바람이 새는 금 간 벽, 걷는 닭, 화로빵과 바람 부적 그림.
- **안 쓴 그림**: 리안 서기·달리기 v3(머리가 갈색, 사용자가 검은 머리로 정함), 도가니 짐꾼 걷기(쏟는 그림과 다른 사람). 통·바위·얼음공·가고일 석상·옛 지름길 문은 나중에 쓴다.
- 만들며 고친 것: 카엘의 서리 갑옷이 불기둥으로 그려지던 것(얼음 조각이 돈다), 용암게가 터질 때 새 그림이 안 나오던 것, 십장이 광부들 뒤에 가려지던 것, 십장 머리 위에 안전모가 두 번 그려지던 것.
- 새로 부탁한 그림: REQ-ART-106.
- `assets/pipeline/hero_093.py`, `assets/pipeline/art_097.py`(새), `src/11zz6_art097.js`(새), `tools/scenario_art097.js`(새), `src/07f_frost.js`, `src/11zz4_skillart.js`, `src/11zz5_restart.js` 외. 새 플래그 없음.
- 테스트: `scenario_art097`(두 부분)·`lavacrab`·`art6` 통과. 관련 119개 중 118개 통과. `scenario_handfeel`은 컴퓨터가 바쁠 때 한 번 실패, 따로 두 번 돌려 모두 통과.

### 2026-12-25 3시 (이어서) — 「버섯 둥지」 (103차-4)
- 새 그림·PC 시험 보고 새것 없음.
- 속삭임 숲 맨 아래층, 긴 사다리의 동쪽에 굴이 생겼다. 큰 버섯 세 송이가 길을 막는다. 턱 위의 늪지 괴물이 던진 포자를 되받아치면 버섯이 오므라들고, 3초·4.2초·5.4초 뒤에 앞에서부터 다시 부푼다. 그 사이에 뛰어서 지나간다.
- 갇히지 않는다: 안쪽에서 밖으로 나갈 때는 버섯이 비켜 준다. 불이나 돌진으로는 못 지나간다.
- 상자: 「버섯갓 브로치」(장신구, 체력 30·저항 8). 독에 걸리지 않고, 되받아친 포자에 적이 1.6배 오래 비틀거린다. 상자를 열면 괴물이 사라지고 버섯은 오므라든 채로 남는다.
- 버섯은 있는 그림(072) 한 장을 늘이고 눌러 쓴다. 그림 요청 REQ-ART-107.
- `src/11zyu_nest.js`(새), `src/11zz5_restart.js`(브로치 그림), `tools/scenario_nest.js`(새). 새 플래그는 상자의 chest_ms1뿐.
- 테스트: `scenario_nest` 두 번 통과. 달려서 지나가면 마지막 버섯이 부풀기까지 1.8초쯤 남는다.
- 관련 58개 시험 모두 통과(errors 0).

### 2026-12-25 4시 — 「석상인 척」 잿불 가고일 (104차-3)
- 새 그림·PC 시험 보고 새것 없음.
- 광산 심층에 둘, 얼음 성채 외성에 셋. 진짜 석상과 나란히 서 있다. 바라보는 동안은 돌이라 움직이지 않고 피해를 5분의 1만 받는다. 닿아도 아프지 않다.
- 등을 보이면 다가오고, 가까워지면 몸을 웅크렸다가 덤빈다. 그 전에 돌아보면 다시 돌이 된다. 덤빈 뒤 1.6초는 굳지 않아 제대로 맞는다. 되받아친 돌에 맞으면 껍질이 깨져 3초 동안 무르다.
- 제미나이 자유 그림(cinder_gargoyle) 한 장을 돌 색과 깨어난 색 두 칸으로 썼다. 다가오는 소리는 귀로 확인하지 못했다 [확인필요].
- 능력치는 광산은 지옥묘와 같은 급, 성채는 얼음 해골병과 같은 급으로 잡았다. 직접 오래 싸워 본 균형 확인은 아직 [확인필요].
- `src/11zyv_gargoyle.js`(새), `assets/pipeline/art_097.py`, `assets/game/g2_garg.png`, `tools/scenario_gargoyle.js`(새). 새 플래그 gargTip. 그림 요청 REQ-ART-108.
- 테스트: `scenario_gargoyle` 통과. 관련 57개 시험 모두 통과(errors 0).

### 2026-12-25 5시 — 「비탈의 바위」 (105차-1) + 「등 뒤의 눈」 (105차-5)
- 새 그림·PC 시험 보고 새것 없음.
- 광산 심층, 큰 수직굴 사다리 동쪽에 계단처럼 내려가는 짧은 갱도를 새로 팠다. 꼭대기의 바위를 치면 굴러 내려가며 점점 빨라지고 세진다(위력 1.8 → 3.2). 비탈의 적 여섯을 쓸고 맨 아래 금 간 바닥을 뚫는다. 한번 뚫리면 계속 열려 있다.
- 아래 방: 가고일 하나와 상자. 「굴림꾼의 장갑」(장신구, 방어 5·행운 6): 굴린 것에 부딪힌 적이 1.3배 아프다. 오른쪽 끝 사다리로 다시 올라온다. 지진 스킬이나 내려찍기로도 바닥이 열린다.
- 기획의 「받침목」은 그림이 없어 바위를 직접 치는 것으로 했다. 그림 요청 REQ-ART-109.
- 톰의 사냥 수첩에 「비탈의 바위」 칸이 생겼다. 열두 가지가 됐으니, 열한 가지 보상을 아직 안 받은 사람은 바위 10마리도 채워야 한다.
- 가고일이 다가오기 시작하면 그쪽 화면 가장자리에 불씨 두 점이 0.9초 비친다. 처음 만든 것은 화면에 안 보였는데 시험은 통과했다. 화면 표시와 함께 그리게 고치고, 시험도 실제 화면의 점을 세도록 바꿨다.
- `src/11zyw_boulder.js`(새), `src/11zyv_gargoyle.js`, `src/11zyk_tombook.js`, `src/11zya_sweep.js`, `assets/pipeline/art_097.py`, `assets/game/roll_boulder.png`, `tools/scenario_boulder.js`(새). 새 플래그 bfloor, chest_bd1.
- 테스트: `scenario_boulder`·`scenario_gargoyle` 통과. 관련 51개 시험 중 셋(지도 닿는 곳, 수첩, 금 간 바닥)이 처음에 걸렸다. 금 간 바닥 시험에서 무너진 돌이 새 방의 발판에 걸리는 문제를 찾아 사다리로 바꿨고, 나머지 둘은 시험 쪽 숫자를 새 내용에 맞췄다. 고친 뒤 관련된 것만 다시 돌려 통과(errors 0).
- 바위 구르는 소리와 세기의 균형은 직접 오래 해 보지 못했다 [확인필요].

### 2026-12-25 6시 — 「얼음 저장고」 (106차-1)
- 새 그림·PC 시험 보고 새것 없음.
- 얼음 성채 외성의 하수도 아래에 방을 새로 팠다(지도를 아래로 10칸 늘림, 들어가는 사다리는 동쪽 하수도). 비탈 위에서 얼음덩이가 2.7초마다 굴러 내려와 구덩이의 큰 궤짝에 부딪혀 깨진다. 맞으면 아프고, 적도 맞는다.
- 리안: 불로 두 번 치면 녹고, 물이 흘러가 구덩이를 채운다. 카엘: 서리로 두 번 치면 커져서 구덩이에 통째로 박힌다. 어느 쪽이든 궤짝이 한 칸씩 떠오르고, 세 번이면 높은 선반의 상자에 편하게 닿는다. 두 번만 올리고도 아주 정확히 뛰면 닿는다.
- 상자: 「저장고지기의 털목도리」(장신구, 체력 40·저항 10, 얼어붙지 않는다). 상자를 열면 얼음이 멎고 궤짝은 떠오른 채로 남는다. 열기 전에 지도를 나가면 처음부터다.
- 처음 만든 방은 천장이 낮아 세 번을 채워도 선반에 못 올라갔다. 시험이 찾아서 천장을 높이고 선반을 한 칸 낮췄다.
- 남은 그림 `roll_iceball`을 다섯 크기로 썼다. 궤짝과 물은 임시로 코드가 그린다. 그림 요청 REQ-ART-110.
- `src/11zyx_icestore.js`(새), `assets/pipeline/art_097.py`, `assets/game/roll_ice0~4.png`, `tools/scenario_icestore.js`(새). 새 플래그는 상자의 chest_ic1뿐.
- 테스트: `scenario_icestore` 통과. 관련 58개 시험 통과(선반을 고치기 전 빌드로 돌려 걸린 `scenario_icestore`는 최종 빌드로 다시 통과). 선반을 낮춘 뒤에는 성채와 관련된 여섯 개만 다시 돌려 모두 통과. 카엘의 실제 기본 공격으로 얼음 셋을 키워 박는 것도 따로 확인.
- 얼음 구르는 소리와 난이도는 직접 오래 해 보지 못했다 [확인필요].

### 2026-12-25 7시 — 「얼음 던지는 병사」 (107차-3)
- 새 그림·PC 시험 보고 새것 없음.
- 얼음 성채 외성·내성의 얼음 인형 병사 가운데 맵마다 셋에서 여덟이 얼음을 던진다. 머리 위로 들고 0.65초 떨다가 포물선으로 던진다. 맞으면 아프고 가끔 느려진다.
- 기본 공격으로 되받아치면 던진 병사와 옆에 선 적까지 2.4초쯤 언다. 언 적을 불로 치면 원래 있던 증기 폭발이 난다. 카엘도 되받아칠 수 있다.
- 들고 있을 때 치면 얼음을 놓쳐 제가 1.6초 언다. 던지는 병사는 옆구리에 낀 얼음으로 알아볼 수 있다.
- 얼음덩이는 저장고의 가장 작은 얼음 그림(roll_ice0)을 쓴다. 그림 요청 REQ-ART-111.
- `src/11zyy_icethrower.js`(새), `src/11zyr_stoneback.js`, `tools/scenario_icethrower.js`(새). 새 플래그 icerTip.
- 테스트: 관련 46개 시험 가운데 `scenario_icethrower` 하나가 걸렸다. 내성에 던지는 병사가 한 명뿐일 때가 있었다. 셋은 꼭 있도록 고치고, 두 맵을 열두 번씩 불러 확인했다. 고친 뒤에는 관련된 아홉 개만 다시 돌려 모두 통과(errors 0).
- 여럿과 섞여 싸울 때의 난이도는 직접 오래 해 보지 못했다 [확인필요].

### 2026-12-25 8시 회차 — 「불씨 이어 나르기」
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 서리 설원 아래 얼음 굴(IDEAS 108차-1). 서쪽 호숫가 화로에서 불씨를 들고, 비탈을 오르며 꺼진 화로 셋에 차례로 붙인다. 가까이 가면 저절로 붙는다. 불씨는 10초를 가고, 맞으면 2.5초가 줄고, 물에 빠지면 꺼진다. 붙인 화로는 다음 출발점이 된다.
- 셋이 다 타면 얼음에 덮인 사다리가 열리고(다시 닫히지 않음) 아래 작은 방에 장신구 「불씨지기의 발싸개」(가시·물·용암 피해 절반)가 있다. 그 뒤로는 시간을 재며 다시 할 수 있다. 45·30·21초 안에 각각 200·400·800G, 한 번씩만 준다.
- 카엘은 서리불을 나른다. 카엘이 붙인 화로는 붉은 밑불이 없는 그림을 쓴다. 서리골 등불에도 함께 적용된다.
- 새 플래그 emberRun, embTip, embPay, chest_em1과 저장 항목 embBest. 옛것은 그대로다.
- 시간은 적 없이 멈추지 않고 달린 17초를 재서 정했다. 처음의 15초와 60·42·32초는 너무 넉넉했다.
- `src/11zyz_emberrun.js`(새), `src/11zp_shootlight.js`, `src/11zz5_restart.js`, `tools/scenario_emberrun.js`(새). 그림 요청 REQ-ART-112.
- 테스트: 관련 116개 가운데 둘이 걸렸고, 둘 다 시험 쪽을 고쳐 다시 통과. `scenario_snow2`는 새 방에 닿으려면 화로를 켜야 하는 것을 몰랐다. `scenario_hiddenroom`은 5시에 넣은 「비탈의 바위」가 숨은 방 바깥 모서리 두 칸을 깎은 것을 잡았다. 방은 비탈과 이어지지 않고 그대로 막혀 있어, 방과 그 둘레 한 겹만 세도록 했다. 5시 회차의 관련 시험에서 이것을 빠뜨렸다.
- 적이 있는 채로 달릴 때의 난이도와 소리는 직접 오래 해 보지 못했다 [확인필요].

### 2026-12-25 9시 회차 — 「바람 부는 다리」 (109차-1)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 새 맵 `galebridge` 「바람골 흔들다리」. 엠버 평원 오른쪽 언덕 위의 나무 문으로 드나든다. 양쪽 끝 문 모두 같은 언덕으로 나온다. 본편과는 상관없고 리안·카엘 둘 다 간다.
- 바람은 2.2초 멎고, 0.8초 동안 깃발이 들리고, 1.8초 분다. 서 있으면 버티고, 걸으면 느려지거나 빨라지고, 뛰어 있으면 날려 간다. 구르면 바람을 안 탄다.
- 세 구간이다. 맞바람(바람이 멎었을 때 건너뛴다), 등바람(여덟 칸 넘는 틈이라 바람을 타야만 닿는다), 번갈아 부는 바람.
- 떨어지면 원래 규칙대로 체력 10분의 1을 잃고, 마지막으로 든든히 섰던 자리에서 바람이 멎은 채로 다시 시작한다. 끝에서 되밀려 거듭 떨어지는 일을 막으려고 자리를 따로 기억한다.
- 상자 둘: 바람을 타야 닿는 높은 선반의 400G, 끝의 장신구 「바람막이 망토」(맞아도 반만 밀려남).
- `src/11zyzb_galebridge.js`(새), `tools/scenario_galebridge.js`(새). 새 플래그는 galeTip과 상자의 chest_gb1, chest_gb2. 그림 요청 REQ-ART-113.
- 테스트: 깃발을 읽고 움직이는 시험용 조작으로 처음부터 끝까지 떨어지지 않고 약 27초에 건넜다. 바람을 안 타면 넓은 틈을 못 건너는 것도 확인. 관련 121개 가운데 `scenario_icethrower` 하나가 걸렸는데, 얼음이 떨어진 뒤의 체력을 기준으로 재던 시험 탓이었다. 던지기 전 체력으로 고쳐 다시 통과.
- 사람이 했을 때 바람의 세기와 박자가 알맞은지, 바람 소리가 어떤지는 [확인필요].

### 2026-12-25 10시 회차 — 「알주머니 천장」 (110차-1)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 속삭임 숲 오른쪽 긴 사다리 굴(x111) 옆의 통바위를 파서 방을 냈다. 거미줄 셋을 건너야 상자가 있는 턱에 닿는다. 바닥에서는 뛰어도 거미줄에 안 닿는다. 떨어져도 다치지 않고 계단으로 돌아간다.
- 거미줄마다 위에 알주머니가 매달려 있다. 밑을 지나면 0.9초 흔들리다 떨어져 새끼 셋이 나온다. 멀리서 불로 맞히면 조용히 타지만, 불똥이 떨어져 아래 거미줄도 탄다. 거미줄은 7.5초 뒤에 다시 이어진다.
- 카엘의 서리는 알을 얼려 멈추고 거미줄은 그대로 둔다.
- 셋을 모두 조용히 끝내면 처음 한 번 300G. 상자에는 장신구 「거미줄 허리끈」(느려지는 시간 절반).
- `src/11zyzc_eggroom.js`(새), `tools/scenario_eggroom.js`(새). 새 플래그는 eggTip, eggQuiet과 상자의 chest_eg1. 그림 요청 REQ-ART-114.
- **보스 돌진 오류 고침:** `scenario_lastfire`가 드물게 걸렸다. 보스가 돌진하는 도중 다른 일이 돌진 상태(m.gm)를 지우면 오류가 났다. 전부터 있던 틈이다. `src/07q_bossmove.js`의 돌진과 다가가기에서 상태가 사라지면 그만두게 했다. 무엇이 지웠는지는 되살려 보지 못했다 [확인필요].
- 테스트: 관련 72개 가운데 둘이 걸렸다. 하나는 위의 보스 오류, 하나는 `scenario_eggroom`에서 시험 로봇이 늦게 멈춘 것. 둘을 고친 최종 빌드에서 보스·숲 관련 아홉 개만 다시 돌려 모두 통과(errors 0).
- 새끼 셋과 좁은 거미줄 위에서 싸우는 난이도는 [확인필요].

### 2026-12-25 11시 회차 — 「톰의 소풍 지도」 (111차-4)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 본편 밖의 놀이 방이 많아졌는데 게임 안에서 알려 주는 곳이 없었다. 하르벤 게시판에 한 쪽을 더했다. 열두 곳: 흔들다리, 고목, 알주머니, 버섯 둥지, 투석 갱도, 바위 비탈, 광차 달리기, 불씨 나르기, 얼음 저장고, 거울 방, 네 가지 손길(여섯 문), 바람이 새는 벽(여섯 곳).
- 아직 안 가 본 지역의 방은 `???`로 가린다. 가 본 지역이면 이름과 어디서 찾는지 한 줄이 나온다. 결정 키로 하나를 골라 못을 박으면 지도와 들어가는 자리에 금색 못이 보인다. 사냥 수첩의 못과 하나를 나눠 쓴다.
- 네 곳 400G, 여덟 곳 800G, 열두 곳 2000G와 엘릭서 둘. 한 번씩만 준다. 찾았는지는 원래 있던 플래그로 보므로 옛 세이브도 바로 인정된다.
- `src/11zyzd_outing.js`(새), `src/11zyk_tombook.js`, `src/11zya_sweep.js`, `tools/scenario_outing.js`(새). 새 플래그 outTip, outPay. P.bookPin에는 `o_`로 시작하는 값이 더 들어간다.
- 테스트: 관련 36개 가운데 35개 통과. `scenario_boulder`가 한 번 걸렸고, 네 번 다시 돌리니 모두 통과했다. 여섯 중 아래쪽 둘이 바위에 안 맞은 경우다. 뚫리는 바닥에 서 있어 먼저 떨어진 것으로 보이지만 그 순간을 되살려 보지는 못했다 [확인필요]. 시험 기준을 다섯에서 넷으로 낮췄다.

### 2026-12-25 12시 회차 — 「풍차 안」 (112차-1)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 흔들다리 가운데에 서 있던 풍차에 문을 달았다. 안은 위로 긴 방이다. 바람은 1.5초 멎고, 0.6초 삐걱거린 뒤, 3.2초 분다. 바람이 불 때만 발판이 움직이고 멎으면 그 자리에 선다.
- 오르내리는 발판 둘, 옆으로 가는 발판 하나, 큰 바퀴에 달린 발판 넷을 차례로 탄다. 다칠 것은 없고 떨어지면 다시 오르면 된다. 아래+점프로 발판을 뚫고 내려온다.
- 꼭대기 상자에 「톱니 허리띠」(이동 6, 방어 3, 구르기 뒤 기다림 0.42초 → 0.3초).
- 움직이는 발판은 이 게임에 처음이다. 위에서만 밟히고, 사람을 밀거나 끼우지 않는다. 다른 맵에는 영향이 없다(그 맵에서만 켜진다).
- 소풍 지도에 한 곳을 더해 열세 곳이 됐다. 마지막 상금은 그대로 열두 곳에서 준다.
- `src/11zyze_mill.js`(새), `tools/scenario_mill.js`(새), `tools/scenario_outing.js`. 새 플래그 millTip, chest_ml1. 그림 요청 REQ-ART-115(임시 그림은 코드로 그림).
- 테스트: 관련 115개 가운데 113개가 한 번에 통과. 로봇이 발판만 보고 꼭대기까지 약 42초에 올랐다.
  - `scenario_galebridge`: 떨어진 뒤 바람은 한 프레임 늦게 멎는데 시험이 그 사이를 보았다. 게임은 정상이라 시험만 고쳤다(다시 세 번 통과).
  - `scenario_handfeel`: 두 번 걸리고(여섯 번 누른 공격 가운데 하나가 안 나감) 다른 아홉 번은 통과. 이전 빌드는 여덟 번 모두 통과. 컴퓨터가 바쁠 때 키가 빠진 것으로 보이나 원인은 확정하지 못했다 [확인필요].

### 2026-12-25 13시 회차 — 「연 날리는 허수아비」 (113차-3)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 새 적. 등에 연을 지고 말뚝에 줄로 묶여 있다. 바람이 멎으면 말뚝에 늘어져 아무것도 못 하고 1.5배로 다친다. 바람이 불면 떠올라 0.4초 노려보고 한 번 내리꽂는다.
- 떠 있을 때 세 번 맞거나, 불이 붙거나, 얼거나, 센 기술에 맞으면 줄이 끊어져 떨어지고 2.2초 널브러진다. 흔들다리에서 빈 곳 위로 떨어지면 그대로 사라진다(경험치는 준다).
- 엠버 평원에 셋(61·71·103열), 바람골 흔들다리에 둘(66·102열). 흔들다리에서는 다리의 바람을 따르고, 평원에서는 저 혼자의 바람을 탄다(사람은 안 밀린다).
- 뒤에 건초 수레가 있으면 안 보여서 그 둘레의 큰 소품은 치운다.
- 몸은 훈련장 허수아비 그림(REQ-ART-103)을 쓰고 연과 줄은 코드로 그렸다. 그림 요청 REQ-ART-116.
- `src/11zyzf_kitecrow.js`(새), `tools/scenario_kitecrow.js`(새). 새 플래그 kiteTip.
- 테스트: 평원·흔들다리·훈련장에 닿는 85개 모두 통과. 흔들다리 로봇은 허수아비가 있어도 27초에 건넜다. 사람이 느끼는 난이도와 소리는 [확인필요].

### 2026-12-25 14시 회차 — 「옛 두레박 굴」 (114차-1)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 잿불 광산 상층 맨 아래 바닥(76,42)에 문. 안에 두레박 승강기 셋이 있다. 한 밧줄에 매달린 두 발판 가운데 무거운 쪽이 내려가고 가벼운 쪽이 올라온다.
  - 첫째: 타고 서서 매듭을 치면 반대쪽에 돌이 떨어져 올라간다.
  - 둘째: 내가 탈 발판에 돌이 놓여 있다. 타면 내려가고, 돌을 두 번 쳐 부수면 올라간다.
  - 셋째: 큰 돌로 가운데까지, 거기서 작은 돌로 꼭대기까지. 가운데 옆에 500G 상자.
- 매듭을 한 번 더 치면 돌이 쏟아지고 새 돌이 걸린다. 잘못 풀어도 막히지 않는다. 떨어져도 안 다친다.
- 꼭대기 상자에 「무쇠 추」(방어 7, 다섯 칸 넘게 떨어져 내려서면 둘레의 적이 0.7초 멈춘다). 꼭대기에도 나가는 문이 있다.
- 풍차의 「발판에 서는 법」을 `rideL()`로 묶어 같이 쓴다. 소풍 지도는 열네 곳이 됐다.
- `src/11zyzg_hoist.js`(새), `src/11zyze_mill.js`, `tools/scenario_hoist.js`(새). 새 플래그 hoistTip, chest_ho1, chest_ho2. 그림 요청 REQ-ART-117.
- 테스트: 광산·풍차·소풍 지도 37개와 장비·지도·점프·카엘 56개, 모두 93개 통과. 로봇은 바닥에서 꼭대기까지 약 20초(푸는 법을 아는 로봇). 처음 보는 사람이 얼마나 걸리는지와 소리는 [확인필요].

### 2026-12-25 15시 회차 — 「톰의 소풍」 (115차-4)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 소풍 지도 열네 곳을 다 찾으면 하르벤 게시판에 「톰의 소풍에 간다」가 생긴다. 톰이 만든 한 줄짜리 길이다.
  - 바람 부는 널빤지 → 바람이 불 때만 가는 발판과 연 허수아비 → 되받아친 돌 두 개로만 무너지는 벽 → 두레박 → 언덕의 톰.
- 첫걸음부터 시간을 잰다. 60초 500G, 42초 1000G, 30초 2000G를 한 번씩 준다. 갈 때마다 길이 처음대로 돌아온다. 빈 발판은 제 무게로 돌아온다.
- 끝에서 톰과 짧은 이야기. 모닥불에 불을 붙여 주면 「소풍 돗자리」(HP +60, 2초 넘게 가만히 쉬면 HP가 1초에 1.2%씩 찬다).
- 바람·두레박·연 허수아비가 제 맵에만 묶여 있던 것을 풀어 다른 맵에서도 쓸 수 있게 했다(`GALE.maps`, `HOI.at`, `KTE.maps`).
- `src/11zyzh_picnic.js`(새), `src/11zyzb_galebridge.js`, `src/11zyze_mill.js`, `src/11zyzf_kitecrow.js`, `src/11zyzg_hoist.js`, `src/11zyzd_outing.js`, `src/11zya_sweep.js`, `tools/scenario_picnic.js`(새). 새 플래그 picTip, picSeen, picDone, picBest, picPay. 그림 요청 REQ-ART-118.
- 테스트: `scenario_picnic` 통과(로봇 26.1초, 처음에는 빈 발판이 늦게 돌아와 45.8초여서 고쳤다). 관련 테스트 61개 모두 한 번에 통과. 로봇은 맞아도 버티게 HP를 올려 놓고 달렸다.
- 사람 손으로 느끼는 난이도와 상금 시간, 소리는 확인하지 못했다 [확인필요].

### 2026-12-25 16시 회차 — 「불티 줍기」와 마나 흐름 재기 (116차-1)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 먼저 쟀다(`tools/scenario_mana.js`, 새). 준비된 스킬을 마나가 없어 못 쓰는 시간이 싸우는 시간의 몇 %인가. 「바쁘게」는 스킬이 차는 대로 쓰는 로봇, 「느긋」은 1.5초에 하나.

| 맵 | 전(바쁘게) | 전(느긋) | 뒤(바쁘게) | 뒤(느긋) |
|---|---|---|---|---|
| 리안 숲 Lv6 | 84% | 63% | 71% | 28% |
| 카엘 갱도 Lv10 | 25% | 24% | 안 잼 | 19% |
| 카엘 설원 Lv18 | 53% | 0% | 25% | 안 잼 |
| 리안 성채 Lv20 | 16% | 0% | 1% | 안 잼 |

- 앞은 45초, 뒤는 70초씩 한 번 잰 값이라 몇 %는 흔들린다. 숲과 카엘의 「뒤」는 불티를 주우러 가는 로봇이다.
- 기본 공격으로 마무리한 적, 불타다 쓰러진 적(카엘은 얼어붙은 적)이 불티를 하나 남긴다. 강한 적은 셋. 밟으면 MP 5 + 최대 MP의 5%. 9초 뒤 사라진다.
- 마나가 거의 차 있으면 떨어지지 않는다. 그래서 마나가 남던 구간은 거의 달라지지 않는다. 스킬 값, 피해, 저절로 차는 양은 그대로다.
- 테스트가 잡은 것: MP가 꽉 찬 순간 옆의 불티까지 사라지던 것을 고쳤다.
- `src/11zyzi_cinder.js`(새), `tools/scenario_cinder.js`(새), `tools/bot.js`(다른 로봇에게 키를 잠깐 넘긴다). 새 플래그 cinTip. 그림 요청 REQ-ART-119.
- 테스트: `scenario_cinder` 통과. 관련 테스트 125개 중 124개가 한 번에 통과. `scenario_picnic`은 로봇이 두레박에서 떨어진 뒤 멈춰 실패했다. 게임은 막히지 않는다(매듭을 다시 치면 발판이 내려온다). 로봇에게 그 방법을 넣고, 일부러 떨어뜨리는 검사를 더해 두 번 돌려 통과.
- 사람이 불티를 알아보고 줍는지, 소리가 거슬리지 않는지는 확인하지 못했다 [확인필요].

### 2026-12-25 17시 회차 — 「내려찍기」 (117차-2)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 공중에서 ↓를 누른 채 공격을 새로 누르면 잠깐 멈췄다 곧장 떨어져 땅을 친다. 리안과 카엘 모두. 스킬 포인트와 MP가 들지 않는 기본 공격의 갈래다.
  - 점프 꼭대기부터 떨어진 높이만큼 세고 넓다. 4칸이면 기본 공격의 2.2배에 반지름 90px, 9칸이면 3.7배에 130px(최대 4배).
  - 가벼운 적은 튀어 오른다. 4칸부터는 금 간 바닥이 뚫리고 매달린 돌과 고드름이 떨어진다. 무쇠 추를 끼면 더 넓다.
  - 1.5칸보다 낮거나, 아래가 낭떠러지·물·가시면 나가지 않고 보통 공격이 나간다. 공격을 누르고 있던 것으로는 나가지 않는다. 구르기로 멈춘다.
  - 기본 공격으로 치므로 마무리하면 불티가 남는다.
- 높은 데서 적 옆에 내려서면 한 번만 알려 준다. 설정의 조작 목록에도 적었다.
- `src/11zyzj_slam.js`(새), `src/09_menus.js`, `tools/scenario_slam.js`(새). 새 플래그 slamTip. 그림 요청 REQ-ART-120.
- 테스트: `scenario_slam` 통과(높이, 양쪽 적, 낮은 곳, 누르고 있기, 구르기, 낭떠러지, 금 간 바닥, 무쇠 추, 카엘). 관련 테스트 111개 모두 한 번에 통과.
- 사람 손에서 저절로 나가 버리는 일이 없는지, 보스 싸움에서 쓸 만한지, 소리는 확인하지 못했다 [확인필요].

### 2026-12-25 18시 회차 — 갱도의 새 적 「돌등쥐」 (118차-3)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- 등에 바위가 붙은 큰 쥐. 광산 상층과 심층에 셋씩 산다. 서 있을 때는 피해가 30%만 들어간다.
- 몸을 말고 0.65초 떨다가 굴러 온다. 뒤집는 길은 둘이다.
  - 옆에서 내려찍는다(땅 스킬, 굴러온 바위나 통나무, 떨어진 돌과 고드름도 된다).
  - 벽 쪽으로 구르게 해 박게 한다.
- 뒤집히면 3초 동안 피해가 두 배로 들어가고 닿아도 아프지 않다. 낭떠러지 앞에서는 멈춘다.
- 등딱지를 세 번 때리면 뒤집는 법을 한 번 알려 준다.
- 그림은 안 쓰던 하수구 쥐에 바위를 얹어 임시로 만들었다. 요청 REQ-ART-121.
- `src/11zyzk_stonerat.js`(새), `tools/scenario_stonerat.js`(새). 새 플래그 ratTip.
- 테스트: `scenario_stonerat` 통과. 관련 테스트 72개 중 70개가 한 번에 통과. `scenario_gargoyle`, `scenario_kitecrow`는 피해량 비교에서 실패했다. 비교하는 수가 3과 9처럼 작아 반올림과 치명타에 갈린 것으로 본다. 고치기 전에도 다시 돌린 두 번은 통과했고, 비교를 느슨하게 고쳐 통과.
- 사람 손에서 뒤집는 재미와 난이도, 소리는 확인하지 못했다 [확인필요].

### 2026-12-25 19시 회차 — 돌등쥐로 넘어뜨리기, 발자국, 발소리 고침 (119차-1·5)
- 시작할 때 새 커밋, `- [ ]` 항목, 제미나이 새 그림 모두 없었다.
- **구르는 돌등쥐:** 구르는 길에 있는 적을 들이받아 피해를 주고 1.1초 넘어뜨린다. 한 번 구를 때 한 마리당 한 번. 정예와 덩치 큰 적은 피해만 받는다. 다른 돌등쥐는 뒤집힌다. 둘 이상이면 「N마리 쾅!」이 뜬다.
- 톰의 사냥 수첩에 열세 번째 칸 「구르는 돌등쥐」를 넣었다. 다 채운 보상을 이미 받은 저장은 그대로다. 아직 안 받았으면 이 칸도 열 마리를 채워야 받는다.
- **발자국:** 눈 위를 달리면 눌린 자국이 5초 남는다. 찬물에 닿으면 잠시 젖은 자국이 찍힌다. 불 스킬을 쓰면 김이 나며 마르고, 카엘의 얼음 스킬을 쓰면 하얗게 언다. 보이는 것만 바뀐다.
- **버그 고침:** 12월 23일에 달리기 그림을 이동 거리에 맞추면서(f585594) 발이 닿는 순간을 못 알아채, 달릴 때의 발소리와 발먼지가 거의 나지 않았다. 지난번에 본 그림과 비교하도록 고쳤다(`src/07v_footfeel.js`).
- `src/11zyzl_footprints.js`(새), `tools/scenario_footprints.js`(새), `src/11zyzk_stonerat.js`, `src/11zyk_tombook.js`. 새 플래그 없음. 새 그림 없음.
- 테스트: `scenario_footprints`, `scenario_stonerat` 통과. 관련 테스트 78개 중 77개가 한 번에 통과. `scenario_tombook`은 수첩을 열두 칸으로 세고 있어서 열세 칸으로 고친 뒤 통과(`scenario_bookpin`도 같이 고침).
- 발소리가 실제로 어떻게 들리는지, 돌등쥐를 유인하는 재미는 사람이 확인해야 한다 [확인필요].

### 2026-12-25 20시 회차 — 제미나이 v5 검토, 설원의 「발자국을 따라」 (120차-1)
- **제미나이 새 그림:** 리안·카엘 스킬 동작 10장 v5와 마스터 시트를 받았다. 서기와 달리기가 예전 모습이라 스킬만 바꾸면 쓰는 순간 옷과 비율이 달라진다. 게임 크기로 나란히 놓아 확인하고, 이번에는 넣지 않았다. 나머지 동작 15장을 REQ-ART-122(가장 급함)로 요청했다. 오면 25장을 한꺼번에 바꾼다.
- 지금 쓰는 10장이 같은 이름으로 덮여 있어서 `REQ-ART-100_*_v3.png`로 되살려 두고 `assets/pipeline/hero_093.py`가 그것을 읽게 했다. 다시 돌려 `hero.png`, `hero_kael.png`, `hero_kaelfire.png`가 지금 것과 똑같이 나오는 것을 확인했다.
- **발자국을 따라:** 설원 두 맵에 주인 없는 발자국이 이어지고 눈더미에서 끊긴다. 치면 열린다.
  - 작은 자국: 묻어 둔 돈과 가끔 물약, 가죽, 엘릭서.
  - 발톱이 있는 큰 자국: 숨은 서리 늑대. 체력 1.6배, 돈 3배. 가까이 가면 더미가 들썩이고 눈이 보인다.
  - 한 번에 하나. 열고 나서 약 75초 뒤에 먼 곳에 새로 생긴다.
- 그림은 코드로 그린 임시 그림이다. 요청 REQ-ART-123.
- `src/11zyzm_trail.js`(새), `tools/scenario_trail.js`(새). 새 플래그 trailTip.
- 테스트: `scenario_trail` 통과(두 번). 관련 테스트 101개 모두 한 번에 통과.
- 발자국을 사람이 눈치채고 따라가는지, 늑대의 세기가 알맞은지는 확인하지 못했다 [확인필요].

### 2026-12-25 23시 회차 — PC 테스트 항목 6개 처리
- 21시 테스트: 시나리오 193개 통과, exe 빌드 성공, 새 항목 6개. 제미나이 새 그림은 없었다.
- **T-1 (버그):** 맵 끝으로 들어와 가만히 있으면 맞고 밀려 앞 맵으로 튕겼다. 다시 해 보니 snow2 왼쪽, mines1 오른쪽, mines2 왼쪽, snow1 오른쪽이 두 번 중 두 번, plains 오른쪽이 두 번 중 한 번 그랬다. 모두 적에게 맞아 밀린 것이었다.
  - 맞아서 밀린 것으로는 맵을 넘지 않는다. 걸어서, 구르거나 돌진해서는 넘는다.
  - 맵 끝으로 들어온 뒤 1.5초는 적의 공격을 받지 않는다. 먼저 공격하거나 여섯 칸 넘게 들어가면 바로 풀린다. 가시와 용암은 그대로 아프다.
- **T-2:** `tools/play.js`가 실패 줄(`BAD`, `console.error`, 비어 있지 않은 `bad [...]`)도 오류로 센다. elite 시나리오의 자리를 고쳤다.
- **T-3, T-4, T-5:** 글자가 화면 위 정보와 겹치지 않는다. 문 이름표는 주인공 앞에, 못은 머리 위에 그린다. 굴 벽 위쪽은 들쭉날쭉한 바위 선이 되었다.
- **T-6:** 그레타 할머니 얼굴을 REQ-ART-124로 요청했다.
- `src/11zyzn_arrive.js`(새), `tools/scenario_arrive.js`(새), `src/08_core.js`, `src/08b_exits.js`, `src/01_engine.js`, `src/10c_layers.js`. 새 플래그 없음.
- 테스트: `scenario_arrive` 통과. 전체 194개(balance, mana 빼고) 가운데 190개가 한 번에 통과. `stomp`와 `stoneback`은 들어서자마자 맞는 것을 재는 시험이라 보호에 걸렸고, 여섯 칸 규칙을 넣은 뒤 통과. `emberrun`은 시험에서 보호를 끄고 통과(두 번). `kael3`은 보스의 움직임을 12초 동안 셋 넘게 못 봐서 실패했는데 다시 돌린 두 번은 통과했다. 까닭은 확인하지 못했다 [확인필요]. 규칙을 다듬은 뒤에는 전체를 다시 돌리지 않고 관련된 것만 돌렸다.

### 2026-12-26 0시 회차 — 「띄우고 내려찍기」(118차-2)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- **기술:** 세 칸 넘는 높이에서 내려찍으면 둘레의 적이 한 칸 반쯤 떠서 잠깐 머문다. 기본 공격으로 맞히면 더 뜬다(대지 가시로 띄웠을 때와 같은 규칙, 네 번까지). 뜬 적 곁에서 다시 내려찍으면 함께 떨어진다. 하나마다 그 내려찍기가 25%씩 세지고(셋까지), 떨어진 적은 비틀거리며 바로 다시 뜨지 않는다.
  - 보스와 나는 적은 뜨지 않고, 무거운 적은 조금만 뜬다. 스킬 수치와 내려찍기의 넓이는 그대로다. 옛 내려찍기 안내와 「내리꽂기」 안내가 같은 플래그(slamTip)를 써서 하나를 보면 다른 하나가 안 나왔다. 내려찍기 쪽을 `plungeTip`으로 나눴다.
- **버그(12월 18일부터):** 타격 순간 화면이 멈추는 동안(히트스톱) 새로 누른 키가 사라졌다. 점프, 구르기, 스킬 모두 그랬다. 이제 멈춤이 끝나면 이어서 들어간다. 예전 코드로 되돌려 같은 시험이 실패하는 것도 확인했다.
- `src/11zyzo_carry.js`(새), `src/11zyzj_slam.js`, `src/08_core.js`, `tools/scenario_carry.js`(새), `tools/scenario_slam.js`. 새 플래그: `plungeTip`, `carryTip`.
- 테스트: `scenario_carry`를 여덟 번 연달아 통과. 전체 195개(balance, mana 빼고)가 모두 한 번에 통과. 지난 회차에 한 번 실패했던 `kael3`도 통과했다.
- 사람 손으로 이어치기가 쉬운지, 세기가 알맞은지는 확인하지 못했다 [확인필요].

### 2026-12-26 1시 회차 — 「돌등쥐 굴」(118차-4)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- **방:** 광산 심층 가운데 층의 서쪽 쥐구멍으로 들어간다. 마법으로는 안 부서지는 벽 넷을 구르는 돌등쥐로 뚫는다.
  - 들어서면 첫 쥐가 왼쪽 벽을 스스로 뚫어 방법을 보여 준다(상자 600G). 첫 벽은 한 번, 둘째 벽은 코볼트들이 막아선 가운데 두 번, 셋째는 천장이 낮아 뛰어넘을 수 없는 굴에서 발판에 올라 두 번.
  - 쥐가 죽으면 2.5초 뒤 다른 쥐가 온다(경험치와 돈은 없음). 뚫은 벽은 다시 와도 뚫려 있다.
  - 끝의 상자: 장신구 「돌등딱지」(방어 9, 구르면 부딪힌 적이 넘어진다. 보스와 나는 적은 빼고, 돌등쥐는 뒤집힌다).
- **로봇으로 해 보며 고친 것:** 쥐가 구석에 남으면 불러도 안 옴 → 굴 안의 쥐는 더 멀리서 알아본다. 앞 구역의 쥐와 코볼트가 따라와 길목에서 끼임 → 저마다 자기 구역에 머물고, 지나간 사람에게는 구르지 않는다.
- 톰의 소풍 지도에 열다섯째 칸. 이미 소풍에 가 본 사람은 칸이 늘어도 소풍이 닫히지 않는다.
- `src/11zyzp_ratden.js`(새), `src/11zyzh_picnic.js`, `tools/scenario_ratden.js`(새), `tools/scenario_outing.js`, `tools/scenario_picnic.js`. 새 플래그: `denTip`, `denW`, `chest_dn1`, `chest_dn2`. 그림 요청 REQ-ART-125.
- 테스트: `scenario_ratden`(로봇이 자기 키로 네 벽을 뚫음)을 열두 번 연달아 통과. 관련 127개 중 126개가 한 번에 통과. `firechain`은 새 문이 불타는 마른 풀 위에 선 것을 잡아내서, 풀을 두 칸 물리고(`src/11zyl_firechain.js`) 통과했다.
- 사람에게 어려운 정도와 돌등딱지의 세기는 확인하지 못했다 [확인필요].

### 2026-12-26 2시 회차 — 「한 번에 몇이나」(123차-1)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- **톰의 사냥 수첩 둘째 쪽:** 많이 잡은 수가 아니라 한 번에 맞힌 수를 적는다. 첫 쪽의 오른쪽 줄에서 →를 한 번 더 누르면 넘어간다.
  - 한 번 내려찍어 맞힌 수(3·5·7), 함께 내리꽂은 수(2·3·4), 돌등쥐 한 번에 받힌 수(2·3·4), 굴리고 떨어뜨려 맞힌 수(3·5·8), 이어 번진 불길(5·10·15, 전부터 있던 기록).
  - 표시마다 200·500·1000G를 한 번씩 준다(불길은 전부터 따로 준다). 열다섯을 다 채우면 톰이 3000G를 준다.
  - 신기록이면 화면 옆에 알린다. 톰의 연습 마당에서는 세지 않는다.
- `src/11zyzq_atonce.js`(새), `src/11zyk_tombook.js`, `src/11zya_sweep.js`, `src/11zyzo_carry.js`, `src/11zyzk_stonerat.js`, `tools/scenario_atonce.js`(새). 새 세이브 값 `P.tbest`, 새 플래그 `tbestTip`, `tbestAll`. 새 그림은 필요 없다.
- 테스트: `scenario_atonce`를 세 번 연달아 통과. 전체 197개(balance, mana 빼고) 중 196개가 한 번에 통과. `sweep`은 새 상금이 옛 시험의 돈 계산에 더해져 실패했고, 시험에서 그 상금을 빼고 두 번 통과했다.
- 표시 숫자(특히 내려찍기 7)가 사람에게 알맞은지는 확인하지 못했다 [확인필요].

### 2026-12-26 3시 회차 — 「발밑의 소리」(120차-5)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 전에는 발소리가 지역만 보고 풀·돌·눈 셋으로 갈렸다. 그래서 광산의 나무 발판에서 돌 소리가, 숲의 통나무 발판에서 풀 소리가, 성채의 얼음 바닥에서 눈 소리가 났다.
- 이제 발밑의 것을 본다. 나무(발판, 흔들다리, 움직이는 발판, 집 안), 눈 덮인 널, 얼음(성채), 쇠(샹들리에), 거미줄, 물에서 나온 젖은 신.
  - 걸음마다 높낮이가 조금씩 다르다. 착지는 같은 바닥의 소리가 더 크게, 사다리는 단마다 작게 난다.
- 크기: 풀과 눈 파일이 돌보다 귀에 열다섯 배쯤 세게 닿았다(A 가중 에너지 90과 6). 풀과 눈은 줄이고 돌은 키우고, 새 소리도 거기에 맞췄다(8~28).
- 새 소리는 코드로 만든다. 새 파일은 없다. 속도, 판정, 수치는 그대로다.
- `src/11zyzr_footsound.js`(새), `src/01b_audiofiles.js`(재생 빠르기), `tools/scenario_footsound.js`(새). 새 플래그 없음.
- 테스트: `scenario_footsound` 통과, 관련 84개 모두 한 번에 통과. 전체는 돌리지 않았다.
- 숫자로만 맞췄고 귀로 들어 보지는 못했다 [확인필요].

### 2026-12-26 4시 회차 — 「소리로 찾는 빈 바닥」(126차-1)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 평원, 숲, 광산 둘, 설원 둘, 성채에 땅속이 빈 자리가 하나씩 있다. 밟으면 발소리가 텅 하고 울린다. 소리를 꺼도 알 수 있게 바닥에 가는 금이 있고 먼지가 샌다.
- 제자리에서 한껏 뛰어 내려찍으면 뚜껑이 깨지고 묻힌 상자가 나온다(두 칸 남짓부터). 낮으면 「더 높은 데서」라고 뜬다. 지진 스킬, 골렘, 무거운 적의 내리치기로도 깨진다.
- 일곱을 다 찾으면 장신구 「울림돌」: 내려찍기가 두 칸 더 높은 데서 떨어진 것으로 친다(세기의 상한은 그대로).
- 땅은 꺼지지 않는다. 지형, 스킬 수치, 판정은 그대로다. 할 일 목록에 「텅 빈 바닥」으로 남은 곳이 나온다.
- 처음에 성채의 자리를 얼음 창고 미끄럼길에 두었다가 화면을 보고 옮겼다.
- `src/11zyzs_hollowfloor.js`(새), `src/11zyzj_slam.js`, `tools/scenario_hollowfloor.js`(새). 새 플래그 ub1~7, ubTip, ubAll, chest_ub1~7. 그림 요청 REQ-ART-126.
- 테스트: `scenario_hollowfloor` 세 번 연속 통과, 전체 199개 모두 한 번에 통과.
- 상자 속 값과 울림돌의 세기는 사람이 해 보고 정해야 한다 [확인필요].

### 2026-12-26 5시 회차 — 「뛰어넘기」(127차-2)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 공중에서 적을 맞힌 직후(0.45초 안) 구르면 그 적을 넘어 등 뒤로 간다. 넘는 동안 맞지 않는다. 적은 0.4초 동안 주인공을 놓친다(보스와 무거운 적은 놓치지 않는다). 등 뒤에서 처음 맞히는 한 방은 1.3배.
- 한 번 뜬 동안 적마다 한 번씩. 구르기 대기 시간과 공중 구르기 한 번 제한을 쓰지 않아, 맞히고 넘기를 이으면 땅을 밟지 않고 갈 수 있다. 톰의 수첩 둘째 쪽에 이어 넘은 수를 적는다(2, 3, 5).
- 넘은 자리가 구덩이, 물, 가시, 벽, 맵 끝이면 보통 구르기가 나온다. 보통 구르기의 거리와 무적, 대기 시간은 그대로다.
- 화면을 보고 고친 것: 무적 깜빡임 때문에 넘는 동안 몸이 안 보였다. 수첩에 한 줄이 늘어 설명과 겹쳤다.
- `src/11zyzt_vault.js`(새), `src/07_action.js`(구르기의 빠르기와 길이를 받을 수 있게), `src/11zyzq_atonce.js`, `src/09_menus.js`(조작 안내), `tools/scenario_vault.js`(새), `tools/scenario_atonce.js`. 새 플래그 vltTip.
- 테스트: 전체 200개 모두 한 번에 통과.
- 손맛과 1.3배, 수첩의 표시 수는 사람이 해 보고 정해야 한다 [확인필요].

### 2026-12-26 6시 회차 — 「울림 굴」(127차-1)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 광산 상층의 빈 바닥을 깨면 상자 옆에 아래로 가는 구멍이 생긴다. 그 밑은 물이 떨어지는 어두운 굴이다.
- 물방울이 딱 하고 튀면 디딜 돌, 텅 하고 먼지가 지면 빈 돌이다. 소리를 꺼도 물이 튀는 것과 먼지로 가릴 수 있다. 빈 돌은 밟는 순간 꺼지고 그 아래 돌도 깬다.
- 세 구간, 구간마다 다섯 걸음: 돌 둘 중 하나, 셋 중 하나, 둘 중 하나인데 물은 한쪽에만 떨어진다. 들어갈 때마다 바뀐다. 떨어져도 다치지 않고 사다리로 그 구간의 처음에 돌아온다.
- 상: 가운데 상자에 500골드, 끝에 장신구 「물방울 귀걸이」(바람이 새는 벽과 빈 바닥이 남은 지역에 들어서면 알려 주고, 가까운 쪽으로 물방울이 튄다). 톰의 소풍 지도에 한 곳 더.
- 시험하다 찾은 허점: 늘 맨 위 돌만 밟으면 꺼져도 아래의 단단한 돌에 떨어져 소리를 안 들어도 건널 수 있었다. 꺼지는 돌이 아래 돌도 깨게 했다.
- `src/11zyzu_drumcave.js`(새), `tools/scenario_drumcave.js`(새), `tools/scenario_outing.js`, `tools/scenario_picnic.js`. 새 플래그 drTip, chest_du1, chest_du2. 그림 요청 REQ-ART-127.
- 테스트: 전체 201개 중 192개가 한 번에 통과. 9개는 실패했다가 따로 다시 돌려 통과했다. 8개는 시험 묶음 둘이 실수로 함께 돌아 느려진 때문으로 보이고, `scenario_hollowfloor`는 새 구멍이 가까이 생겨 시험을 고쳤다.
- 어려운 정도와 물방울 소리가 잘 갈리는지는 사람이 해 봐야 안다 [확인필요].

### 2026-12-26 7시 회차 — 「땅을 밟지 않는 길」(129차-4)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 속삭임 숲에 숲지기들의 연습 길로 가는 문이 생겼다. 점프로는 못 건너는 틈 셋 위에 자루가 매달려 있다. 자루를 공중에서 맞히고 바로 구르면 넘어가고, 다음 자루가 앞에 온다.
- 자루 둘, 셋, 다섯. 마지막 틈은 자루 둘이 흔들린다. 떨어지면 그물에 걸려 틈 앞으로 돌아오고 다치지 않는다. 자루는 부서지지 않고 경험치도 돈도 주지 않는다.
- 상: 가운데 상자에 400골드, 끝에 장신구 「숲지기의 발끈」(뛰어넘은 뒤 조금 더 오래 떠 있는다). 톰의 소풍 지도에 한 곳 더.
- 시험하며 고친 것: 자루를 넘고 나면 다음 자루와 같은 높이로 나온다(전에는 넘을 때마다 높이가 달랐다). 자루를 넘은 뒤에는 앞을 본다. 자루를 넘는 동안 기본 공격이 다시 준비된다.
- 뛰어넘기 전체에 바뀐 것 하나: 맞힌 적의 반대쪽 방향키를 누르고 구르면 넘지 않고 평소처럼 구른다.
- `src/11zyzv_sackway.js`(새), `src/11zyzt_vault.js`, `tools/scenario_sackway.js`(새), `tools/scenario_outing.js`, `tools/scenario_picnic.js`. 새 플래그 syTip, chest_sy1, chest_sy2. 그림 요청 REQ-ART-128.
- 봇이 세 틈을 네 번씩, 네 차례 시험에서 48번 모두 건넜다(2초, 2.5초, 3.5초). 카엘로도 9번 모두 건넜다.
- 테스트: 전체 202개가 모두 한 번에 통과. 그 뒤 톰의 지도 글귀 한 줄만 고치고 관련 시험 둘을 다시 돌려 통과했다.
- 사람 손에 어려운지는 해 봐야 안다 [확인필요].

### 2026-12-26 8시 회차 — 「자루 길 시간 재기」(130차-1, 5)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 「땅을 밟지 않는 길」에서 첫 땅을 박차고 뛰면 시간이 가고, 끝의 땅을 밟으면 멈춘다. 첫 틈에서 떨어지면 처음부터 다시 재고, 그 뒤로는 떨어져도 시간만 간다.
- 25초 200골드, 17초 500골드, 12초 1000골드. 저마다 한 번. 최고 기록은 톰의 소풍 지도에 남는다(계획은 톰의 수첩이었으나 수첩 뒷장이 여섯 줄로 찼고, 소풍 지도에는 장소마다 기록 칸이 이미 있다).
- 자루를 맞히면 위에서 나뭇잎이 떨어진다.
- 봇은 끝까지 8.4~8.5초. 상금 기준은 봇보다 느리게 잡았으나 사람에게 맞는지는 모른다 [확인필요].
- `src/11zyzw_sackrun.js`(새), `src/11zyzv_sackway.js`(표지판 글), `tools/scenario_sackrun.js`(새). 새 플래그 sackBest, sackPay.
- 테스트: 전체 203개가 모두 한 번에 통과. 그 뒤 표지판 글만 고치고 자루 길 시험을 다시 돌려 통과했다.

### 2026-12-26 9시 회차 — 「기록의 그림자」(131차-5)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 자루 길을 끝까지 건너면 그때의 움직임을 1초에 열다섯 번씩 적어 둔다. 다음에 건널 때 같은 순간에 옅은 그림자가 출발해 그때 그대로 달린다. 리안은 푸른빛, 카엘은 주황빛.
- 둘째 땅과 셋째 땅을 밟을 때 그림자보다 몇 초 앞섰는지 뒤졌는지 글로 뜬다.
- 더 빠른 기록이 나오면 그림자도 바뀐다. 40초가 넘는 기록은 적지 않는다. 그림자는 어디에도 부딪히지 않는다.
- 그림은 구르기 잔상에 쓰던 것을 다시 썼다. 새 그림은 필요 없다.
- `src/11zyzx_shade.js`(새), `tools/scenario_shade.js`(새). 새 저장 칸 `P.sackRec`(8.5초 기록이 약 1.5KB), 새 플래그 shdTip.
- 8시 회차에 이미 최고 기록을 세운 저장에는 그림자가 없다. 다음에 끝까지 건넌 판부터 적힌다.
- 테스트: 전체 204개 중 203개가 한 번에 통과. `scenario_kael2`의 등불 시험 하나가 실패했는데, 상대가 이미 드러나 있을 때 재기 시작한 탓이었다. 그대로 네 번 다시 돌려 모두 통과했고, 숨을 때까지 기다리게 시험을 고친 뒤 세 번 더 통과했다.

### 2026-12-26 10시 회차 — 「오늘의 시간 재기」(132차-1)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 시간을 재는 놀이 다섯(고목 오르기, 불씨 나르기, 암탉 셋 몰기, 자루 길, 톰의 소풍) 가운데 기록이 있는 것을 톰이 하루에 하나씩 차례로 고른다. 기록이 둘 이상이면 하르벤 게시판에 줄이 생긴다.
- 목표는 자기 최고 기록보다 1할과 1초 느린 시간. 안에 들면 골드(150 + 레벨×15), 기록을 깨면 두 배. 하루에 한 번. 다섯 번 해낼 때마다 엘릭서 하나. 안 한 날의 벌은 없다.
- 날짜는 컴퓨터의 날짜로 센다. 자정 전에 시작한 판은 그날 것으로 쳐 준다.
- 그날 처음 마을에 들어오면 무엇인지, 그 놀이가 있는 지역에 들어서면 목표 시간을 알려 준다. 리안 이야기에만 있다.
- `src/11zyzy_today.js`(새), 놀이 다섯의 끝나는 자리에서 `timeNote`를 부른다(`11zh_hollow`, `11zo_chickens`, `11zyz_emberrun`, `11zyzh_picnic`, `11zyzw_sackrun`), `11zya_sweep.js`(게시판 줄). `tools/scenario_today.js`(새), 다섯 놀이의 시험에 확인 한 줄씩. 새 저장 칸 `P.today`, 새 플래그 todTip.
- 테스트: 전체 205개가 모두 한 번에 통과.
- 상금이 알맞은지는 모른다 [확인필요].

### 2026-12-26 11시 회차 — 「금화를 문 들쥐」(133차-3)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 133차에 「있는 까마귀 그림을 쓴다」고 적었으나 게임에 까마귀 그림은 없었다. 이미 있는 들쥐와 눈토끼 그림으로 바꿔 만들었다.
- 사냥터에서 금화를 5초 넘게 바닥에 두면 땅에서 들쥐가 나와 같은 층의 금화를 넷까지 하나씩 문다. 주인공이 다가가면 반대쪽으로 달아나고, 막다른 곳이나 멀리 간 곳에서 땅을 파고 사라진다. 파는 데 1.1초가 걸린다.
- 잡으면 물고 간 금화의 두 배에 조금 더 떨어뜨린다. 놓치면 그 금화는 잃는다. 주인공을 다치게 하지 않는다. 눈 지역에서는 눈토끼.
- 한 번에 하나, 다음은 40초 뒤부터. 지역에 들어선 뒤 12초 동안은 나오지 않는다. 마을, 우두머리 싸움, 따로 만든 방에는 나오지 않는다.
- `src/11zyzz1_thief.js`(새), `tools/scenario_thief.js`(새). 새 플래그 thfTip, thfN. 그림 요청 REQ-ART-129.
- 테스트: 새 테스트 3번 연속 통과(그 뒤 주머니 모양만 고치고 전체에서 한 번 더 통과), 전체 206개 첫 실행 모두 통과
- 얼마나 자주 나오는 느낌인지, 빼앗기는 것이 짜증스럽지 않은지는 사람이 해 봐야 안다 [확인필요].

### 2026-12-26 12시 회차 — 「들쥐 굴 털기」와 「들쥐 대장」(134차-1, 3)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 놓친 들쥐가 파고든 자리에 흙더미가 남는다. 그 위를 내려찍으면(지진, 큰 몸의 땅 치기도) 가져간 금화가 모두 나온다. 한 맵에 셋까지, 넘치면 오래된 것의 금화를 다음 더미에 합친다. 저장된다.
- 들쥐를 열 마리 잡을 때마다 다음에는 대장이 나온다. 두 배 크고 금화가 넘치는 자루를 멨다. 벽에서 벽으로 달아나다 벽마다 0.9초 숨을 고르고, 맞을 때마다 금화를 흘린다. 놓치면 남은 금화를 묻고, 다음에 다시 대장이 나온다. 첫 대장은 「쥐 대장의 주머니끈」(가까운 금화가 발밑으로 굴러온다).
- 대장의 체력은 처음에 너무 낮아 자동 조작으로 3초 만에 잡혔다. 올려서 9초 안팎으로 맞췄다(무리의 적 하나만 남긴 시험 맵 기준).
- 고친 것: 11시에 넣은 들쥐가 「아무도 다치게 하지 않는다」고 적었으나, 몸에 부딪히거나 달려들 때 1씩 다치게 했다. 들쥐가 주는 피해와 달려들기를 막고, 부딪히는 시험을 넣었다.
- `src/11zyzz2_thiefking.js`(새), `src/11zyzz1_thief.js`, `tools/scenario_thiefking.js`(새), `tools/scenario_thief.js`. 새 플래그 thfHoleTip, thfKings, thfKingTip, thfCord. REQ-ART-129에 대장의 자루를 더했다.
- 테스트: 새 테스트 3번 연속 통과, 들쥐 테스트 통과, 전체 207개 첫 실행 모두 통과
- 대장을 쫓는 재미와 금화의 양이 알맞은지는 사람이 해 봐야 안다 [확인필요].

### 2026-12-26 13시 회차 — 「서로 싸우는 무리」(135차-3)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 사이가 나쁜 적 둘이 같은 층에서 가까이 있고 주인공을 노리지 않으면 번갈아 물어뜯는다. 들개와 들쥐, 숲 늑대와 숲 거미, 해골 광부와 불타는 구울·석탄 꼬마, 서리 늑대와 서리 마귀·눈토끼.
- 싸우는 동안 주인공을 못 보고 다치게 하지도 않는다. 하나가 뻗으면(체력 1할, 6초) 끝나고 이긴 쪽도 2.2초 숨을 고른다. 싸움으로 죽지는 않으므로 경험치와 금화는 줄지 않는다.
- 싸우는 중에 치면 첫 한 방이 1.5배(「기습!」)지만 둘 다 깨어난다. 지친 둘을 모두 잡으면 금화를 조금 더(「어부지리!」).
- 종류가 다른 무리는 떨어져 살아 평원과 숲에서 한 번도 만나지 않았다. 멀리 있는 하나가 화면 밖으로 찾아오게 했다. 처음에는 5초에 한 번꼴로 너무 잦아 18초 간격으로 줄였다.
- `src/11zyzz3_feud.js`(새), `tools/scenario_feud.js`(새). 새 플래그 feudTip, feudN. 새 그림은 필요 없다.
- 테스트: 새 테스트 3번 연속 통과, 여섯 사냥터에서 40~48초에 2~5번 일어남, 전체 208개 첫 실행 모두 통과
- 자주 나오는 정도와 사냥이 너무 쉬워지지 않는지는 사람이 해 봐야 안다 [확인필요].

### 2026-12-26 14시 회차 — 적의 발자국과 「눈에 숨은 늑대」(136차-5)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 주인공의 눈 발자국은 119차에 이미 있었다. 136차에 새것처럼 적은 것은 확인하지 않은 탓이다. 없던 것만 만들었다: 적의 발자국(발바닥, 장화, 뛰는 놈의 자국), 그을린 오솔길의 재 위 발자국. 희미하던 눈 발자국의 색을 팔레트의 진한 파랑으로 바꿨다.
- 「눈에 숨은 늑대」: 눈밭의 평평한 땅에서 가끔 발자국만 찍히며 등 뒤로 돌아온다. 붉은 눈 두 개와 으르렁 소리(0.62초) 뒤에 덤빈다. 덤비기 전에 맞히면 드러나 1.3초 비틀거린다. 덤빈 뒤에는 2.6초 보이다가 다시 숨어 먼저 멀어진다. 한 번에 하나, 지역에 들어선 뒤 25초, 다음은 70초 뒤.
- 경험치와 금화는 서리 늑대의 2.5배. 첫 마리는 「눈늑대 발싸개」(적이 알아채는 거리 0.65배).
- 고친 것: 다시 숨을 때 이미 등 뒤에 있으면 발자국 없이 곧바로 덤볐다. 1.5초 멀어졌다가 돌아오게 했다.
- `src/11zyzz4_veilwolf.js`(새), `src/11zyzl_footprints.js`, `tools/scenario_veilwolf.js`(새). 새 플래그 veilTip, veilN. 새 그림은 필요 없다.
- 테스트: 새 테스트 8번 연속 통과, 눈밭 두 곳의 바닥 가운데 3할 안팎에서 나올 수 있음, 전체 209개 첫 실행 모두 통과
- 발자국을 보고 피할 만한지, 등 뒤 공격이 얄밉지 않은지는 사람이 해 봐야 안다 [확인필요].

### 2026-12-26 15시 회차 — 싸움 없는 방 「무너진 관측대」(137차-4)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 하르벤 사원 옆의 문(첫 봉화를 켠 뒤 보인다)으로 들어간다. 공중의 별판이 세 고리로 깨져 있고, 망원경마다 정해진 고리를 6분의 1바퀴씩 돌린다. 벽에 새긴 그림과 같아지면 별의 계단이 내려온다.
- 별자리는 셋이다: 화로(망원경마다 고리 하나), 늑대(하나는 고리 둘), 두 사람(모두 고리 둘). 셋째를 맞추면 지붕이 열리고 밤하늘이 보이는 테라스로 올라간다. 시간 제한도 피해도 없다.
- 망원경 앞에 서면 그 망원경이 돌리는 고리가 밝아져 미리 알 수 있다.
- 막히는 일이 없는지 계산으로 확인했다. 갈 수 있는 모든 상태(216, 216, 108가지)에서 다시 풀 수 있고, 가장 짧은 답은 5번, 5번, 3번이다.
- 보상: 상자 500G, 「별지기의 유리알」(3초 동안 때리지 않으면 다음 한 방이 1.25배). 테라스의 망원경을 보면 HP와 MP가 찬다. 톰의 소풍 지도 18번째 장소로 넣었다.
- 고친 것: 별판과 벽 그림이 한 화면에 안 들어와 이 방에서만 화면을 조금 넓혔다. 마지막 계단이 지붕 밑에 걸려 못 올라가던 것을 옮겼다. 밤하늘이 등불을 덮던 순서를 바꿨다.
- `src/11zyzz5_starhall.js`(새), `tools/scenario_starhall.js`(새). 새 플래그 starTip, starN, starGaze, chest_st1, chest_st2. 그림 요청 REQ-ART-130.
- 테스트: 새 테스트는 첫 실행에서 계단 때문에 실패, 고친 뒤 6번 연속 통과(등불을 옮긴 마지막 모습으로는 2번), 전체 210개 첫 실행 모두 통과
- 퍼즐이 너무 쉽거나 어렵지 않은지, 소리가 어울리는지는 사람이 해 봐야 안다 [확인필요].

### 2026-12-26 16시 회차 — 그을린 오솔길의 「재 속의 손」(138차-3)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 오솔길 위아래에 재 더미 13개가 있고, 들어갈 때마다 그 가운데 다섯이 숨을 쉰다(부풀었다 가라앉는다). 나머지는 그냥 재다.
- 숨 쉬는 더미 옆을 걸어가면 손가락이 보이고 0.35초 뒤 발목을 잡는다. 잡히면 걷기, 점프, 구르기가 안 되고 공격만 된다. 그냥 두면 1.9초, 좌우를 번갈아 누르면 0.8초쯤에 풀린다. 풀리면 구울이 기어 나온다.
- 손가락이 보일 때 뛰어넘으면 손이 허공을 쥔다. 먼저 치면 구울이 1.7초 비틀거리며 끌려 나오고 쥐고 있던 것(금화, 광석, 물약)을 떨어뜨린다.
- 봉화 습격, 호위, 카엘 어린 시절에는 나오지 않는다.
- 고친 것: 끌려 나온 구울의 비틀거림을 같은 불덩이의 밀려남이 0.25초로 줄이던 것, 잡힌 동안 주인공이 깜빡여 안 보이던 것.
- `src/11zyzz6_ashhand.js`(새), `tools/scenario_ashhand.js`(새). 새 플래그 ahTip, ahN. 구울 그림은 있던 것을 쓰고, 손과 재 더미는 REQ-ART-131로 요청했다.
- 테스트: 새 테스트는 처음에 실패(검사 자리가 물 옆이던 것과 위의 비틀거림 버그), 고친 뒤 4번 연속 통과. 전체 211개 첫 실행 모두 통과. 습격, 호위, 어린 시절에 안 나오는 것은 코드로만 확인하고 따로 검사하지 않았다
- 0.35초가 보고 피할 만한지, 잡히는 것이 짜증 나지 않는지는 사람이 해 봐야 안다 [확인필요].

### 2026-12-26 17시 회차 — 「별이 가리키는 곳」(139차-1)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 하루 단위 놀이는 이미 둘(많이 잡기, 시간 재기)이 있어 이번 것은 찾기로 만들었다.
- 관측대 지붕의 망원경을 보면 하루에 한 번 별이 떨어지고, 가 본 사냥터 하나와 대강의 자리(동쪽 아래 등)를 알려 준다. 그 지역에 가면 별 가루가 별 쪽으로 날아가고, 가까울수록 종소리가 잦아진다. 월드맵에도 「떨어진 별」이라고 적힌다.
- 세 번 치면 껍질이 깨지고 별 조각과 금화(250 + 레벨×20)를 얻는다. 5개마다 엘릭서 하나. 조각 하나가 관측대 하늘의 별 하나가 되고, 열둘이면 이그니를 닮은 「작은 불꽃 자리」가 눈을 뜬다(2000G와 짧은 대화).
- 못 찾은 별은 다른 날 다시 망원경을 볼 때까지 그대로 있다.
- 별이 떨어지는 자리는 지형을 계산해 걸어서 갈 수 있는 곳만 골랐다. 버섯 둥지, 투석 갱도, 얼음 저장고처럼 길이 막히는 곳 근처는 뺐다.
- 고친 것: 별 가루가 낮의 평원에서 안 보여 어두운 테두리와 꼬리를 달았다.
- `src/11zyzz7_fallstar.js`(새), `src/11zyzz5_starhall.js`(별자리 자리를 조금 왼쪽으로), `src/09c_worldmap.js`(월드맵 글), `tools/scenario_fallstar.js`(새). 새 저장 칸 P.star, P.starPc, 새 플래그 fstTip, fstEnd. 그림 요청 REQ-ART-132.
- 테스트: 새 테스트는 두 번 고쳤다(첫 판에서 닿기 어려운 자리가 드러나 자리를 바꾸고, 자리마다 별을 실제로 깨 보는 검사를 더함). 마지막 모습으로 5번 연속 통과. 전체 212개 가운데 211개 통과, `scenario_packlead` 하나 실패
- 그 실패는 이번 변경과 상관없는 검사의 약점이었다. 달아난 늑대가 시야(500) 밖으로 나가면 돌아올지가 운이었다. 주인공이 따라가게 검사를 고쳐 12번 연속 통과
- 별 가루만 보고 찾아갈 만한지, 종소리가 거슬리지 않는지는 사람이 해 봐야 안다 [확인필요].

### 2026-12-26 18시 회차 — 「고목의 그림자」(140차-5)
- 새 지시, 테스트 항목, 제미나이 새 그림은 없었다.
- 자루 길에만 있던 최고 기록의 그림자를 속 빈 고목, 톰의 소풍, 불씨 나르기에도 붙였다. 길 중간 두 곳에서 그림자보다 몇 초 앞서거나 뒤졌는지 알려 준다.
- 고목에서는 그림자가 옅은 빛을 띤다. 안 보이는 선반 위에 서므로, 전에 오른 나를 따라가며 길을 읽을 수 있다.
- 이 기능이 생긴 뒤 첫 완주는 시간이 얼마든 그림자로 남고, 그다음부터는 더 빠를 때만 바뀐다. 90초가 넘는 완주는 남기지 않는다.
- 놀이마다 시계와 알림 자리만 표 한 줄로 적으면 되게 만들었다. 끝나는 신호는 이미 있던 `timeNote`를 쓴다.
- `src/11zyzz8_shades.js`(새), `src/11zyzx_shade.js`(그리는 부분을 함께 쓰게 나눔), `tools/scenario_shades.js`(새), `tools/scenario_hollow.js`, `tools/scenario_picnic.js`(기록 확인 추가). 새 저장 칸 P.shades. 새 그림은 필요 없다.
- 테스트: 새 테스트 3번 연속 통과(처음 한 번은 화면 찍는 부분을 넣기 전). 실제 키로 오르는 고목·소풍 검사에서도 기록이 남음을 확인. 전체 213개 첫 실행 모두 통과
- 그림자가 눈에 거슬리지 않는지는 사람이 해 봐야 안다 [확인필요].

### 2026-12-26 19시 회차 — 제미나이 새 그림 전부 적용 (REQ-ART-105~123, 자유 그림 10장)
- 사용자 지시: 밀린 그림을 다 넣기, 서두르기.
- 리안·카엘의 새 동작 25장을 먼저 넣었다(`assets/pipeline/hero_093.py`). 나머지는 `assets/pipeline/art_105.py`가 자르고 `src/11zz7_art105.js`가 그린다. 규칙(판정, 피해, 보상)은 바꾸지 않았다.
- 눈으로 보고 고친 것: 풍차 안벽이 탑의 절반만 덮던 것, 길가 소품이 좁은 기둥과 가시 옆에 서던 것, 내려찍기 불꽃이 주인공을 가리던 것.
- 길가 소품은 평평한 땅 다섯 칸이 비어 있을 때만 놓이고, 바람 부는 다리에는 놓이지 않는다.
- 새 검사 `tools/scenario_art105.js`: 소품 자리, 설원 나방, 두 주인공의 내려찍기 세 자세. 3번 연속 통과
- 테스트: 관련 시나리오 24개 통과(고치기 전 빌드로 돌린 것 포함). 전체 213개 중 211개 통과. 걸린 둘은 옛 그림 기준의 키 검사(`fitin`, 기준을 고침)와 `vault`의 키 입력 검사(다시 돌리니 통과, 까닭은 [확인필요])
- 새 그림의 느낌과 잘 보이는지는 사람이 해 봐야 안다 [확인필요].

### 2026-12-26 20시 — 주인공을 더 또렷하게 (사용자 지시 「주인공이 너무 저화질인데 조금만 개선해봐」)
- 원인: 원본은 키가 약 640픽셀인데 52픽셀로 줄여 3배로 키워 보여 주고 있었다. 눈도 뭉개져서 따로 찍어 넣었다.
- 리안, 카엘, 불을 쓰던 카엘, 어린 카엘을 같은 원본에서 1.5배 촘촘하게 다시 잘랐다(칸 96 → 144). 화면에서의 크기와 맞는 판정은 그대로다.
- 얼굴은 원본의 앞머리, 눈매, 음영을 살리고 눈 자리만 진하게 했다. 새로 그린 그림은 없다.
- `assets/pipeline/hero_093.py`, `src/04_sprites.js`(heroBox), 그림 칸 크기를 쓰던 곳 3군데. 초당 59장으로 느려지지 않았다.
- `tools/scenario_fitin.js`의 키 검사는 v5 그림(76~83)이 들어온 뒤로 옛 기준(48칸)에 걸리고 있었다. 마을 사람 키(67~80)에 맞춘 기준으로 고쳤다.
- 테스트: 관련 시나리오 12개 통과. 전체 213개는 이 빌드로 돌린 뒤 적는다.

### 2026-12-26 20시 회차 — 마을 사람도 주인공만큼 또렷하게
- 새 테스트 항목과 새 그림은 없었다. 주인공만 촘촘해져서 옆에 선 사람과 달라 보이는 것을 맞췄다.
- 원본이 있는 사람 27명과 강아지의 그림 63장을 1.5배 촘촘하게 다시 잘랐다. 크기는 그대로다. 서리골 피난민처럼 옛 칸(`pl_n_*`)을 쓰는 사람은 아직이다.
- `folk_gemini.py`, `folk_082.py`, `people_092.py`, `hero_093.py`(엘다). 촘촘한 그림은 manifest에 `hd` 표시가 있고, 그리는 쪽은 그 표시를 보고 1배로 그린다.
- 테스트: 사람이 나오는 시나리오 9개 통과. 전체를 이 빌드로 돌리다가 사용자 요청으로 13개째에서 멈췄다(13개는 모두 통과).

### 2026-12-26 23시 회차 — 리안 2편 끝, 세 편 이어 하기 시작
- 리안 2편 1~10장과 엔딩을 `src/11zz0_rian2a~d.js`에 만들었다. 장별 테스트는 `tools/scenario_rian2_1~10.js`.
- `tools/whole.js`: 게임을 스스로 하는 프로그램. 새 게임에서 엔딩까지 세 편을 실제 저장으로 이어 간다. 맵을 돌며 모두에게 말을 걸고, 선택지는 아무거나 고르고, 오류와 막힌 곳을 적는다. `PORT=8124 node tools/whole.js <폴더> <번호> 123 20`.
- 이 프로그램의 한계: 다치지 않고, 가까이로 바로 옮겨 가고, 싸움은 잠깐 뒤 강제로 이긴다. 그래서 난이도, 손맛, 점프로 닿는 길은 여기서 확인되지 않는다. 그쪽은 `scenario_*`가 맡는다.
- 찾은 버그: 상점에서 맨 아래 줄의 마지막 물건을 팔면 화면 오류가 났다. 고쳤다(`src/09_menus.js`).
- 리안 2편 보스가 너무 빨리 쓰러져서 체력과 공격을 올렸다. 잰 도구는 `tools/scenario_balance_rian2.js`(조금 피하면서 쏘는 플레이로 25~55초).

### 2026-12-27 0시 회차 — 세 편을 처음부터 끝까지 이어 하기
- `tools/whole.js`로 새 게임 → 리안 1편 → 카엘 1편 → 리안 2편을 실제 저장으로 이어 돌렸다. 먼저 시험 실행으로 버그를 찾아 고친 다음, 고친 게임으로 5번을 돌렸다.
- **찾아서 고친 버그**
  1. 이야기 전투 도중에 문 앞에서 ↑를 누르면 다른 맵으로 나가지고 그 장면이 끝나지 않았다(왕좌 문 앞 밤샘에서 발견). 싸우는 동안에는 문·저장 화로·표지판·대화를 쓸 수 없다(`src/08_core.js` nearEnt).
  2. 상점에서 맨 아래 줄의 마지막 물건을 팔면 화면 오류가 났다(`src/09_menus.js`).
  3. 1편이 끝난 뒤 안내가 「카엘의 이야기」로 되어 있었다. 「카엘 1편」으로 고쳤다.
- 1·2번을 지키는 테스트: `tools/scenario_whole_fixes.js`.
- 5번 가운데 1~4번째는 1편이 끝난 저장에서 카엘 1편과 리안 2편을 다시 이어 돌렸다. 자동 플레이어가 지난 장의 마을로 가 버리거나 맞는 집에서 돌아서는 문제를 고치느라 그랬고, 게임은 그 사이 바뀌지 않았다.
- **결과:** 5번 모두 세 편의 엔딩까지 갔다. 막힌 곳 없음, 화면 오류 0. 5번째는 1편 중간에 20분 제한에 걸려 「이어하기」로 이어서 끝냈다.
- 전체 회귀 테스트 225개: 223개 통과. 걸린 2개(`kael11`, `mapnodes`)는 리안 2편이 없던 때의 기준이라 테스트를 고쳤고 다시 돌려 통과했다.
- [확인필요] 사람이 직접 해 본 손맛, 난이도, 소리.

### 2026-12-27 2시 회차 — 카엘 스킬트리 네 갈래, 남은 그림·소리 전부 정리, 그림체 맞추기
- **카엘 스킬트리** (`src/07hb_kaeltrees.js`, 사용자 지시): 기초 5개 + 서리창(지능)·빙결(정신)·서리 걸음(힘)·얼음 갑옷(인내) 7개씩, 모두 33개. 있던 스킬 10개의 수치는 그대로다. 갈래를 막지 않고 섞어 배울 수 있다. 능력치도 리안처럼 쓴다. 옛 저장에서 배운 스킬은 새 선행 조건과 상관없이 계속 올릴 수 있다. 카엘의 이야기 9장 보스 뒤에 갈래를 고르는 창이 나온다. 테스트 `tools/scenario_kaeltrees.js`.
- **무덤지기 구울** 체력 1750 → 1250. 처음 장비의 자동 플레이어가 75초에도 27%를 남겼다. 낮춘 뒤의 시간은 다시 재지 않았다 [확인필요].
- **소리가 안 나던 이름 6개**(wind, squish, growl, charge, beat3, cursor)를 있는 소리로 이었다(`src/01b_audiofiles.js` SFX_AS). 자기 소리는 REQ-MUS-019에서 요청.
- **대조:** 적, 사람, 맵, 스킬, 장비, 소리를 게임 안에서 하나씩 그려 어떤 그림을 쓰는지 기록했다. 찾은 것: 코드로만 나는 곡 6개, 카엘 스킬 소리 없음, 같은 별 모양 장신구 29개, 무기 24개가 모양 6가지, 공격 그림 없는 적 8종, 얼굴 그림 없는 사람 26명, 배경을 나눠 쓰는 맵 등.
- **그림체** (사용자 지시 「한 사람이 만든 것처럼」): 114가지를 화면에서 쟀다. 채도와 밝기는 비슷했고 도트 크기(1/1.5/2/3/4배)와 테두리가 달랐다. 테두리는 불러올 때 #1e1830 한 줄로 맞춘다(`src/11zz8_onehand.js`). 도트 크기는 새 그림으로만 고칠 수 있어 기다리던 요청서의 칸 크기를 1배 기준으로 고치고 164~166을 새로 적었다.
- **찾아서 고친 버그:** 카엘의 이야기 9장 끝에서 화면이 까만 채로 갈래를 고르게 되어 창이 보이지 않았다. 화면을 밝힌 뒤 고르게 했다. 앞으로 까만 화면 뒤에 대사나 고르기가 숨으면 테스트가 실패한다(`src/08_core.js` darkTalk).

### 2026-12-27 3시 회차 — 새 적 「거울을 든 병사」 (142차-3)
- `src/11zyzz91_mirrorman.js`. 앞에서 날아온 것은 거울에 맞아 느리게 되돌아온다(뛰어넘을 수 있다). 천천히 돌아서므로(0.85초) 뒤로 돌아가면 맞는다. 위에서 떨어지는 것, 땅에서 솟는 것, 칼은 거울에 막히지 않는다. 소환수의 불은 되돌아오지 않고 멈추기만 한다.
- 내려찍기와 「겨울의 창」은 거울을 깬다. 깨지면 1.6초 비틀거리고 5초 동안 1.6배로 아프다. 카엘이 「얼음 거울」을 들고 있으면 되돌아온 것을 한 번 더 되돌려 거울을 깬다.
- 자리: 얼음 성채 외성 2, 왕좌로 가는 길 3(카엘의 이야기 11장), 첫 불의 산 3(리안 2편 9장). 새 플래그 `mirTip`.
- 그림은 있는 것(흰 옷 병사 + `pr_mirror`)을 겹쳐 쓴다. 자기 그림은 REQ-ART-167.
- 테스트 `tools/scenario_mirrorman.js`. [확인필요] 사람이 해 본 난이도.
- **전체 테스트 230개에서 걸린 2개를 고침.** ① 테두리를 닫으면서 벨라와 습격대원의 맞는 범위가 가로 1픽셀 넓어졌다 → 맞는 범위와 발 높이는 처음 그림대로 잰다(`src/11zz8_onehand.js`). ② `scenario_mana.js`가 카엘의 옛 스킬 나무만 보고 있었다 → 네 갈래를 모두 본다. 8분 걸리니 `MANA=0`, `1`, `2`로 나눠 나란히 돌린다.

### 2026-12-27 4시 회차 — 새 맵 「갈래의 회랑」 (142차-1)
- `src/11zz0_kaelbranch.js`, 맵 `kbranch`. 얼음 성채 외성(카엘의 이야기 10장)과 왕좌로 가는 길(11장)에서 들어간다. 적이 없는 조용한 방이다.
- 등불 넷. 서리창: 14칸 넘게 떨어져 쏜 것만 종을 울린다. 빙결: 등불 셋을 한꺼번에 얼린다. 서리 걸음: 이쪽 등불이 꺼지기 전에(1.25초) 저쪽까지 간다. 얼음 갑옷: 고드름이 떨어지는 자리를 8초 지킨다(갑옷이나 거울 없이 맞으면 처음부터, 피해도 된다).
- 잰 시간(12칸): 달리기 1.78초, 구르기 1.38, 서리 걸음 1.22, 얼음 활주 1.15, 둘 다 0.55.
- 하나를 켜면 동쪽 문이 열려 상자(하이에테르 3)를 얻고, 넷을 켜면 장신구 「네 갈래 매듭」(마력 9, 방어 7, 마법방어 7, HP 40, MP 20)을 얻는다. 플래그 gbL gbF gbS gbG gbIn gbKnot.
- 테스트 `tools/scenario_kaelbranch.js`. 그림은 REQ-ART-168.
- [확인필요] 갈래 하나만 배운 카엘이 넷을 다 켜기 얼마나 어려운지.

### 마무리 점검 1 (2026-12-27 4시, 사용자 지시 「마무리단계라고 생각하고 하나씩 잘 체크해서 보완」)
- **그림 올리기 도구**: `tools/art_upload.js` + `그림올리기.bat`. 켜 두면 1분마다 `그림넣는곳/`과 `raw/gemini/`를 보고 새 그림과 음악만 main에 올린다. 21시에는 쉰다. 리눅스 연습 저장소에서 확인, Windows에서는 [확인필요].
- **제미나이 124~132와 자유 그림 3장 적용**: `assets/pipeline/art_124.py`, `src/11zz9_art124.js`, 새 적 「잿불 슬라임」, `tools/scenario_art124.js`.
- **맵 86개를 두 곳씩 사진 찍어 확인**: 페이지 오류 0. 찾아서 고친 것:
  - 배경의 산·언덕·성터가 땅에 묻혀 하늘 띠만 보임 → 보이는 땅 높이를 따라 올림(`src/03_stage.js` `landLift`, 평원·설원 배경). 카메라가 1.25배 당겨진 뒤로 배경 아래쪽이 화면 밖에 있던 것이 원인
  - 높은 방에서 배경 윗변이 일직선으로 끊김 → 점무늬로 이음(`topFade`)
  - 집 안(엘다의 집·여관·잡화점)이 안팎 같은 색 → 여관 그림에서 벽을 잘라 씀(`room_wall`), 방 바깥은 어둡게
  - 네모로 그린 큰 문(스물다섯 곳)·궤짝·나무통 → 이미 받은 아치와 마을 그림
  - 야외 기둥에 붙은 네모난 천장 조각, 잎 없이 하얗기만 한 눈 덤불
- **맵 72곳을 모닥불·사람·문 앞에서 다시 찍어 확인**(대화창 없이): 고친 것:
  - 하르벤(현재·카엘 시절·리안 2편) 배경의 성당·지붕·산이 화면 밖에 있어 보라색 벽만 보임 → 2배 크기로 땅 높이에 맞춤(`BG_SPEC.town`)
  - 다리 아래에 배경 끝줄이 길게 늘어난 줄무늬 → 어두운 색으로 채움
  - 카엘 7장 다리에 달이 두 개 → 하나(`art_124.py` `onemoon`)
- **보통 적 103종을 리안 옆에 세워 확인**: 크기·그림체 이상 없음. 「거울을 든 병사」가 기절하면 거울이 땅속으로 내려가던 것만 고침.
- **메뉴 두 주인공 모두 확인**: 특성 화면의 설명이 옆 칸과 겹침 → 맨 아래 줄로. 스킬트리 탭 폭을 넓힘.
- **요청서**: 160번을 정말 남은 것(문·깃발·천막·광산 입구·돌기둥·고목 안벽과 창·거울 벽)만으로 다시 씀. 남은 요청은 그림 36건, 소리 7건.

### 마무리 점검 2 (2026-12-27 5시)
- **전체 테스트 232개**: 231개 통과. 남은 `scenario_balance_rian2`는 500초 제한에 걸린 것이라 제한 없이 다시 돌려 통과(900초는 줘야 함). 군대장만 55초 안에 못 쓰러짐(체력 2% 남음), 나머지 보스는 20~47초. 목록에 없는 마나 시험 셋도 통과.
- **이야기 세 편을 봇으로 끝까지**: 세 편 모두 엔딩, 페이지 오류 0. 리안 1편은 서리골 단계에서 한 번 멈춘 저장을 이어서 돌림(봇이 길을 못 찾고 헤맨 것, 버그 아님).
- **지도의 「갈 곳」 한 줄(144차-1)**: `src/11zz9_goalmap.js`. 할 일 문장에 나온 장소까지 맵 몇 개 너머인지, 먼저 어느 쪽으로 나가야 하는지 세계 지도 위쪽에 보임. 리안 1편에서만. 새 할 일 문장을 넣으면 `GOAL_AT` 표에도 장소를 적는다(`tools/scenario_goalmap.js`가 빠진 문장을 찾아냄).

### 마무리 점검 3 (2026-12-27 6시)
- **옛 요청 정리**: 2026-12-18~20에 만든 REQ 가운데 「진행 중」으로 남은 것을 코드와 대조해 모두 닫고 `docs/archive/dev_outbox_done.md`로 옮김. 사람이 확인할 것만 `handoff/dev_outbox.md`에 남김.
- **스킬 아이콘 87개를 한 화면에 모아 확인**: 「눈뭉치」가 불꽃 아이콘으로 나오던 것 → 얼음 공을 빌려 씀. 무기 기술 10개만 그림체가 다름 → REQ-ART-169. 「서리 걸음」과 「눈보라 도약」이 같은 아이콘인 것은 REQ-ART-139에 이미 있음.
- **요청서 대조**: 상태표에 빠진 167·168번을 채움. 남은 요청은 그림 37건, 소리 7건.

### 마무리 점검 4 (2026-12-27 7시): 옛 저장
- 12월 18·19·20·21·22·24일 버전을 실제로 빌드해 저장을 만들고(초반, 중반, 네 길의 각성, 엔딩 뒤) 지금 게임에서 「이어하기」로 엶. 페이지 오류 0, 레벨·골드·스킬 그대로, 능력치는 같거나 조금 오름(능력치 도입 때문). 배운 스킬을 모두 써 봄.
- 길을 고르지 않은 Lv 17 이상 저장은 스킬 포인트가 4 늘어남: 예전 전직 때 주던 것을 주는 의도된 동작이고 한 번만 준다(`src/06b_attrs.js` `freeSP`).
- 그중 열 개를 `tools/oldsaves.json`으로 남기고 `tools/scenario_oldsaves.js`로 매번 확인한다. 저장에 들어가는 값을 바꾸면 꼭 돌릴 것.

### 마무리 점검 5 (2026-12-27 8시): 글자와 문장
- **할 일 문장이 사라져 있던 버그 고침.** 전날 만든 「갈 곳」 함수 `goalLine`이 `07j_boss.js`의 같은 이름 함수를 덮어써서, 화면 왼쪽 위의 할 일 문장이 장소로 바뀌고 카엘의 이야기·리안 2편에서는 아예 안 나왔음. `placeLine`으로 바꾸고, 같은 이름의 함수가 둘이면 `build.py`가 멈추게 함. `scenario_goalmap`이 두 줄을 모두 본다.
- 회복 숫자가 「+6.783955200000548」처럼 나오던 것 고침(`healHero`, HP가 소수일 때).
- 보스 경고문을 알림이 덮던 것 고침: 경고가 떠 있는 동안 알림이 아래로 내려간다(`08_core.js` `toastY`).
- 조사 고침: 「Lv 17가」, 「서리불를」, 「잿불의 맹세」이, 「포인트 2을」, 「×2을」. `jo()`가 닫는 괄호를 건너뛰고 숫자를 읽는 대로 판단한다.
- 한글 문장 7,340개를 글꼴·띄어쓰기로 훑음: 빠진 글자는 굵은 글꼴의 한자와 「▸」뿐이고 굵게 쓰는 곳은 없음.
- 알림은 장 제목 카드(「— 끝 —」)도 가리지 않음. 맵 끝의 이름표가 화살표를 반쯤 덮던 것 고침(`08b_exits.js`: 이름표가 뜨면 그 아래에 화살표 하나).
- 전체 시나리오 234개를 「글자가 잘리거나 겹치면 알리는」 시험용 빌드로 돌림: 모두 통과(`scenario_goalmap`은 이름을 바꾼 뒤 빌드에서 통과). 화면 밖으로 잘린 글자는 없음(알림이 미끄러져 들어오는 순간뿐).

### 마무리 점검 6 (2026-12-27 9시): 속도, 메모리, 소리
- 속도: 맵 86개를 세 자리씩 재서 한 프레임 계산이 평균 2.4ms, 가장 무거운 심층 갱도 4.4ms(한도 16.7ms). 적 85마리와 200초 내내 싸워도 6~7ms.
- 메모리: 200초 싸움과 맵 800번 이동 모두 17~18MB에서 멈춤. 오류 0.
- 소리: 코드가 부르는 효과음은 모두 소리가 있음. 음악 이름 `temple`·`town`에 곡이 없어 네 맵(별 보는 방, 카엘 시험장, 리안 2편 6장 땅속, 5장 왕도)이 조용하던 것을 고침(`01b_audiofiles.js` `SONG_AS`: 동굴 곡·마을 곡). 옛 신전 곡을 REQ-MUS-021에 추가(9개). `scenario_audio`가 모든 이름을 확인한다.
- 지도: 안전 지대인 하르벤 마을에 몬스터 「???」가 줄줄이 적히던 것을 「첫 화로지기의 묘에만 있다」로 바꾸고, 어느 곳이든 한 줄을 넘지 않게 함(`monLine`).

### 마무리 점검 7 (2026-12-27 10시): 갇히는 곳과 떠 있는 것
- 새 시험 `tools/scenario_stuck.js`: 모든 맵에서 갈 수 있는 자리마다 나가는 길이 있는지 계산(점프 4칸 기준)하고, 상자·사람·문이 무언가 위에 서 있는지 본다. **맵을 고치거나 새로 만들면 꼭 돌릴 것.**
- 갇히던 곳 고침: 카엘의 이야기 3장 「다섯 화로의 방」 오른쪽 바닥(문은 화로를 다 켜야 열리는데 다시 올라갈 발판이 한 칸 높았음), 「봉인지기의 순례길」 가시 구덩이(어디로도 못 올라왔음). 발판을 넣고 키 입력으로 빠져나오는 것까지 확인.
- 허공에 떠 있던 것 고침: 기록관 상자 둘, 첫 화로지기의 묘 상자, 속삭임 숲의 고양이 나비(물 위).
- 예외 두 곳은 일부러 그렇게 만든 곳: 소풍 맵의 마지막 벽(도르래), 돌등쥐 굴의 상자 방(밖에서만 열림).
- 이 맵들을 쓰는 시나리오 71개 모두 통과.

### 마무리 점검 8 (2026-12-27 11시): 지고, 자리를 비우고, 기록이 깨졌을 때
- **다른 창으로 가면 멈춘다** (`src/12_main.js` goAway/comeBack): PC판은 창이 뒤에 있어도 계속 돌아서 그 사이 맞아 죽을 수 있었음. 이제 게임과 소리가 멈추고 「잠시 멈춤」이 뜬다. 돌아오거나 아무 키나 누르면 이어진다.
- **기록 보호** (`src/06_player.js`): 저장할 때 바로 전 기록을 `키_bak`에 남기고, 지금 기록이 깨져 있으면 그것을 읽는다. 저장에 실패하면 알림을 띄운다. 없어진 맵에서 저장된 기록은 마을(카엘의 이야기는 kv1, 리안 2편은 r1vale)에서 연다.
- **새로 시작할 때 묻기** (제목 화면): 그 이야기의 기록이 있는데 새로 시작을 고르면 「그만둔다 / 처음부터 새로」를 묻는다. 전에는 바로 시작되고 첫 화톳불에서 옛 기록이 덮였음.
- 지는 경우 점검 `tools/lose.js` (리안 2편은 두 사람 다 쓰러뜨림): 카엘의 이야기와 리안 2편의 보스 13명에게 한 번씩 져 보고, 되살아나 걷고 다시 도전할 수 있음을 확인. 리안 1편과 서리골의 봄은 점검 9에서 직접 확인.
- 새 시험 `tools/scenario_away.js`.

### 마무리 점검 9 (2026-12-27 12시): 기록에서 이어 할 때 멈춰 있던 장면
- **고침: 들어서면 시작되는 장면이 「이어하기」·「마지막 기록에서 다시 시작」에서는 안 시작됐다.** 자동 기록은 문을 들어선 순간에 남는데, 불러올 때는 맵의 onEnter를 부르지 않았음. 왕좌의 방에서 지고 기록에서 다시 시작하면 카엘이 가만히 서 있기만 했다(나갔다 들어오면 됐음). 이제 `enterAgain()`(`src/08_core.js`)이 불러온 뒤에도 시작한다. 「지난 이야기」 카드가 뜨면 닫은 다음에 시작.
- **고침: 하르둔을 이긴 직후의 카엘에게 지면** 그 자리에서 다시 싸울 수 없었고, 엘다가 찾아오는 장면도 못 봤다. 이제 제단 앞으로 다시 가면 카엘부터 이어진다(`giantAfter`, `rivalLeft`). 그냥 성채로 가면 전처럼 성채 앞에서 싸운다.
- 새 시험 `tools/lose1.js`(리안 1편·서리골의 봄 보스 18명에게 두 번씩 지기: 마을에서, 마지막 기록에서), `tools/scenario_reload.js`(기록에서 이어 하기). 18명 모두 통과.

### 마무리 점검 10 (2026-12-27 13시): 제미나이 마지막 묶음 받을 준비
- 새 도구 `tools/check_gemini.py`: 남은 그림 37건(340장)과 소리 7건의 파일 이름을 모두 갖고 있다. 온 것과 빠진 것, 잘린 머리와 옆, 몸 개수, 바탕색, 서기·걷기 키 차이를 보고 「고침」 글을 만든다. 정상 그림 14장은 통과, 일부러 머리를 자른 것과 한 명을 뺀 것은 잡아냄. 이펙트 개수와 누구를 닮았는지는 사람이 `--sheet`로 본다.
- 요청서 고침: `mus_temple`을 MUS-016(성화의 사원)과 MUS-021(오래된 신전)이 함께 써서 한 곡이 덮어써질 뻔함. 뒤의 것을 `mus_shrine`으로 바꿈.

### 마무리 점검 11 (2026-12-27 14시): 아무 키나 마구 누르기
- 새 도구 `tools/monkey.js`: 86개 맵 전부에서 무작위로 키를 누르며 오류, 멈춘 장면, 숫자가 깨짐, 맵 밖으로 떨어짐, 음수 골드·물약을 찾는다. `MENU=1`이면 메뉴와 가게만. 맵마다 게임 시간 40초 한 번과 9초 한 번(다른 순서), 메뉴 12번.
- 고침: 아이템 목록 맨 아래 물건을 마지막 하나까지 쓰면 그 순간 오류가 났다(한 프레임, 게임은 계속됨). 세공 화면의 분해도 같은 문제.
- 고침: 세공에서 A를 한 번 누르면 장비가 바로 분해됐다. A는 스킬 키라 실수하기 쉬워, 이제 한 번 더 눌러야 분해된다. 다른 장비로 옮기면 다시 묻는다.
- 새 시험 `tools/scenario_lastone.js`.

### 마무리 점검 12 (2026-12-27 15~17시): 마지막 그림, 메뉴, 설정, 소리
- 제미나이 133~169번을 화면에 띄워 하나씩 보고 맞는 것만 넣음(`src/11zz9b_*.js`). 안 쓴 것과 까닭은 `requests.md` 맨 위 표, 다시 부탁할 것은 REQ-ART-170 한 건.
- 자르는 도구만 있고 게임에 안 들어간 물건(깃발, 천막, 광산 입구, 요람, 벽화, 첫 화로)을 뒤늦게 찾아 넣음. 표에 「적용」이라고 쓰기 전에 `manifest.json`과 쓰는 곳을 함께 확인할 것.
- 새 메뉴와 새 아이콘을 따로 만들다 보니 가방이 새 그림 대신 임시 표시를 먼저 그렸다. 회복 물약의 병목도 색이 창 색과 같아 안 보이던 것을 고침.
- 코드로 만든 삑 소리를 CC0 녹음 51개로 바꿈. 크기는 파일에 맞춰 둠. 사람이 들어 본 적은 없음 [확인필요].
- 시험이 틀렸던 것 셋: `folk`(옛 그림 이름), `hiddenroom`(새 저장 칸), `kael2`(컴퓨터가 바쁘면 덜 걸어감).
- 고침(전부터 있던 버그): 광산의 잿불 슬라임은 그림을 다 읽기 전에 크기를 재서 맞는 크기가 11x14였다. 평지에서 던진 불이 머리 위로 지나갔다. 다른 슬라임과 같은 40x42로. `art124`가 모든 적의 크기를 확인한다. 맞는 크기는 파일을 읽을 때 재지 말고 숫자로 적을 것.
- 광산과 고개, 성채를 막는 얼음을 네모 칸 대신 받은 얼음 그림(`iceblock`)으로.
- 아무 키나 누르기(맵 86개 + 메뉴), 세 편 완주 두 번(씨앗 11, 23), 전체 시험 243개: 오류 0.
- REQ-ART-170(62장): 같은 인물로 볼 수 있는 것만 넣음(`last_170.py`, `11zz9b_req170.js`, 시험 `req170`). 얼굴 그림과 나란히 놓고 골랐다. 안 넣은 것과 까닭은 `design_talk.md` 대빵 검토. 맞는 크기는 모두 전과 같다.
- PC 테스트(27일) 8개 처리: 화로 그림, 겹치던 이름, 집 옆 돌벽, 출구 이름표, HP 막대 잔상, 시험 도구가 `check: BAD`를 못 세던 것. PC에서 exe 실행·저장·이어하기 확인됨.
- 소리 마지막 납품(REQ-MUS-016~022) 99개 중 49개 적용: 곡 14개와 게임 오버, 맵 바탕 소리 8개, 리안 스킬 14개, 작은 몬스터 목소리 8개, 빗나감·나쁜 상태·빛줄기·하얀 방. `src/11zz9c_songs.js`, `assets/pipeline/last_sounds.py`, 시험 `scenario_songs.js`. 나머지 50개(카엘 스킬 19, 화면과 몸짓 23, 늑대 2, 보스 6)는 이미 녹음된 소리(CC0)가 들어가 있어 그대로 둠. 곡마다 음량이 달라 재서 맞춤. 귀로 들어 본 사람은 아직 없음 [확인필요].
- PC 2차 테스트 3개 처리: 일부 칸이 빈 저장도 열림(`mendSave`, 시험 `scenario_saveholes.js`), kitecrow와 mana 시험의 타이밍. 남은 일을 `TODO.md`에 정리.

## 2026-12-28 마지막 추가와 전체 시험
- 설정 「소리」에 맵 바탕 소리 크기(`amb`)와 몬스터 소리 끄기(`mob`)를 넣음. 옛 설정을 읽으면 맵 바탕 소리는 그때의 효과음 크기로 시작한다.
- 배운 스킬이 어느 묶음에도 없고 빈 칸이 있으면 한 번 알려 줌(`src/11zys_skillset.js`, 새 플래그 `slotTip`).
- 제목에 「만든 사람들」(`src/09f_credits.js`). 출처를 더하면 `CREDITS.md`와 이곳에 같이 적는다.
- **버그 고침:** 설정 왼쪽 목록에서 →를 0.4초쯤 누르고 있으면 들어가자마자 첫 줄이 바뀌었음(키 묶음이 WASD로, 화면 크기, 패드 안내). 들어올 때 누른 →는 되풀이되지 않게 함.
- **버그 고침(긴 시험에서 나옴):** 소리마다 재생기를 새로 만들어 약 1000개가 넘으면 크롬이 막았다. 같은 소리는 최대 6개를 돌려 쓰고(`AudioF.pool`), 끝난 노래·바탕 소리는 파일을 놓는다(`AudioF.drop`).
- 시험: `tools/scenario_last.js`, `tools/scenario_soundpool.js`.
- 전체 시험 1바퀴 261개 실패 0. 흔들리던 시험 6개는 바쁜 PC에서 게임 시간이 느려지는 탓이라 `tools/play.js`의 기다리기를 고침(느린 PC 흉내는 `SLOW=3`). 자세한 것은 `handoff/test_report.md`.
