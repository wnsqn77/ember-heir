# UI 개선 로그 — "AI 티" 제거

<!-- SUMMARY -->

## 0. 백업
- Commit `e19123a` (end of the graphics pass) is the starting point.
- Before captures are in `screenshots/ui/before/`. Capture tool: `node tools/capture_ui.js <dir>` (16 screens).

## 1. AI 티 진단 (우선순위 순)
1. **폰트가 흐릿함 (정수배 아님):**
   - Galmuri11 is only crisp at 12/24/36 px and Galmuri9 at 10/20/30 px (measured by counting partially-transparent glyph pixels in Chromium).
   - The UI used 12, 14, 16, 18, 20, 21, 22, 26 and 52 px. Most text was resampled, which gave blurry, uneven strokes.
2. **디버그 같은 HUD:**
   - A full-width 52 px bar takes up the bottom of the screen.
   - It shows "HP 60/60" and "MP 24/24" printed over the bars, plus the bare key letters A S D F.
   - Potions are plain coloured rectangles. Buffs are text labels ("마력↑").
   - It's a status read-out, not a game HUD.
3. **타이틀 화면의 AI 티:**
   - Everything is centred.
   - The logo uses a smooth three-stop gradient fill and a soft radial glow ("neon").
   - The brazier is two grey boxes, with no game art behind it.
   - The text is generic: "아무 키나 누르거나 화면을 눌러 시작", "새로운 모험", and a control strip "Z/Enter 결정 · X/Esc 취소 · 방향키 이동".
4. **색이 너무 많음:**
   - UI text uses white, #ffe066, #ffd08a, #e8c8a8, #c8b8d8, #ffb02e, #ffe0b0, #7a5a5a, #9ad8ff, #b0f060 and more, plus gold #e8a44a, brown #6a3418 and translucent panels.
   - None of these are taken from the game palette.
5. **패널 테두리:**
   - Thick gold-on-brown frames with chamfered corners and 94% translucent fills, plus a 5% white highlight strip.
   - They are drawn with fillRect at arbitrary sizes, so the border width doesn't match the 2 px art grid everywhere.
6. **겹치는 글자 / 제각각인 여백:**
   - Status screen: "24/24" overlaps "스킬 포인트 3".
   - Skill tree: the "C: 탭 전환" hint overlaps the second tab, and the "1/5" rank labels overlap the node icons.
   - The shop is a huge, nearly empty panel with three words.
   - Panel padding varies (14, 16, 18, 20, 24 …).
7. **웹 페이지 기본 UI 느낌:**
   - The HTML wrapper has a radial-gradient body, an orange glow `box-shadow` around the screen, round (`border-radius:50%`) touch buttons with soft drop shadows, and `<kbd>` help text.
   - It looks like a generic web template, not the game's frame.
8. **글리프 아이콘:** ▼ ▶ ◀ 【】 are font glyphs, not drawn icons.
   - There are no emoji; I scanned all sources for code points ≥ U+2190 outside Hangul.
9. **연출:**
   - Menus appear instantly.
   - Fades are smooth alpha fades, which read as "video", not pixel.
   - There's no pressed state on buttons and no gamepad support.
