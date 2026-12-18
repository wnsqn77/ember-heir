# 그래픽 개선 로그 (Graphics improvement log)

## 요약 (그래픽 개선)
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



## 0. 백업
- Commit `d14561a` holds the state before the graphics work (Ember Trial content included).
- Compare against the captures in `screenshots/before/`.
- Capture tool: `node tools/capture.js <outdir>` (needs `python3 -m http.server 8123` in `dist/`). It shoots the same 9 scenes every time.

## 1. 진단 — 싸 보이는 원인 (우선순위 순)
1. **비정수 확대 (가장 큼)**
   - The canvas is 640x480 and the art is drawn at 2x, so one art pixel is 2x2 canvas pixels.
   - The page stretched the canvas to 100% width: 932 px at a 1280-wide window, which is 1.456x.
   - One art pixel then became 2 or 3 device pixels, so the pixel grid looked uneven and blurry ("mixels").
2. **픽셀 격자 불일치**
   - Camera and sprite positions were rounded to whole canvas pixels, i.e. half an art pixel. Things drifted half a pixel against each other and shimmered.
   - Some enemies used fractional scales: knight/priest 2.5x, giant 4.5x, heart 1.7x, child NPCs 1.6x. Their pixels were a different size from everything else.
3. **캐릭터 가독성 부족**
   - The hero (dark red) sinks into the forest browns and the mines' red-brown.
   - Grey enemies (wolves, wisps) blend into grey-purple backgrounds.
   - Background and characters have about the same saturation and contrast, so the foreground doesn't separate.
4. **화면 아래 절반이 흙**
   - On the plains and in the forest, the repeating skull-dirt fill below the floor takes about 40% of the view.
   - It's as bright and busy as the play area, which makes the scene look flat and cluttered.
5. **분위기 레이어 부족**
   - Outdoor maps have no light or atmosphere: no fog, depth haze, vignette or floating particles.
   - There's a parallax background, but nothing gives depth between it and the play layer.
6. **타격감 부족**
   - Hit numbers stack on top of each other ("17" over "14").
   - No hit-stop. Hits flash white but don't knock back much, and there's no landing dust.
7. **움직임**
   - Run start and stop are instant, and there's no squash and stretch. The movement reads as stiff.
8. **UI 마감**
   - The title-screen brazier is a flat grey box with a programmer-art flame.
   - The HUD numbers sit right on top of the bars.

## 2. 렌더링 기초 ✅
- **고정 내부 해상도:** the 640x480 backbuffer is unchanged (one art pixel = 2x2).
- **정수배 확대:** new `fitCanvas()` in `src/12_main.js`.
  - It picks the largest k such that k x 320 device pixels fits. Every art pixel on screen is then exactly k device pixels.
  - It uses `devicePixelRatio`, so phones and HiDPI screens get it right too.
  - If even k=2 doesn't fit, it falls back to the old full-width fit, so readability wins over crispness.
  - The page max-width grew from 980 to 1040 px so a 1280-wide window gets 3x (960x720) instead of 2x.
- **스무딩 끄기:** `imageSmoothingEnabled=false` on every canvas, plus CSS `image-rendering: pixelated` (both already set).
- **좌표 정수화 (아트 픽셀 단위):**
  - New `R2()` snaps to the 2-pixel art grid.
  - Applied to: the camera (shake included), drawAnim, the hero, props, monsters (flash and burn overlays too), the cat, Igni, parallax layers and weather particles. Particles were already snapped.
- **비정수 스케일 제거:**
  - Asset monsters are drawn at `Math.round(sc)`. Their hitboxes still use the original `sc`, so collision is unchanged.
  - Child NPCs (1.6x) now use a nearest-neighbour-shrunk copy of the sheet drawn at 2x (`scaledKey()`), so they keep the common pixel size.
- **확인:**
  - `screenshots/` zoom crops show even 3x3 pixel blocks.
  - intro and forest scenarios pass with 0 errors, and the mobile portrait check passes.
- **알려진 문제 (기존):** on landscape phones the touch pad sits below the screen. That was true before this change and isn't fixed here.

## 3. 에셋 ✅ (교체 없음, 검증)
- **결정: Gothicvania(CC0, ansimuz)를 유지하고 새 팩을 섞지 않음.**
  - Kenney's pixel packs (Pixel Platformer and others) are CC0, but they're 18 px, round and cute, with bright flat colours.
  - Mixed with Gothicvania's 16 px gothic shading, the art style and pixel density would clash. The request was that styles match.
  - So I stayed with one family. All assets are already CC0 and recorded in CREDITS.md.
- **애니메이션 연결 확인:**
  - The hero sheet (`assets/game/hero.png`, 20 frames of 48x48) was opened and each frame checked.
  - Frames: idle 0–3, run 4–9, jump up/down 10–11, attack (cast) 12–14, hurt 15, climb 16–17, dash 18, ultimate 19.
  - `heroFrame()` already maps every state to its frame.
  - Enemies use idle/run/attack sheets where the pack has them. Hurt is shown as a white silhouette flash.

## 4. 색감 ✅
- **팔레트 하나 (32색):** `PALETTE` in `src/02b_assets.js`.
  - Ramps: 7 purple-grey neutrals plus white, 6 earth browns, 4 reds, 2 fire, 4 greens, 6 blues/ice, 2 violet.
  - I tried a median-cut palette taken from the screenshots first. It turned the hero's red and the greens to mud, so I built the palette by hand instead.
  - Rejected first draft: its `#5a3070` violet pulled grey-purple roofs to a loud purple. It's now `#3a2a5a`/`#8a6aa0`.
