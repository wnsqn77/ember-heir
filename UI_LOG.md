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

## 2~4. 폰트·디자인 규칙·HUD (진행분)
- **폰트**: Galmuri11/Galmuri9(OFL) 사용. 흐릿함 테스트 결과 20/24/36/48px에서만 선명 → `setFont`가 이 크기로 강제 스냅, 굵게는 24px 이상만.
- **글자 그림자**: 블러 없는 2px(1 아트픽셀) 잉크색 하드 그림자로 통일.
- **색**: UI 5색 `ink #0d0a14 / panel #1e1830 / frame #9a90aa / text #fffaf0 / accent #ffa630`. HP·MP·열기 게이지 색은 그래픽 예외로 문서화.
- **9-slice 테두리**: `nine()` 하나로 panel/sel/dim/press 4종. 모든 `win()`은 4px 그리드에 스냅.
- **HUD**: 하단 52px 띠를 없애고(VIEW_H = H) 화면 전체를 플레이 영역으로. 좌상단에 레벨 엠블럼+HP(칸 눈금)/MP/열기 게이지, 숫자 없음. 우하단에 스킬 4칸+물약 2칸. 3x5 도트 숫자 폰트 `mini()`와 도트 아이콘 `PIXICON`을 새로 그림(이모지·글리프 대체).
- **피격 피드백**: HP 감소 시 0.25초 ±2px 흔들림, 0.1초 흰 번쩍임, 깎인 만큼 흰 잔상 바가 천천히 줄어듦. HP 30% 이하에서 바 점멸.
- **보스 바**: 처음엔 하단 중앙에 두었으나 스킬 칸과 겹쳐 → 우상단(히어로 클러스터 반대편)으로 이동. 퍼센트 숫자 제거.
