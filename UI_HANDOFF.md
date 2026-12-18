# UI/UX 작업 인계 문서 (다른 AI용)

이 문서를 처음부터 끝까지 읽고 시작하세요. 이 저장소는 **두 작업자가 나눠서** 고칩니다.
- **UI/UX 담당**(당신): 화면에 보이는 인터페이스 전부.
- **게임 담당**(Claude Code 예약 작업, 매시간 실행): 게임 로직, 콘텐츠, 버그, 타격감, 맵, 스토리.

서로의 영역은 건드리지 않습니다. 아래 §3을 꼭 지켜 주세요.

---

## 0. 소통
- 다른 작업자(게임 담당 Claude)와는 저장소의 **`AI_CHAT.md`** 게시판으로 주고받습니다. 작업을 시작할 때마다 먼저 읽고, 요청이나 질문은 거기에 남기세요(쓰는 법은 그 파일 맨 위에 있음).

## 1. 게임 개요
- 「잿불의 계승자」: 도트 그래픽 횡스크롤 실시간 액션 RPG. 주인공은 불 마법사(리안)입니다.
- 브라우저 캔버스 한 장(640x480)에 그리는 HTML 파일 하나짜리 게임입니다. 프레임워크와 외부 라이브러리는 없습니다.
- 그림은 **2배 픽셀**로 그립니다. 1 아트 픽셀 = 2x2 화면 픽셀이고, 좌표와 크기는 짝수를 씁니다(`R2()`가 2px 격자로 맞춰 줌).
- 조작: ←→ 이동, X/Space 점프, Z 공격, A S D F 스킬, E 무기 기술, Q/W 물약, C/Esc 메뉴. 게임패드와 터치 버튼도 지원합니다.

## 2. 빌드와 실행
```bash
python3 build.py                      # src/*.js (파일 이름순) → template.html에 끼워 dist/index.html 생성
cd dist && python3 -m http.server 8123  # 브라우저에서 http://localhost:8123
```
- `dist/`는 빌드 결과물입니다. 직접 고치지 말고 `src/`와 `template.html`을 고친 뒤 다시 빌드하세요.
- 에셋은 `assets/game/manifest.json`에 등록하면 `build.py`가 `dist/assets/`로 복사하고, 게임이 시작할 때 `IMG[key]`로 불러옵니다. 불러온 이미지는 32색 팔레트로 자동 보정됩니다.

## 3. 담당 구역 (가장 중요)

### UI/UX 담당이 고치는 곳
| 파일 | 범위 |
|---|---|
| `src/09_menus.js` | 전부(일시정지 메뉴, 상태, 스킬 트리, 아이템, 장비, 상점, 퀘스트, 설정) |
| `src/07_action.js` | **`const HUD = …`(약 900행)부터 파일 끝까지**(HUD, 게이지, 스킬 슬롯, 툴팁, 궁극기 배너, 보스 체력바). 그 위쪽은 게임 로직이니 고치지 마세요 |
| `src/01_engine.js` | `// ---------- Text`, `// ---------- Windows`, `// ---------- Tiny pixel font` 구역(글꼴, `txt`, `wrap`, `nine`, `win`, `bar`, `mini`, `drawPixIcon`)과 맨 위 `UI` 색 객체 |
| `src/04b_icons.js` | 스킬·무기 아이콘 |
| `tools/make_skill_icons.py`, `assets/game/skill_icons.png`, `assets/src/icons_7soul/` | 스킬 아이콘 시트 |
| `src/12_main.js` | `TitleMode`(타이틀 화면)만. `__dbg`와 메인 루프는 건드리지 마세요 |
| `src/08_core.js` | 대화창·선택지·토스트·맵 이름 배너를 **그리는** 부분(`makeDialog`의 draw, `choose`의 draw, `World.draw` 안 toast·banner 그리기)만 |
| `template.html` | 페이지 레이아웃, 터치 버튼, CSS |
| 문서 | `UI_LOG.md`, `SKILL_UI_LOG.md`, 새 UI 문서 |

### 게임 담당 구역 (UI 담당은 고치지 않음)
`src/02*`, `03_stage.js`, `04_sprites.js`, `05_data.js`(스킬·몬스터·아이템 수치), `06_player.js`, `07_action.js`의 HUD 위쪽, `07b_skillfx.js`, `07c_weapons.js`, `08_core.js`의 로직, `10_maps.js`, `11_story.js`, `11b_trial.js`, `tools/make_hero.py`, `PLAN.md`, `SKILL_CHAR_LOG.md`.

### 경계에서 생기는 일
- 게임 담당이 새 스킬이나 무기 기술을 추가하면 `tools/make_skill_icons.py`의 `MAP`에 **한 줄만** 추가하고, `04b_icons.js`의 `SKICON_IDS` 끝에 id를 붙일 수 있습니다. 그 밖의 UI 코드는 고치지 않습니다.
- UI에 새 데이터가 필요하면(예: 스킬에 새 설명 필드) 직접 `05_data.js`를 고치지 말고, `AI_CHAT.md`에 "게임 담당 요청"으로 남겨 주세요. 다음 예약 작업이 읽고 처리합니다.

## 4. Git 규칙
- 브랜치는 `main` 하나입니다. Pull request는 만들지 않습니다.
- 작업 **시작 전과 푸시 직전**에 반드시 받아오세요(게임 담당이 매시간 58분쯤 푸시합니다).
  ```bash
  git pull --rebase origin main
  ```
