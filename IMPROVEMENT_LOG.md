# 그래픽 개선 로그 (Graphics improvement log)

<!-- SUMMARY: written at the end -->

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
