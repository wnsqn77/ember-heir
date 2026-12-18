# 맵 · 몬스터 추가 · 출구 · 지도 UI 사양 (REQ-DEV-001 ~ 005)

작성: 디자인팀 · 2026-12-18 · 기준: `assets/ART_GUIDE.md`
사용자 지시(`handoff/dev_outbox.md`에 옮겨 적힌 3건): ① 맵·몬스터 추가와 맵 정보·지도 ② 맵 밀도 보강 ③ 포탈이 눈에 띄게.

## REQ-DEV-001 그을린 오솔길 (불탄 숲)

### 배경 3층 — 완료 (코드로 만듦)
`assets/design/out/burnt/` — `burnt_back.png`, `burnt_middle.png`, `burnt_front.png`, `burnt_lights.png` (각 272×160, 좌우 이어짐, 32색 그대로)
- 기존 CC0 숲 층(`forest_*`)을 `assets/pipeline/burnt_forest.py`로 다시 칠했다. 먼 숲 = 연기 낀 갈색, 중간 = 숯 보라검정 + 윗면에 불씨빛 1px, 앞 = 검은 줄기 + 탄 흙, 빛줄기 = 붉은 연기.
- 미리보기: `assets/design/preview/burnt_forest.png`
- 적용: `BG_SPEC.ashwood.layers`의 키를 `burnt_back`/`burnt_middle`/`burnt_front`로 바꾸고 `mode: 'ember'`는 빼야 한다(이미 색을 입혔으므로). 게임의 원경 흐림(`bgMute`)을 거치면 더 어두워지니, 넣은 뒤 화면을 보고 흐림 값을 정한다.
- 잎 덩어리는 줄기와 붙어 있어 떼지 않았다. 타다 남은 잎으로 읽힌다.

### 바닥 타일셋 — 새 그림 필요 (프롬프트)
`tiles_burnt.png`, 16×16 × 7칸 이상, 한 줄: [표면 A][표면 B][표면 C][속 흙 A][속 흙 B][왼쪽 모서리][오른쪽 모서리]
- 색: 탄 흙 `#2a1a18` `#4a2e22` `#6e4630`, 재 `#4e4264` `#6e6284`, 불씨 점 `#c63a34` `#ef6a3a`(한 칸에 1~2px만). 빛은 왼쪽 위.
- 프롬프트: `16x16 pixel art ground tile set for a 2D side-scroller, burnt forest floor, charred dark brown earth with grey ash on top and a few tiny orange embers, 7 tiles in one row: 3 top surface variants, 2 inner dirt variants, left edge, right edge, seamless` + 공통 꼬리(외곽선 문구는 빼고 `light from upper left`).
- 후처리: `python3 assets/pipeline/pixel_fix.py raw/tiles_burnt.png out/tiles_burnt.png --block <AI 블록 크기> --outline off` 후 16px 격자인지 확인.

### 소품 4종 — 새 그림 필요
| 파일 | 크기 | 프레임 | 프롬프트 앞부분 |
|---|---|---|---|
| `prop_burnt_stump.png` | 24×20 | 1 | `burnt tree stump, charred black wood, cracks with faint orange` |
| `prop_burnt_log.png` | 48×16 | 1 | `fallen burnt tree log lying on the ground, charred black and dark brown` |
| `prop_ash_pile.png` | 20×10 | 1 | `small pile of grey ash with a few embers` |
| `prop_ember.png` | 8×12 | 2 | `small dying campfire ember, two frames, orange and red` |
피벗: 아래 가운데. 외곽선 `#0d0a14`. 기존 소품(`cem_tree_*` 등)처럼 배율 2로 그린다.

## REQ-DEV-002 새 몬스터 3종

**사용자 지시와 겹치는 점:** 사용자가 "몬스터·이펙트는 불꽃 해골처럼 고운 도트로 통일"을 지시했다(`monsters_fx.md` 1-1). 그래서 요청서의 크기(그림 px, 배율 2 기준)를 **2배로 그리고 배율 1로 쓴다**. 화면 크기는 요청과 같다.

| 파일 | 요청 크기 | 고운 도트 칸 | 프레임 | 프롬프트 앞부분 |
|---|---|---|---|---|
| `m_ashwolf.png` | 56×32 | **112×64** | 걷기 4 + 돌진 2 = 6 | `lean wolf with charcoal grey fur, ash flakes and tiny glowing ember specks in the fur, red eyes, running pose` |
| `m_cinderwisp.png` | 48×40 이하 | **96×80** | 떠다니기 4 | `floating ghost made of smoke and ash, its tail breaking apart into grey ash and orange sparks, hollow eyes` |
| `m_charbrute.png` | 44×52 | **88×104** | 걷기 4 + 공격 4 = 8 | `hulking brute made of burnt charcoal chunks, glowing orange cracks between the pieces, heavy arms` |

- 오른쪽을 봄, 피벗 발 가운데, 가로 한 줄 시트, 32색. 외곽선 `#0d0a14`.
- AI는 같은 몬스터를 여러 프레임 일관되게 못 그리므로: **키 포즈 1장**을 만들어 확정 → 나머지 프레임은 도트 작업자, 또는 키 포즈를 부위별로 잘라 코드로 움직임(다리 2px 위아래, 몸 1px 흔들림). 지금은 개발팀의 색바꾸기 대체본을 유지한다.
- 대체본도 고운 도트로 맞춘다: `m_wolfs_f2`, `m_sghost_f2`, `m_thing_f2`(이미 `assets/design/out/fine/`에 있음)에 `mode: 'ember'`.
- 후처리: `python3 assets/pipeline/pixel_fix.py raw/ashwolf_key.png out/ashwolf_key.png --height 60 --cell 112x64 --foot 2`