- **적용 방식:**
  - At load, every asset image, every recoloured variant (snow/ice/fire modes) and every class-recoloured hero sheet is mapped to the nearest palette colour in CIELAB.
  - Runtime light, glow and fade gradients are not quantized: snapping them made heavy banding (tested and rejected).
  - Load cost is about 0.3 s, measured with headless Chromium.
- **배경 채도/대비 낮춤:**
  - Parallax layers are desaturated and contrast-flattened before quantizing. The far layer is muted more (0.75 down to 0.35 toward the front).
- **땅속 채움 어둡게:**
  - Ground tiles 2+ rows below the surface drop to darker palette entries (x0.55, in-palette).
  - The play surface now reads first, and the busy skull-dirt fill sits back as shadow.
- **결과:** the red hero and enemies pop against the muted backgrounds (`screenshots/before` vs the step captures).
  - intro, mines, forest and north scenarios: 0 errors.
  - A getImageData readback warning was removed by reading back on a `willReadFrequently` scratch canvas.

## 5. 움직임 손맛 ✅
- **이미 있던 것 (유지):** coyote time 0.09 s, jump input buffer 0.13 s, variable jump height (release early for a lower jump).
- **스쿼시 & 스트레치 (픽셀 정확):**
  - Jump start stretches the sprite to 0.84 x 1.16. Landing squashes it by up to 1.24 x 0.78, scaled by landing speed. It recovers in about 0.15 s.
  - The frame is resized at art resolution (48 px, nearest) and then drawn at 2x, so it never breaks the 2x2 pixel grid.
  - Visual only: the hitbox (22x64) is unchanged.
- **가속/감속:**
  - Ground acceleration from a standstill dropped from 2600 to 1900. Stopping (2400) and turning (3200) stay firm. Air control dropped from 1500 to 1400.
  - Top speed and jump height are unchanged. Measured with Playwright:
    - Time to full speed: 46 ms → 60 ms.
    - Stopping distance: 4 px → 4 px.
    - Jump height: same before and after.

## 6. 분위기 ✅
- **패럴랙스 3~4겹:**
  - Every outdoor and cave theme gets an extra **dithered mist band** (4x4 Bayer ordered dither, palette colours) between the far layers and the nearest layer. It drifts slowly.
  - Two-layer themes (town, cave) now read as three or four layers. Single-panel themes (citadel, temple) get a low floor fog.
  - Dithering instead of a smooth gradient keeps it pixel-art.
- **전경 실루엣:**
  - New darkest-palette silhouettes scroll at 1.35x the camera, just in front of the play layer:
    - Outdoors: grass and bushes along the bottom edge.
    - Caves and the lair: rocks at the bottom and stalactites from the top.
  - They stay on the screen edges, so the play area is never covered.
- **떠다니는 파티클:** per-theme ambient motes, 6–16 on screen.
  - Forest: falling leaves.
  - Plains and village: blinking fireflies.
  - Cave, temple and interiors: dust.
  - Lair: rising embers.
  - Citadel: ice motes.
  - Existing snow and blizzard weather is unchanged.
- **조명/비네트:**
  - A faint vignette: darkest palette colour, 30% alpha (22% on already-dark maps).
  - A soft warm light around Igni on every map (dark maps already lit him).

## 7. 타격감 ✅
- **흰색 번쩍임:**
  - Enemies already had it (hurtT 0.12 s). The hero now also flashes as a white silhouette for the first 0.1 s of a hit.
- **넉백:** already there for both sides (`o.kb` for enemies, `h.kb` for the hero). Unchanged, so the feel and collision stay the same.
- **히트스톱 0.05초:** new `hitStop()`. It freezes the world update only; drawing continues.
  - Applies to: enemy hits, enemy deaths, crits and hits on the hero.
  - Ordinary hits are rate-limited to one stop per 0.14 s, so rapid fire doesn't stutter. Kills, crits and hits on the hero always stop.
- **착지 먼지:**
  - Now a two-sided puff in palette greys from 300 px/s instead of 400, matching the landing squash. It used to be a white blob straight up.
- **적 사망 파편:**
  - New debris chunks in the enemy's own 4 most common sprite colours (`monColors()`, cached per sprite). They arc, bounce once on tiles and fall.
  - The old white puff is smaller and now in palette greys.
- **화면 흔들림은 강한 공격만:**
  - Removed: the shake on every hit the hero takes (now only when one blow takes ≥15% max HP), and the per-tick shake of the storm skill.
  - Kept: skill explosions, boss phases and boss slams.
- **검증:** intro, forest, skills, dragon and trial scenarios all run with 0 errors.

## 8. 최종 점검 ✅
- **전체 시나리오 재실행:** intro (village → temple), forest (ember 1 + boss), mines (ember 2 + boss + lair), north (giant → citadel → Sirin → Kael → Heart → ending), dragon, skills (15), ascend (3 branches x 2 tiers), saves (15 maps), trial.
  - Every scenario has 0 console errors.
- **고친 것:**
  - The forest's flat top band is now a dithered canopy with hanging-leaf silhouettes.
  - Damage numbers stacked on top of each other. They now step 26 px and alternate sides.
  - The boss scene in `tools/capture.js` used to warp the hero into the plains; it now starts mid-forest.
- Before/after captures are in `screenshots/before`, `screenshots/after` and `screenshots/compare_*.png`.
