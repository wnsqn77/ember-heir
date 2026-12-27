# Credits and licenses

> This list records sources only. It is not a license or a warranty. Terms for everything else in this repository are in [LICENSE](LICENSE). AI-generated files are not offered for reuse.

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
- 2026-12-19: the in-game hero sheets now come from PixelLab stills (see below). The hand-drawn version (`tools/draw_heroes.py`) and the Gothicvania-based sheets (`tools/base/hero_gothic.png`, `hero_kael_gothic.png`) are kept only as fallbacks.

## PixelLab.ai (AI pixel art)
- PixelLab.ai 생성 (2026-12-19). PixelLab Terms of Service (2025-11-23 version) give the user ownership of generated images and allow commercial use on any plan (only training other AI models on them is forbidden). Re-check the terms before adding a big new batch.
- Stills in `assets/design/raw/pl_*.png`. All motion is made by our own scripts (`tools/pl_hero_anim.py`, `tools/pl_mob_anim.py`, `tools/pl_fx_anim.py`) with whole-pixel moves.
- In the game: `hero.png`, `hero_kael.png`; monsters `pl_m_spider`, `pl_m_wolf`, `pl_m_wraith`, `pl_m_cultist(_atk)`, `pl_m_swamp(_atk)`, `pl_m_miner(_atk)`; town folk `pl_n_bearded/hatman/oldman/woman_idle/_walk`; summons `pl_s_golem(_atk)`, `pl_s_spirit2`, `pl_s_phoenix`; effects `pl_fx_firebolt`, `pl_fx_icebolt`, `pl_fx_firebolt_hit`, `pl_fx_icebolt_hit`, `pl_fx_fireboom`.
- Rian's still was made with Kael's still as the init image (same proportions) and the user's illustrations as the description; the neckline was edited by hand.