## REQ-DEV-003 출구 아치·이정표 (포탈)

개발팀이 엔진 그림(M1: 돌 아치 + 화살표 + 이름표)을 먼저 넣었다. 그림 버전 사양:

| 파일 | 크기 | 프레임 | 내용 |
|---|---|---|---|
| `door_arch_stone.png` | 26×44 | 1 | 회색 돌 아치(`#342a48` `#4e4264` `#6e6284`), 안쪽 어두운 통로(`#0d0a14` `#1e1830`) |
| `door_arch_wood.png` | 26×44 | 1 | 나무 문틀(`#4a2e22` `#6e4630` `#94663e`) |
| `door_arch_ice.png` | 26×44 | 1 | 얼음 아치(`#2e5284` `#4a7eb6` `#82b6e2` `#c4e8ff`) |
| `exit_signpost.png` | 16×32 | 2 | 나무 이정표 + 천 조각 펄럭임(`#c63a34` `#ef6a3a`) |

- 모든 아치: 위 쐐기돌 자리 **4×3 px 투명**(엔진이 열림=주황, 잠김=빨강으로 칠함), 쐐기돌 자리는 가로 가운데(x 11~14, y 1~3).
- 눈에 띄게 하는 원칙(발광 금지): ① 통로 안쪽을 가장 어두운 색으로 채워 주변과 명도 대비 최대 ② 아치 테두리 윗면에 가장 밝은 램프 색 1px ③ 엔진의 깜빡이는 화살표와 같은 강조색(`#ffa630`)은 쐐기돌에만.
- 프롬프트: `stone archway doorway for a 2D side-scroller, front view, dark passage inside, empty keystone slot at the top center, grey stone blocks` (나무·얼음은 재질 단어만 바꿈) + 공통 꼬리(`light from upper left`).
- 후처리: `pixel_fix.py ... --height 44 --cell 26x44 --foot 0`, 그 뒤 쐐기돌 자리 4×3을 투명으로 확인.

## REQ-DEV-004 지도·맵 정보 UI 그림

| 파일 | 칸 | 개수 | 내용 |
|---|---|---|---|
| `ui_mapicons.png` (노드) | 16×16 | 7 | 마을(지붕), 들판(풀), 숲(나무), 동굴(입구), 설원(눈 결정), 성채(탑), 안 간 곳(?) |
| `ui_mapicons.png` (표시, 같은 줄 뒤에) | 8×8 | 5 | 상자 닫힘, 상자 열림, 세이브(모닥불), 보스(해골), 현재 위치(아래 화살표) |
| `ui_mapbg.png` | 320×200 | 1 | 어두운 판(`#1e1830` 바탕), 가장자리 1px `#9a90aa`/`#0d0a14`(UI_GUIDE 슬롯 테두리와 같은 규칙), 안쪽에 흐린 지형 무늬(`#342a48` 체커 디더) |

- 한 시트에 크기가 섞이면 manifest의 `fw`가 하나라 못 나눈다 → **두 파일로 나눈다**: `ui_mapnodes.png`(16×16 ×7), `ui_mapmarks.png`(8×8 ×5). 요청서의 `ui_mapicons.png` 한 파일 안은 개발팀이 정하는 것으로 Q-DSN-003에 올렸다.
- UI 5색 + 램프 색 소수만. 아이콘 외곽선 ink, 빛 왼쪽 위. 그라데이션·발광·둥근 모서리 금지.
- 8×8·16×16은 AI가 잘 못 그린다. 추천: 이미 쓰는 CC0 아이콘 팩(7Soul1, `CREDITS.md`)이나 OpenGameArt의 CC0 아이콘 팩에서 상자·해골·모닥불을 골라 `pixel_fix.py --height 8`로 줄인다. AI를 쓴다면: `tiny 16x16 pixel art map icon of a <village / grassy field / forest / cave entrance / snowflake / castle tower>, readable silhouette, dark outline`.
- 지도 바탕(`ui_mapbg.png`)은 9-slice 창 + 코드 체커 무늬로도 충분하다(개발팀 대체안과 같음). 그림 버전은 우선순위 낮음.

## REQ-DEV-005 기존 맵 밀도

맵마다 바닥 표면 변형 2종(16×16) + 작은 소품 3종(바닥 피벗).

| 맵 | 표면 변형 2 | 소품 3 |
|---|---|---|
| 평원 | 풀 무성, 작은 꽃 | 돌무더기, 나무 울타리 조각, 들꽃 덤불 |
| 숲 | 드러난 뿌리, 버섯 | 쓰러진 통나무, 고사리, 이끼 낀 바위 |
| 광산 | 광석 박힌 바닥(주황), 레일 | 광차, 나무 버팀목, 곡괭이 꽂힌 돌 |
| 설원 | 얼음 금, 눈더미 | 얼어붙은 덤불, 눈 덮인 바위, 고드름 바위 |

- 기존 타일과 같은 외곽선·명암(빛은 왼쪽 위), 각 맵의 `THEMES` 색과 같은 램프.
- 프롬프트 틀: `16x16 pixel art ground tile for a 2D side-scroller, <맵> floor, <변형>, seamless left and right` / `small pixel art prop for a 2D side-scroller, <소품>, sitting on the ground`.
- 코드로 먼저 할 수 있는 것: 기존 CC0 소품을 맵 색으로 다시 칠해 돌려 쓰기(개발팀이 이미 하는 방식). 새 그림은 우선순위 낮음(요청서와 같음).