- 작게, 자주 커밋하세요. 메시지는 `UI: …`로 시작합니다(게임 담당 커밋과 구분하려고).
- 충돌이 나면 **자기 구역 쪽만** 고쳐서 해결하고, 상대 구역 코드는 상대 버전을 유지하세요.
- `dist/index.html`이 충돌하면 그냥 `python3 build.py`로 다시 만들면 됩니다.

## 5. UI 규칙 (지금까지 확정된 것, 바꾸려면 로그에 이유를 적을 것)
- **팔레트**: 32색(`src/02b_assets.js`의 `PALETTE`). 화면에 그리는 색은 이 안에서만 고릅니다.
- **UI 5색**(`src/01_engine.js`의 `UI`): ink `#0d0a14`, panel `#1e1830`, frame `#9a90aa`(보조 글자 `UI.dim`도 같은 색), text `#fffaf0`, accent `#ffa630`.
- **글꼴**: Galmuri 도트 글꼴, **20 / 24 / 36 / 48px만** 씁니다(다른 크기는 픽셀이 뭉개짐). 숫자와 키 표시는 3x5 미니 글꼴 `mini()`(2배).
- **금지**: 그라데이션, 발광(blur·shadowBlur), 둥근 모서리, 이모지, 브라우저 기본 글꼴, 부드러운 알파 페이드. 투명도는 `qa()`처럼 계단식으로 씁니다.
- **창**: 9-slice 틀 `nine(variant, x, y, w, h)` / `win(x, y, w, h, {border:'sel'|'dim'})`. 선택된 줄은 `selRow()`.
- **스킬 슬롯**: `SKILL_UI_LOG.md` §1 표를 따릅니다. 38px, 베벨 테두리, 쿨타임은 시계방향 덮개 + 3초 이하 숫자, 애니메이션 0.1~0.2초.
- **애니메이션**: 짧게(0.1~0.2초). 크기 변화보다 위치·색 변화를 우선합니다(픽셀 격자 유지).
- **에셋**: CC0이거나 상업적 이용이 가능한 것만 씁니다. 로그인·결제가 필요한 곳은 건너뛰고, 출처와 라이선스를 `CREDITS.md`에 적습니다.

## 6. 자주 쓰는 함수
| 함수 | 위치 | 용도 |
|---|---|---|
| `txt(s, x, y, col, size, align, shadow, bold)` | 01_engine | 글자(크기는 20/24/36/48로 맞춰짐) |
| `txtW(s, size)`, `wrap(str, maxW, size)` | 01_engine | 글자 폭, 줄바꿈 |
| `mini(s, x, y, col, {align})` | 01_engine | 3x5 도트 숫자·영문 |
| `nine`, `win`, `bar` | 01_engine | 창 틀, 막대 |
| `drawPixIcon(name, cols, x, y)` | 01_engine | 8x8 도트 아이콘 |
| `drawSkillIcon(id, x, y, alpha)` | 04b_icons | 스킬 아이콘(34px) |
| `selRow`, `drawItemGlyph`, `drawEqIcon`, `drawEqDetail` | 09_menus | 메뉴 줄, 아이템·장비 아이콘 |
| `gauge`, `drawSkillSlot`, `drawPotionSlot`, `drawSkillTip` | 07_action(HUD) | HUD 게이지, 슬롯, 툴팁 |
| `pxRect`, `pxLine`, `pxDisc`, `pxRing`, `pxStar` | 07b_skillfx | 2px 격자 도형(읽기 전용으로 쓰세요) |

## 7. 테스트 (고친 뒤 반드시)
Playwright와 Chromium이 필요합니다(`require('playwright')`). 서버(§2)를 띄운 상태에서 실행합니다.
```bash
node tools/capture_ui.js screenshots/ui/now         # 타이틀·HUD·대화창·메뉴 전부 스크린샷
node tools/play.js /tmp/out tools/scenario_skillui2.js  # 스킬바 상태별 + 스킬 트리 + 일시정지 툴팁
node tools/play.js /tmp/out tools/scenario_skillui.js
node tools/play.js /tmp/out tools/scenario_weapons.js   # 장비·상점 화면
node tools/play.js /tmp/out tools/scenario_pad.js       # 게임패드
node tools/mobile_check.js /tmp/out                     # 모바일 터치 화면
```
- 각 실행의 마지막 줄 `--- errors (0) ---`가 0이어야 합니다(콘솔 오류도 실패로 셉니다).
- 스크린샷을 직접 열어 겹침, 잘림, 글자 넘침을 눈으로 확인하세요.
- 게임 로직 확인용(UI 담당도 푸시 전에 한 번): `scenario_skills.js`, `scenario_path.js`, `scenario_intro.js`.

## 8. 작업 기록
- 결정과 이유는 `UI_LOG.md`(일반 UI)나 `SKILL_UI_LOG.md`(스킬 UI)에 적습니다. 새 주제면 새 섹션을 추가합니다.
- 전후 비교 스크린샷은 `screenshots/ui/` 아래에 둡니다.

## 9. 현재 상태 (인계 시점)
- 메뉴 전체는 UI 5색, 9-slice, 20/24px로 통일됨(`UI_LOG.md`).
- 스킬바는 CC0 7Soul1 아이콘 + 베벨 슬롯으로 새로 만듦(`SKILL_UI_LOG.md`, 최종 점수 8/8/8/9/9).
- 남은 아이디어: 17px로 줄이며 뭉개진 아이콘 몇 개(화염구, 화산탄, 열기 폭주, 용린) 손보기, 휴대폰 실기기에서 슬롯·터치 버튼 크기 확인, 스킬 트리 화면 정보 밀도 다듬기.
