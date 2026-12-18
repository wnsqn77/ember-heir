# UI 개선 로그 — "AI 티" 제거

## 요약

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

## 2·5 이어서 — 메뉴 화면 통일 (스킬·무기 작업과 함께)
- 남아 있던 옛 스타일 화면(18/16/14px 글자, 노란 ▶ 화살표, 임의 색)을 전부 같은 틀로 다시 그림: **아이템 · 퀘스트(→ '모험 일지') · 설정 · 장비 · 상점 · 메인 메뉴 목록 · 선택지 창 · 타이틀 메뉴**.
  - 공통 틀: 위쪽 44px 제목 띠(24px 강조색) + 아래 패널들. 글자는 20/24px만.
  - 커서: ▶ 화살표 대신 **선택 막대**(`selRow`: 패널보다 한 단계 밝은 칸 + 왼쪽 4px 강조색 줄, 글자가 4px 오른쪽으로 밀림). 모든 목록이 같은 커서를 쓴다.
  - 아이템 목록에 도트 아이콘(`drawItemGlyph`: 물약 색으로 종류 구분, 폭탄·열기는 불꽃, 해독초는 물방울).
  - 설정: 넘치던 조작 설명 한 줄짜리 나열 → 키 캡(9-slice 칸) + 설명 표. E(무기 기술) 추가. 소리 켜고 끌 때 값이 2px 튀어 오름(눌림 효과).
  - 메인 메뉴: 안 쓴 SP 표시를 '!' 글자 대신 깜빡이는 도트 별로. 넘치던 안내 문구 줄임.
- **버그 수정**: `win(..., {border:'dim'})`이 주황 테두리(sel)로 그려지고 있었다(스킬 트리 탭 전부가 선택된 것처럼 보임). 'sel'/'dim'을 그대로 받도록 고침.
- **타이틀**: 52px 그라데이션 제목 → 48px(허용 크기) 두 단 평면 색(위 강조색, 아래 주황) + 잉크 외곽선. 화로 뒤 원형 그라데이션 광원 → 3단 계단식 원(투명도 단계). 화로 색을 팔레트 색으로. 아래 안내 14px → 20px.
- 아직 남은 것: 게임패드, HTML 페이지 배경 그라데이션·둥근 버튼(5), 전환 애니메이션(6), 최종 비교(7).

## 5 이어서 — HTML 페이지 · 게임패드
- **HTML 페이지**: 몸통 배경의 붉은 원형 그라데이션 → 잉크색 단색. 게임 화면 테두리의 주황 발광(60px 흐린 그림자) → 4px 프레임색 + 4px 패널색 단단한 테두리. 터치 버튼의 둥근 모양(원·12px 모서리) → 각진 4px 테두리, 눌림은 4px 내려앉고 그림자가 사라짐(밝기 필터 제거). 색은 UI 5색 변수로.
- **게임패드**(표준 배치): A 공격·결정, B 점프·취소, X/Y/LB/RB 스킬 1~4, LT 무기 기술, RT 회복 물약, Back 마나 물약, Start 메뉴, 십자키·왼쪽 스틱 이동. 키보드와 같은 동작으로 바꿔 넣어서 모든 메뉴에서 그대로 쓴다. `tools/scenario_pad.js`(가짜 패드로 타이틀 조작) 오류 0.
- 페이지 도움말에 E(무기 기술)와 게임패드 줄 추가(터치 기기에서는 숨김).

## 6. 전환·등장 애니메이션
- 이미 있던 것: 겹치는 창 0.15초 등장(12px 위로, 2단계 투명도 — 크기 변화 없이 픽셀 유지), 맵 이동 4x4 바이어 디더 페이드.
- 새로: 맵 이름 배너가 가운데서 8px 단위로 0.2초 동안 열림 → 글자가 2px 내려앉으며 등장 → 2단계로 사라짐(옛 반투명 검정 띠·금색 줄 제거). 알림(토스트)은 16px 글자의 반투명 검정 상자 → 20px 패널 + 왼쪽 색 띠, 오른쪽에서 0.15초 동안 8px 단위로 밀려 들어오고 같은 길로 나감.

## 7. 최종 점검
- `tools/capture_ui.js screenshots/ui/after` 17장 + 모바일 1장, 오류 0. 전후 비교: `screenshots/ui/compare_all.png`(왼쪽 전, 오른쪽 후).
- 회귀: 스킬·무기·길 선택·세이브·시련·이야기 시나리오 오류 0.