## Google Gemini (AI pixel art, 디자인팀 2026-12-20~)
- Google Gemini 생성, 사용자가 받아 `assets/design/raw/gemini/REQ-ART-*.png`에 넣음. 정리는 `assets/pipeline/pixel_fix.py`(배경 제거·실제 픽셀 크기로 줄이기·32색 맞춤).
- 라이선스: Google 생성형 AI 약관은 생성물 소유권을 주장하지 않는다고 알려져 있으나, 상업 이용 조건은 아직 원문으로 확인하지 않았다 [확인필요: 출시 전에 원문 확인].
- 2026-12-20: 지도 아이콘 `ui_mapnodes.png`(20×20 × 7), `ui_mapmarks.png`(10×10 × 5) ← REQ-ART-009. 원본의 우하단 별표 워터마크는 배경과 함께 빠졌다(정리본에는 없음).
- 2026-12-21: 대화 초상화 `por_elda.png`·`por_bram.png`·`por_sirin.png`·`por_igni.png`(108×122) ← REQ-ART-012. 마젠타 배경을 단색 배경으로 바꾸고 우하단 워터마크를 지움(`assets/pipeline/por_fix.py`).
- 2026-12-21: 주인공 시트 `hero.png`(리안)·`hero_kael.png`(카엘), 64×64 × 30칸 ← REQ-ART-026·027·028 동작 띠. 마젠타·워터마크 제거, 얼굴 크기로 띠마다 배율을 맞춰 줄임(`assets/pipeline/hero_gemini.py`). 옛 PixelLab 시트는 git 기록에 남아 있다.
- 2026-12-21: 배경 `g{cave,citadel,throne}_*.png`(018~020, `assets/pipeline/bg_gemini.py`), 몬스터 `pl_m_{priest,icewisp,frostfiend,iceskel,frostghost,ghoul,hellcat}*`(014·015), 타이틀 `title_bg.png`(024), 소품 `prop_*.png`(021), 사람 `pl_n_{ref*,fv*}*`(023·025) ← Google Gemini 생성.
- 2026-12-21: 소품 `assets/game/ti_*.png`·`jr_*.png`·`rb_*.png` ← REQ-ART-030~032(`assets/pipeline/props_gemini.py`로 줄임).
- 2026-12-22: 스킬 이펙트 `assets/game/fx_s_*.png` ← REQ-ART-004·017, 맵 소품 `assets/game/prop_{forest,mine,plain,snow}_*.png` ← REQ-ART-010, `prop_{campfire_lit,chest_*,brazier_lit,frozen_*,rune_obelisk}.png` ← 제미나이 자유 그림(`props_gemini.py`로 줄임).
- 2026-12-21: 음악·효과음 `assets/game/music/*.ogg` ← REQ-MUS-001~012(Google Gemini 생성, 사용자가 전달). 마을·들판·동굴·설원·보스 곡 5, 징글 3(레벨 업·쉼·승리), 스킬 효과음 16, 발소리 3·착지·숨. 상업 이용 조건은 그림과 같이 [확인필요].
- 2026-12-23: 땅·발판·기둥 `ter_*`·`plt_*`·`leg_*`, 공통 조각 `lad_*`·`spk_*`·`liq_*`·`wall_*`·`iceblock`, 배경 `gplains_*`·`gsnow_*`, 큰 구조물 `bp_*`, 사람·수호자·몬스터 `g2_*` ← REQ-ART-066~075, 077~079, 081(Google Gemini 생성, `assets/pipeline/{ter,misc,bigprops,mob2}_gemini.py`로 자르고 줄임).
- 2026-12-23: `hero.png`, `hero_kael.png` rebuilt from the Google Gemini originals REQ-ART-027/028 by `assets/pipeline/hero_match.py` (Rian is a recoloured Kael until REQ-ART-093); `g2_elda.png`, `g2_elda_act.png` recoloured from `g2_iska` (Google Gemini); `por_rian.png` without the hat by `assets/pipeline/por_rian_nohat.py`.
- 2026-12-23: `pl_n_bram2.png`, `pl_n_sirin2.png` ← REQ-ART-003 (Google Gemini).
- 2026-12-24: `fk_*`(마을 사람 8명), `g2_ashbat`, `sk_bath_*`·`sk_hearth_*`·`sk_stones`, `grave_*`, `bell_*`, `por_greta`·`face_greta`, `ui_item_icons` 끝 세 칸 ← REQ-ART-033~043 (Google Gemini), `assets/pipeline/folk_gemini.py`. `hero.png`는 REQ-ART-026/028 원본에서 다시 만듦(2026-12-23).
- 2026-12-24: 주인공·엘다·어린 카엘과 일러스트(`hero*`, `por_*`, `face_*`, `title_bg`), 카엘 1편 사람과 배경, 마을 사람 `fk_*`, 땅 `ter_*`·`plt_*`·`leg_*`(마을·사원·둥지·왕좌), 맵 장치, 스킬 아이콘 `skicons2`와 이펙트 `sk_*`, 문 `gt_*`, 소품 `pr_*`, 적 `g2_{rootling,bogroot,rootcore,thornroot,shade,gloom,crab,crubear,frostslime}*`, 아이템 `ui_items2`, 화면 틀 `ui_*2` ← REQ-ART-044~050, 052, 058~065, 076, 077_v2, 080, 082~088, 090~096, FREE_20261223 3장 (Google Gemini 생성). 자르기·줄이기·색 맞춤: `assets/pipeline/{hero_093,people_092,folk_082,ter_gemini,misc_gemini,dev_087,skill_044,rest_052}.py`.
- 2026-12-24: `assets/game/music/{sfx_sk_*,mus_stoneknee,mus_stoneknee_warm,jg_shiftbell}.ogg` ← REQ-MUS-013~015 (Google Gemini 생성).
- 2026-12-27: `por_greta`·`face_greta`, `ui_items5`, `den_*`, `hollow_floor`, `drum_*`, `hang_sack`·`forest_gate`·`rope_net`, `coin_pouch`·`dig_hole`·`king_sack`, `star_*`·`plt_star`·`fallen_star`, `ash_hand`·`ash_grip`·`ash_heap`, `ore_cart`, `g2_emberslime`, `heal_spark` ← REQ-ART-124~132, FREE_20261226 (Google Gemini 생성), `assets/pipeline/art_124.py`.
- 2026-12-27: `fx_k_*`, `skicons_kael.png`, `hero_kael.png` 끝 24칸 ← REQ-ART-139~142 (Google Gemini 생성, 사용자가 전달, `assets/pipeline/last_133.py`로 자름).
- 2026-12-27: `fk_*` 새 사람들, `g2_*`·`g3_*`·`gm_heart*` 새 보스와 몬스터, `por_*`·`face_*` 새 얼굴, `bg_*` 새 배경, `cut_*`, `first_hearth`·`cradle_empty`·`mural_three`·`pr_*` 물건, `ui_items6`·`ui_goods`·`ui_weapons`·`skicons_wpn` ← REQ-ART-133~138, 143~165, 167, 169 (Google Gemini 생성, 사용자가 전달, `assets/pipeline/last_*.py`로 자름).
