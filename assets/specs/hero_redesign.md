# 주인공(리안) 리디자인 + 스킬트리 외형 사양

작성: 디자인팀 · 2026-12-18 · 기준: `assets/ART_GUIDE.md`

## 0. 2026-12-18 비율 재결정 (REQ-DEV-007)

> 사용자 최신 지시(09:35): 주인공은 「RPGG2」 정도 비율로. 비슷한 비율의 게임 캐릭터를 찾아 레퍼런스. 그 전 지시(09:23): SD(2등신) 아님, 늘씬한 캐릭터, 색감은 배경·NPC(Gothicvania)와 비슷하게. 리안 = 검은 머리 + 마법사 모자 + 불꽃 지팡이 + 목도리, 카엘 = 흰 백발 + 깃이 올라간 긴 코트 + 얼음 지팡이.
> **이 절이 아래 1~4절의 비율·칸·도트 크기 수치보다 우선한다.** (2절의 '주인공도 고운 도트(칸 96, 배율 1)로 확정'(RES-DSN-009)과 `hero_f2.png`는 이 결정으로 취소한다.)

### 0-1. 레퍼런스 측정 (그림은 저장소에 넣지 않음, 수치·링크만)

키는 외곽선 포함 그림 px. '측정'은 파일에서 직접 잰 값, '추정'은 스크린샷·문헌으로 어림한 값이다.

| 대상 | 키 (그림 px) | 등신 | 머리 | 외곽선 | 명암 | 근거 / 링크 |
|---|---|---|---|---|---|---|
| **RPGG2** (도트 방치형 RPG, 개발사 Mighty Stone Games [확인필요: 앱 정보 집계 사이트 기준, 공식 스토어 페이지 못 찾음]) | 약 34~36 (뿔·장식 포함, 추정) | 약 4~4.5 | 투구 7~8 (폭 9~10) | 1px 검정 전체 외곽선, 안쪽은 어두운 색으로 구분. 홍보 그림은 바깥에 흰 테두리를 한 번 더 두름(게임 안 그림은 [확인필요]) | 재질마다 3~4단 + 금속에 밝은 하이라이트 1단, 대비 강함 | 사용자 제공 스크린샷(356×200, 홍보 배너, 그림 1px ≈ 화면 3.3px로 추정) · [skich.app/games/rpgg2-rpg](https://skich.app/games/rpgg2-rpg) |
| 마을 NPC 모자 쓴 남자 `npc_hatman_idle` (Gothicvania, CC0) | 45 (모자 포함, 측정) | 약 6 | 7 (12~18행) | 검정 외곽선 없음, 가장 어두운 옷 색이 테두리 | 2~3단, 한 줄 2~5색, 전체 9색 | `assets/game/npc_hatman_idle.png` · [Gothicvania Town](https://opengameart.org/content/gothicvania-town) |
| 마을 NPC 수염 남자 `npc_bearded_idle` | 42 (측정) | 약 4.5 | 9~10 | 위와 같음 | 2~3단, 10색 | `assets/game/npc_bearded_idle.png` |
| 마을 NPC 여자 `npc_woman_idle` | 40 (측정) | 약 4.5 | 9 (보닛 포함) | 위와 같음 | 2단, 6색 | `assets/game/npc_woman_idle.png` |
| 기존 주인공 `hero.png` idle0 | 46 (측정, 48칸) | 약 2.5 (머리+모자 약 21행이 키의 46%) | 8 + 모자 12 | 1px 검정 | 2~3단, 28색(색 키 포함) | `assets/game/hero.png`, 30프레임 |
| Gothicvania Church 팩 플레이어 (ansimuz, CC0) | 칸 약 24×36 (작가 댓글), 키 32~34 추정 | [확인필요] | [확인필요] | 검정 외곽선 없음(팩 공통) | 2~3단 | [ansimuz.itch.io/gothicvania-church-pack](https://ansimuz.itch.io/gothicvania-church-pack) · 최신 팩은 칸 160×90으로 통일([devlog](https://ansimuz.itch.io/gothicvania-cemetery/devlog/801897/fixed-sizes-of-the-sprites)) |
| Blasphemous 주인공 (The Game Kitchen) — '늘씬함' 위쪽 끝 | [확인필요] 내부 해상도 640×360 기준 약 60~70 추정 | 약 6~7 추정 | [확인필요] | 검정 외곽선 대신 어두운 색 | 4~5단, 어둡고 채도 낮음 | [위키백과](https://www.wikipedia.com/wiki/Blasphemous_(video_game)) · 해상도 근거 [Steam 토론](https://steamcommunity.com/app/774361/discussions/0/1629663905415486559) |
| Castlevania: SotN 알루카드 (Konami) — '늘씬함' 위쪽 끝 | [확인필요] 약 48 추정 | 약 7 추정 | [확인필요] | 셀렉티브(어두운 색) | 4~5단 | [The Spriters Resource](https://www.spriters-resource.com/psx_ps2/cvsotn) (열람 못 함, 수치 미확인) |

정리:
- RPGG2는 2등신 SD가 아니라 **4~4.5등신**이다. 큰 투구·어깨 장식으로 머리 쪽이 무겁지만 몸과 다리는 사람 비율이다. 검정 외곽선이 굵게 보이고 금속 하이라이트로 대비가 강하다.
- 우리 마을 NPC도 **4.5~6등신**(키 40~45)이라 RPGG2 비율과 같은 범위다. Blasphemous·SotN 같은 6~7등신은 이 화면(640×480, 배율 2)에서 머리가 5~6px로 작아져 얼굴·모자가 안 읽히므로 위쪽 한계로만 본다.
- 조사 한계: 이 세션의 네트워크에서 skich.app·스토어 페이지를 열 수 없어 RPGG2 수치는 사용자 스크린샷 한 장에서 잰 추정값이다. 게임 안 캐릭터(배너가 아닌 실제 전투 화면) 크기는 [확인필요].

### 0-2. 확정안

| 항목 | 값 | 근거 |
|---|---|---|
| 등신 | **약 4.5등신** (머리 8, 정수리~발 37 칠한 줄, 외곽선 포함 38) | RPGG2(4~4.5)와 NPC(4.5~6)의 겹치는 범위. 최신 지시 우선 |
| 키 | 리안 **모자 포함 46** 그림 px(화면 92), 정수리~발 38(화면 76). 카엘 머리칼 포함 46, 정수리~발 39 | NPC 모자 쓴 남자 45와 같은 키 → 같은 세계의 사람. 엔진의 `npcHeight`(주인공 76)와도 맞음 |
| 몸 나눔 | 머리 8 / 목도리·몸통(어깨~가랑이) 약 12 / 다리 17~18(키의 약 47%) / 어깨 폭 8 / 머리 폭 7 | 다리가 키의 절반 가까이 → '늘씬' |
| 칸 | **48×48 유지** | 지금 `drawHeroSprite`(48칸을 96으로 그림)와 `hero_anchors.json` 좌표계를 그대로 씀 |
| 도트 크기 | **배율 2** (그림 1px = 화면 2px) | RPGG2의 굵은 도트, NPC·타일(배율 2)과 같은 도트 → 같은 세계. 고운 도트(배율 1)는 몬스터·이펙트만 |
| 피벗 | 발 마지막 칠한 줄 = 44행, 외곽선 45행(칸 아래에서 2px 위), 몸 중심 x = 24 | 기존 `hero.png`와 같음 → 히트박스(22×64 화면 px)와 그리기 위치 코드 그대로 |
| 프레임 | **30프레임, 순서 유지** (`src/04_sprites.js` `heroFrame` 주석: 0-3 idle, 4-9 run, 10 rise, 11 fall, 12-14 cast, 15 hurt, 16-17 climb, 18 dash, 19 ult, 20 launch, 21 apex, 22 fall2, 23 land, 24 turn, 25 windup, 26 hurt2, 27-29 death) | 엔진 프레임 선택 코드를 안 바꿈 |
| 외곽선·광원 | 바깥 1px `#0d0a14`. 안쪽 부위 경계는 뒤 부위의 가장 어두운 색. 지팡이 불꽃·얼음은 검정 대신 램프의 가장 어두운 색(`#5a1424`/`#121c38`). 빛은 오른쪽 위 | ART_GUIDE 4절. RPGG2처럼 검정 외곽선으로 실루엣을 또렷하게 |
| 색 | 외곽선 포함 **16색 이하**, 32색 팔레트만. 로브는 어두운 와인(Gothicvania NPC 조끼와 같은 계열), 목도리·불꽃만 밝은 주황~노랑 | 사용자 지시(배경·NPC 색감) + ART_GUIDE 1절('불은 주인공의 색') |

충돌 기록:
- 인수인계(`docs/archive/DESIGN_HANDOVER_old.md` 4절) '5~6등신, 키 34~44' → 최신 지시(RPGG2 비율)에 따라 **4.5등신, 모자 포함 46**으로 바꿈. 정수리~발 38은 인수인계 범위(34~44) 안이다.
- RES-DSN-009 '주인공도 고운 도트(칸 96, 배율 1)' → **배율 2 유지**로 바꿈(RPGG2 굵은 도트 + NPC와 같은 도트 크기). `assets/design/out/fine/hero_f2.png`는 쓰지 않는다.
- 외곽선: Gothicvania NPC는 검정 외곽선이 없지만 ART_GUIDE·RPGG2 모두 1px 검정 외곽선 → 주인공은 외곽선을 둔다(배경 인물과 구분되는 효과도 있음).

### 0-3. 시안 (idle 키 포즈, 코드로 픽셀을 찍음)

생성: `python3 assets/pipeline/hero_v3.py` → `assets/design/out/hero_v3/`

| 파일 | 내용 | 정수리~발 / 머리 | 색 수 |
|---|---|---|---|
| `lian_A.png` | **A 4.6등신 (추천)** — 확정안 그대로 | 38 / 8 | 16 |
| `lian_B.png` | B 5.4등신 — 날씬, 머리 7, 모자 낮음 | 39 / 7 | 16 |
| `lian_C.png` | C 3.9등신 — 머리 9, 어깨 10, 묵직(RPGG2 갑옷 캐릭터 쪽) | 36 / 9 | 16 |
| `kael_A.png` | 카엘, A 비율: 흰 백발, 귀 높이까지 선 깃, 발목까지 긴 코트, 얼음 결정 지팡이 | 39 / 8 | 16 |

모두 48×48, 1프레임, 32색 팔레트 밖 색 0개, 반투명 0개(`report.json`).
미리보기: `assets/design/preview/hero_v3_lineup.png`(게임 화면 픽셀: 주인공·NPC 배율 2, 고운 도트 몬스터 배율 1, 평원 배경), `hero_v3_lineup_x3.png`(×3), `hero_v3_closeup_x8.png`(시안 ×8), `hero_v3_silhouettes.png`(검은 실루엣 ×4).

A를 추천하는 이유: 머리 8px이라 눈·모자 띠·앞머리가 배율 2에서 읽히고(B는 머리 7이라 얼굴이 2~3px로 줄어듦), 몸·다리는 NPC와 같은 사람 비율이다(C는 실루엣이 기존 주인공의 꼬마 느낌에 가까워짐). 키가 NPC 모자 쓴 남자와 거의 같아 '같은 세계'로 보이고, 목도리·불꽃만 밝아 주인공이 구분된다.

### 0-4. 다음 단계 (30프레임 제작)

1. `hero_v3.py`에 포즈 값(몸 기울기, 팔·지팡이 각도, 다리 위치, 목도리 펄럭임, 위아래 흔들림)을 받는 함수를 만들고 30프레임을 순서대로 뽑는다(`assets/sd/make_sd.py`의 pose 구조와 같은 방식). 리안 약 1~1.5일, 카엘은 같은 뼈대에 부위만 바꿔 약 0.5일.
2. **색 키 시트로 내보내기:** 엔진은 `HERO_KEY`의 정확한 색을 찾아 `HERO_LOOKS`로 바꿔 칠한다. 새 시트도 재질별로 키 색(모자 `hat0~2`, 로브 `rb0~2`, 목도리 `cp0~2`, 장식 `tr0~1`·`band`, 불꽃 `gm0~2`, 머리 `hair0~1`)으로 칠한 판을 따로 내보내야 한다. 시안처럼 머리와 바지에 `#1e1830`(=`hat0` 키)을 쓰면 외형이 바뀔 때 함께 바뀌므로, 제작본에서는 머리·바지·부츠를 키 색과 겹치지 않는 색으로 고른다.
3. `hero_anchors.json` 부착점 30프레임 다시 뽑기(2단계 스킬트리 파츠용). 머리 위치가 바뀌므로 파츠 좌표도 다시 확인.
4. 초상화(`heroPortrait` 16×16)는 이번 비율과 무관하지만 머리 모양(앞머리·모자)을 시안에 맞춰 손볼 수 있다(선택).
5. 미리보기 GIF(idle·run·cast)와 실제 게임 스크린샷으로 확인.

### 0-6. 사다리 프레임 추가 → 36프레임 (2026-12-18, 사용자 "사다리 올라가는 모션도 아쉬워")

`hero_v3.py`의 `FRAMES`/`POSES`에 뒷모습 사다리 6프레임을 붙였다(`climb_back()`). 0~29번은 한 픽셀도 바뀌지 않았다(다시 뽑아 비교함).
시트는 **1728×48 (48칸 × 36)**. 같은 피벗(아래쪽 발 줄 44, 몸 중심 x 24), 같은 HERO_KEY 색, 32색만.

| 번호 | 이름 | 내용 |
|---|---|---|
| 30 | climbB0 | 왼손 위(가로대 잡기) + 오른발 올림, 몸 왼쪽 1px |
| 31 | climbB1 | 끌어올림(몸 1px 위), 두 손 중간 |
| 32 | climbB2 | 오른손 위 + 왼발 올림, 몸 오른쪽 1px (30의 반대) |
| 33 | climbB3 | 끌어올림(31의 반대쪽) |
| 34 | climbI0 | 매달려 멈춤: 두 손 같은 가로대, 한 발 한 칸 위 |
| 35 | climbI1 | 숨 내쉼: 몸 1px 처짐(손은 그대로) |

- 손 간격 12px(사다리 기둥 바깥쪽), 손 높이 차 10px = 가로대 2칸(가로대 5그림px 간격, `ladderTile`). 지팡이는 등에 사선으로 메고 끈(허리띠 색)이 보인다. 리안은 목도리 꼬리가 등 가운데로 흔들린다.
- 엔진 적용 제안(대빵): `heroFrame`에서 `h.climb`일 때 움직이면 `30 + floor(climbT*8) % 4`(초당 8프레임, 오르내릴 때만 `climbT` 증가), 멈추면 `34 + floor(anim*2) % 2`. 16·17번은 그대로 남겨 둠(호환).
- 미리보기: `assets/design/preview/hero_v3_{lian,kael}_climb.gif`(사다리 배경, 가로대가 내려가며 오르는 느낌), `_climbidle.gif`, 비교용 `_climb_old.gif`, 전체 격자 `hero_v3_frames_x3.png`.
- 부착점: `hero_anchors.json`에 30~35번 추가(뒷모습이라 `face`는 뒤통수 가운데, `hand_l`/`hand_r` 추가).

### 0-7. 통일 패스 (2026-12-18, 사용자 "주인공이 NPC·몬스터와 이질감, 싸구려 같다")

`assets/pipeline/hero_unify.py`가 같은 포즈 모델(36프레임)을 Gothicvania 마감으로 다시 칠한다 → `assets/design/out/unify/{lian,kael}_sheet.png` (1728×48, 칸·순서·피벗·키 색 그대로, 코드 변경 없음).

측정한 차이 (Gothicvania NPC 4명 + 교단원·해골·불꽃 해골, 원리만 참고):

| 항목 | Gothicvania NPC | hero_v3 | 통일 패스 |
|---|---|---|---|
| 키(그림 px) | 37~45 (hatman 45, woman 40, bearded 42, oldman 37) | 44 (모자 포함), 몸 37 | 같음 |
| 머리:몸 | 약 4.5~5등신 | 4.6등신 | 같음 (아래 충돌 참고) |
| 외곽선 | 검정이 아님: 가장자리 픽셀의 60~80%가 재질의 가장 어두운 색(와인 `#421e2f`, `#5a1236`, 갈색 `#331a19`) | 사방 1px 검정 `#0d0a14` (스티커처럼 떠 보임) | 빛 받는 재질은 그 재질 계열 어두운 색(갈색 `#4a2e22`/남색 `#121c38`/보라 `#3a2a5a`), 검정은 발밑과 아주 어두운 재질(머리·모자) 둘레만 |
| 명암 | 덩어리 모양 따라 2~3단, 빛 쪽 가장자리 1px 밝게, 그림자 쪽 어둡게 | 줄마다 왼쪽 1/3 어둡게·오른쪽 1/3 밝게 → 로브에 세로 줄무늬 | 가장자리 기준 명암(빛 = 위·오른쪽 가장자리, 그림자 = 왼쪽·아래 가장자리) |
| 색 수 | 5~13색, 따뜻한 와인·갈색 위주, 채도 낮음 | 25~26색, 남색 바지가 몸을 위아래로 끊음, 주황 목도리가 가장 튐 | 리안 바지 갈색·신발 짙은 보라로 따뜻하게. 제안 색표 `unify`(목도리 한 단 어둡게, 띠 금색→황토) [확인필요: HERO_LOOKS 채택 여부] |
| 광원 | 왼쪽 위·오른쪽 위 섞임(팩마다 다름) | 오른쪽 위 | 오른쪽 위 유지 |
| 디더 | 캐릭터에는 없음 | 없음 | 없음 |

미리보기: `assets/design/out/unify/compare_ingame.png`(게임 화면 픽셀, 32색 맞춤 후), `compare_x5.png`(그림 px 확대), `frames_x3.png`(36프레임).
남은 차이: NPC는 팔다리가 가늘어지는 곡선 실루엣인데 주인공은 직사각형 부위 조합이라 여전히 딱딱하다. 이건 칠하기가 아니라 형태 문제라 포즈 모델의 팔·다리 모양(`line`/`rect`)을 손으로 다듬는 2차 작업이 필요하다.

### 0-8. unify2: ansimuz Gothic Hero 기반 주인공 (2026-12-18, 팀 결정 — 최신 사용자 지시 "통일, 싸구려 같다"가 예전 모자·비율 방향보다 우선)

`assets/pipeline/hero_gothic.py` → `assets/design/out/unify2/{lian,kael}_sheet.png` (1728×48, 36프레임, hero_v3와 같은 순서·칸·피벗·HERO_KEY 색).
원본: Gothicvania Patreon Collection의 Gothic-hero / Gothic-hero-p2 (Luis Zuno @ansimuz, CC0 — 묶음 안 `public-license.txt` 확인).

| 우리 프레임 | 원본 | 손질 |
|---|---|---|
| 0-3 idle | idle 0-3 | 색만 |
| 4-9 run | run 0,2,4,6,8,10 (12장 중 6장) | 색만 |
| 20 launch / 10 rise / 21 apex / 11 fall / 22 fall2 | jump 0 / 1 / 2 / 3 / 4 | 발 높이 0/4/7/6/2 |
| 23 land | crouch 1 | — |
| 25 windup, 12-14 cast | attack 1, 2, 3, 4 | 칼 궤적·칼날 지움, 주먹에 세운 짧은 막대 + 불씨(키 gm) |
| 15 hurt / 26 hurt2 | hurt 2 / hurt 1 | — |
| 16-17 climb(예전) | jump-climb 4, 5 | — |
| 18 dash | run 5 | 발 1 띄움 |
| 19 ult | jump-attack 5 | 치켜든 칼 → 막대 + 불씨 |
| 24 turn | crouch 0 | — |
| 27-28 death | hurt 1, crouch 2 | — |
| 29 death2 | idle 0 눕힘 | 망토를 떼고 바닥에 깔린 천으로 다시 그림, 바닥 외곽선 |
| 30-35 사다리 | jump-climb 4·5 (매달려 손 뻗기) | 팩에 사다리 동작이 없어 옆모습 매달림 2포즈를 1px 오르내림으로 번갈아 씀 [확인필요] |

- 색: 망토 = rb 키(엔진 hero0 = 진홍, kael = 남색), 머리 = hair 키(hero0 = 짙은 회보라, kael = 흰색), 막대 끝 = gm 키. 갑옷은 리안 = 가죽·황동(키 아님 `#bf9058` `#94663e` `#6e4630`), 카엘 = 강철(어깨 빛 tr1 키 + `#9a90aa` `#6e6284`). 몸 검정 `#0d0a14`. 32색 + 키 색만, 반투명 0. **HERO_LOOKS를 켠 채 쓰는 시트**다(`*_look.png`는 엔진이 칠한 결과 미리보기).
- 48칸에 넣느라 뒤로 길게 날리는 망토 끝이 잘리는 프레임이 있다(run, cast, dash, launch). 잘린 가장자리는 망토의 가장 어두운 색으로 닫았다.
- `hero_anchors.json`(스킬트리 장식 부착점)은 hero_v3 포즈 기준이라 이 시트와 맞지 않는다 [확인필요: 장식 파츠를 쓰면 다시 뽑아야 함].

### 0-5. 30프레임 시트 1차 (A 채택, 2026-12-18)

대빵 결정으로 리안 A·카엘 A를 채택했고, 같은 스크립트(`hero_v3.py`, 포즈 표 `POSES`)로 30프레임을 뽑았다.

| 파일 | 크기 | 내용 |
|---|---|---|
| `assets/design/out/hero_v3/lian_sheet.png` | 1440×48 (48칸 × 30) | 리안, `heroFrame` 순서, **HERO_KEY 키 색**으로 칠함 |
| `assets/design/out/hero_v3/kael_sheet.png` | 1440×48 | 카엘(긴 코트·백발·얼음 결정 지팡이), 같은 순서·같은 키 색 규칙 |
| `assets/specs/hero_anchors.json` | — | 부착점 30프레임(`frames` = 리안, `kael_frames` = 카엘, `old_hero_png` = 예전 `hero.png` 값 보관) |
| `assets/design/preview/hero_v3_frames_x3.png` | — | 30프레임 격자(리안=hero0, 카엘=kael 색표로 엔진과 같게 칠한 모습) |
| `assets/design/preview/hero_v3_{lian,kael}_{idle,run,cast,jump}.gif` | — | 동작별 GIF(×4) |
| `assets/design/preview/hero_v3_looks.png` | — | 리안 시트에 `HERO_LOOKS` 9종을 입힌 확인용 |

피벗: 발 마지막 칠한 줄 44, 외곽선 45, 몸 중심 x=24(기존 `hero.png`와 같음). 모든 프레임에서 칸 밖으로 잘리는 픽셀 없음, 반투명 없음.

**키 색 매핑** (엔진은 `HERO_KEY` 색을 정확히 찾아 `HERO_LOOKS` 색으로 바꾼 뒤 32색으로 맞춘다)

| 부위 | 리안 | 카엘 |
|---|---|---|
| 모자 (그림자·중간·빛) | `hat0` `hat1` `hat2` | — (카엘 코트 안 셔츠·허리띠에 `hat0~2`를 씀: kael 색표에서 짙은 남색) |
| 모자 띠 | `band`(그림자·중간) `band2`(빛) | — |
| 로브·코트·소매 | `rb0` `rb1` `rb2` (뒤팔은 `rb0`/`rb1`) | 같음 |
| 목도리 / 깃 | 목도리 `cp0` `cp1` `cp2` | 깃(세운 칼라) `cp0` `cp1` `cp2` |
| 장식(버클·지팡이 고리) | `tr0` `tr1` | 코트 앞단·밑단·소맷부리 `tr0` `tr1` |
| 지팡이 끝 | 불꽃 `gm0`(겉) `gm1` `gm2`(속) | 얼음 결정 `gm0` `gm1` `gm2` |
| 머리카락 | `hair0`(그림자·중간) `hair1`(빛) | `hair0` `hair1` + 그림자 `#9a90aa`(키 아님) |
| 키 없는 부위 (어떤 키와도 안 겹침) | 피부 `#bf9058` `#e6c48e`, 바지 `#121c38` `#1e3458`, 신발·허리띠·지팡이 나무 `#4a2e22` `#6e4630` `#94663e`, 외곽선·눈 `#0d0a14` | 피부·바지·신발 같음, 지팡이 `#6e6284` `#9a90aa` `#d4cede`, 외곽선·눈 `#0d0a14` |

시트 색 수: 리안 25색(키 17 + 팔레트 8), 카엘 26색(키 15 + 팔레트 11). 키 색이 색표로 바뀌면 화면에서는 한 외형당 16색 안팎이다. 키가 아닌 색은 모두 32색 팔레트 안의 색이다(`sheet_report.json`).

주의: `hero0` 색표는 `tr0`을 `#bf9058`(피부 그림자와 같은 색)으로 바꾼다. 장식 그림자가 피부 그림자와 같은 색이 되지만 서로 붙어 있지 않아 문제없다. `heroA2`는 모자가 거의 검정이라 검은 머리와 붙어 보인다(색표 쪽 문제, 그림은 그대로).


| 항목 | 현재 | 왜 NPC처럼 보이나 |
|---|---|---|
| 비율 | 48×48 칸, 모자 포함 키 46px, 머리 8×8에 모자가 머리만큼 큼 → 약 2.5등신 | 마을 NPC(Gothicvania)는 키 52px, 6등신. 주인공만 꼬마 비율이라 '배경 인물'처럼 작고 단순해 보임 |
| 색 | 로브 `#2a1a18`·`#5a1424`·`#8e2230`(어두운 와인색), 목도리 빨강 | 마을 NPC(모자 쓴 남자)도 빨간 조끼. 주인공의 색이 화면에서 가장 밝지 않음 |
| 실루엣 | 뾰족 모자 + 지팡이 | 이것만 주인공다움. 몸통은 NPC와 같은 직사각형 |
| 스킬트리 외형 | `HERO_LOOKS`가 **색만** 바꿈(9종) | 실루엣이 그대로라 직업이 바뀌어도 같은 사람으로 보임 |

참고 이미지: `assets/design/preview/hero_colors_before_after.png` (위: 현재 / 아래: 제안 색), `assets/design/preview/hero_anchors.png` (프레임별 부착점).

## 2. 단계별 개선안

> **사용자 지시(2026-12-18): 그림을 불꽃 해골처럼 고운 도트(그림 1px = 화면 1px)로 통일.** 주인공에도 적용하면:
> - 지금 시트를 고운 도트로 다듬은 `assets/design/out/fine/hero_f2.png`(96×96 × 30, 원래 키 색만 사용 → `HERO_LOOKS` 그대로 작동)를 먼저 쓸 수 있다. `drawHeroSprite`가 48칸·2배로 고정돼 있어 개발팀 코드 수정이 필요하다(칸 96, 배율 1). 미리보기 `assets/design/preview/fine_hero.png`.
> - 아래 2·3단계의 크기(부착점·파츠·본체)는 고운 도트에서 **모두 2배**다(부착점 좌표 ×2, 파츠 크기 ×2, 본체 칸 96×96, 키 88). 주인공도 고운 도트로 바꾸기로 확정했다(RES-DSN-009).

세 단계로 나눈다. 1단계는 바로 적용할 수 있고, 2·3단계는 그림이 필요하다.

| 단계 | 내용 | 필요한 것 | 효과 |
|---|---|---|---|
| **1. 색 교체 (즉시)** | `HERO_LOOKS` 색표를 `assets/specs/hero_looks_proposal.json`으로 교체 | 개발팀이 숫자만 바꿈 | 검은 머리 + 주황 목도리 + 금색 장식. 화면에서 가장 따뜻하고 밝은 덩어리가 됨 |
| **2. 스킬트리 장식 파츠** | 계열마다 실루엣을 바꾸는 작은 파츠를 부착점에 겹쳐 그림 | 파츠 그림(아래 4절) + 개발팀의 겹쳐 그리기 코드 | 1차 전직부터 모양이 달라짐 |
| **3. 본체 다시 그리기** | 5등신 비율로 30프레임 전체를 새로 그림 | 새 키 포즈(AI 콘셉트) + 프레임 제작 | NPC와 같은 세계의 사람이면서 장식으로 구분됨 |

### 1단계: 색표 제안 (`hero_looks_proposal.json`)

모든 값은 32색 팔레트 안의 색이다. 바꾸는 원칙:
- **머리색(사용자 지시 2026-12-18): 불 = 검정, 얼음 = 흰색.** 리안 9종은 `hair0 #1e1830`, `hair1 #342a48`(`#0d0a14`는 외곽선 색이라 한 단계 밝게), 카엘 2종은 `hair0 #d4cede`, `hair1 #fffaf0`. 초상화(`heroPortrait`)도 같은 키를 쓰므로 함께 바뀐다. `src/04_sprites.js` 위쪽 캐릭터 그림 표의 `hair` 값도 맞춘다(리안 `#1e1830`, 카엘 `#fffaf0`). 미리보기 `assets/design/preview/hero_looks_hair.png`.
- **목도리를 한 단계 밝게**(`#c63a34`→`#ef6a3a`→`#ffa630`). 달릴 때 뒤로 휘날리는 목도리가 주인공의 '불꽃 꼬리'가 된다.
- **장식은 금색 램프 끝까지**(`#ffa630`, `#ffe070`). 모자 띠, 단추, 지팡이 불꽃.
- **로브는 어둡게 유지**. 밝은 목도리·머리와 대비를 만들기 위해서다.
- 계열별 기본색: A(대마법사) 검붉은 로브 + 노란 장식 / B(소환사) 보라 로브 + 주황 목도리 / C(마검사) 강철 회색 + 빨강 / D(용암법사) 흑요석 검정 + 용암 주황.
- `heroA2`·`heroB2`·`heroC2`·`heroD2`는 지금 색을 그대로 두고 **머리색만** 넣었다(안 넣으면 2차 전직 때 머리가 갈색으로 돌아감). `kael`·`kael2`도 머리색만 바꿨다.

### 2단계: 스킬트리 장식 파츠

본체 시트는 하나로 두고, 계열·차수별로 **작은 파츠**를 프레임마다 부착점에 붙인다. 파츠는 한 장씩 따로 그리면 되므로 30프레임 전체를 다시 그리는 것보다 훨씬 싸고, 외부 AI로도 만들기 쉽다.

부착점: `assets/specs/hero_anchors.json` (기존 `hero.png`에서 코드로 뽑음, 30프레임 모두). 칸 안 좌표, 오른쪽을 보는 기준이다. 왼쪽을 볼 때는 `x → 47 - x`.

| 부착점 | 뜻 | idle0 예 |
|---|---|---|
| `head` | 모자 띠 중심 | (24, 12) |
| `hat_tip` | 모자 끝 | (20, 3) |
| `neck` | 목도리 윗줄 중심 | (23, 21) |
| `back` | 등(가슴 높이의 뒤쪽 끝) | (19, 25) |
| `hem` | 로브 아랫단 중심 | (18, 40) |
| `staff_gem` | 지팡이 불꽃(시전 프레임에선 손끝 불꽃) | (18, 5) |
| `foot` | 발 중심 | (24, 45) |

**주의:** 자동으로 뽑은 값이라 `death0~2`, `dash`처럼 몸이 크게 기운 프레임은 개발팀이 미리보기로 한 번 확인해야 한다(`hero_anchors.png`).

#### 파츠 목록

| 외형 | 직업 | 파츠 (파일) | 크기(아트 px) | 부착점 / 그리는 순서 | 프레임 |
|---|---|---|---|---|---|
| hero0 | 견습 화염술사 | 없음 | — | — | — |
| heroA1 | 대마법사 | 모자 끝 불꽃 깃털 `hero_ovl_a1_plume.png` | 6×8 | `hat_tip`, 몸 위 | 3 (흔들림) |
| heroA2 | 원초의 대마법사 | A1 깃털 + 불꽃 관 `hero_ovl_a2_crown.png` | 14×6 | `head`, 몸 위 | 3 |
| | | 떠다니는 불씨 구슬 `hero_ovl_a2_orb.png` | 5×5 | `back`에서 위로 8px, 코드가 위아래로 1px 흔듦 | 4 |
| heroB1 | 소환사 | 깃털 망토 `hero_ovl_b1_mantle.png` | 16×18 | `neck`, **몸 뒤** | 3 (펄럭임) |
| heroB2 | 불사조 소환사 | 날개형 망토 `hero_ovl_b2_wings.png` | 24×22 | `neck`, **몸 뒤** | 4 |
| | | 깃털 관 `hero_ovl_b2_crest.png` | 10×8 | `head`, 몸 위 | 1 |
| heroC1 | 마검사 | 어깨 갑옷 `hero_ovl_c1_pauldron.png` | 10×7 | `neck` 오른쪽 4px, 몸 위 | 1 |
| heroC2 | 용염 마검사 | C1 갑옷 + 뿔 장식 `hero_ovl_c2_horns.png` | 14×8 | `head`, 몸 위 | 1 |
| | | 꼬리처럼 늘어진 불꽃 허리천 `hero_ovl_c2_tasset.png` | 10×12 | `hem` 위 6px, 몸 뒤 | 3 |
| heroD1 | 용암법사 | 흑요석 견갑 `hero_ovl_d1_mantle.png` | 14×8 | `neck`, 몸 위 | 1 |
| heroD2 | 화산의 현자 | D1 견갑 + 등 뒤 화산석 고리 `hero_ovl_d2_ring.png` | 20×20 | `back`, **몸 뒤** | 4 (용암 빛 깜빡임) |

규칙: 파츠 하나는 한 계열 램프 + 외곽선 + 흰색, **최대 6색**. 차수가 올라가면 파츠를 **더하고**(1차 파츠는 2차에도 남김), 바꾸지는 않는다. 그래야 "강해졌다"가 바로 읽힌다.

파츠 시트 규칙: 가로 스트립, 칸 크기는 위 표 크기, 피벗 = 칸 **아래 가운데**(망토·고리는 칸 **위 가운데**를 `neck`/`back`에 맞춤).

### 3단계: 본체 다시 그리기 (5등신)

| 항목 | 사양 |
|---|---|
| 칸 | 48×48 그대로 (코드 수정 없이 교체 가능) |
| 키 | 모자 제외 34px, 모자 포함 44px. 발바닥은 칸 아래에서 2px 위(현재와 같음) |
| 머리 | 7×7, 얼굴이 보이는 3/4 측면. 눈 2px 세로 + 1px 하이라이트 |
| 몸 | 어깨 너비 9px, 짧은 크림슨 코트(무릎 위), 주황 목도리 두 가닥이 등 뒤로 |
| 모자 | 챙 넓은 뾰족 모자, 끝이 뒤로 꺾임. 모자 띠 금색 |
| 지팡이 | 키보다 4px 긴 나무 지팡이, 끝에 불꽃(`gm` 키 색 유지) |
| 색 키 | **현재 `make_hero.py`의 키 색을 그대로 사용**(hat0~2, band, rb0~2, tr0~1, cp0~2, gm0~2, hair0~1). 그래야 `HERO_LOOKS`가 계속 작동한다 |
| 프레임 | 아래 표와 같은 30개, 같은 순서 |

| 칸 | 이름 | 포즈 |
|---|---|---|
| 0–3 | idle | 숨쉬기(어깨 1px 오르내림), 목도리 끝 1px 흔들림 |
| 4–9 | run | 6프레임 달리기, 목도리가 뒤로 수평 |
| 10 | rise | 점프 상승, 무릎 굽힘 |
| 11 | fall | 하강, 팔 벌림 |
| 12–14 | cast | 지팡이 앞으로 → 손끝 불꽃 커짐 → 회복 |
| 15 | hurt | 뒤로 젖힘 |
| 16–17 | climb | 사다리 2프레임 |
| 18 | dash | 앞으로 크게 기울임, 목도리 길게 |
| 19 | ult | 지팡이 높이 듦(가장 큰 실루엣) |
| 20 | launch | 점프 순간 |
| 21 | apex | 최고점 |
| 22 | fall2 | 하강 2 |
| 23 | land | 착지 웅크림 |
| 24 | turn | 돌아서기 |
| 25 | windup | 시전 예비동작 |
| 26 | hurt2 | 피격 2 |
| 27–29 | death | 무너짐 3단계 |

제작 방법: AI로 **키 포즈 1장(idle0)**과 **턴어라운드**를 만들어 확정한 뒤, 나머지 프레임은 `tools/make_hero.py`를 새 비율로 고치거나 도트 작업자가 그린다. AI 이미지 도구는 30프레임을 같은 사람으로 일관되게 그리지 못하므로 프레임 전체를 AI에 맡기지 않는다.

## 3. AI 이미지 프롬프트

모든 프롬프트 끝에 `ART_GUIDE.md` 7절의 공통 꼬리를 붙인다.

**본체 키 포즈 (idle0)**
```
young apprentice fire mage, about 16 years old, slim, 5 heads tall, standing idle,
crimson knee-length coat with gold buttons, long orange scarf with two tails trailing behind,
wide-brimmed pointed dark purple witch-style hat with a gold band, tip bent backward,
short messy black hair, determined eyes, dark trousers, brown boots,
holding a tall wooden staff with a small flame at the top in the back hand,
warm colors on the character, small and readable silhouette, 44 pixels tall sprite
```

**턴어라운드 확인용** (같은 꼬리 + 아래)
```
same character, three views side by side: front, side facing right, back, identical design
```

**2단계 파츠** (각각 한 장, 같은 꼬리)

| 파일 | 프롬프트 앞부분 |
|---|---|
| a1_plume | `small flame-shaped feather ornament for a hat tip, orange and yellow, 3 frames flickering` |
| a2_crown | `small floating crown of flames, gold and yellow, worn around a hat band` |
| a2_orb | `tiny floating ember orb, bright yellow core, orange edge` |
| b1_mantle | `short shoulder mantle made of red and orange feathers, seen from the side` |
| b2_wings | `cape shaped like folded phoenix wings, orange and yellow feathers, seen from the side` |
| b2_crest | `small phoenix feather crest ornament, three feathers` |
| c1_pauldron | `single steel shoulder armor plate, grey with red trim, seen from the side` |
| c2_horns | `pair of small dragon horns ornament for a hat, dark red to orange` |
| c2_tasset | `hanging cloth tasset with flame pattern, red, from the waist` |
| d1_mantle | `heavy black obsidian stone shoulder mantle with glowing orange cracks` |
| d2_ring | `floating ring of volcanic rocks with lava glow, seen from the side` |

## 4. 후처리

```bash
python3 assets/pipeline/pixel_fix.py assets/design/raw/hero_idle0.png assets/design/out/hero_idle0.png --height 44 --cell 48x48 --foot 2 --preview assets/design/preview/hero_idle0.png
```

```bash
python3 assets/pipeline/pixel_fix.py assets/design/raw/hero_ovl_c1_pauldron.png assets/design/out/hero_ovl_c1_pauldron.png --height 7 --outline auto
```

여러 장을 시트로 묶을 때:

```bash
python3 assets/pipeline/sheet.py assets/design/out/hero_ovl_a1_plume.png --cell 6x8 --foot 0 --fix --height 8 assets/design/raw/a1_plume_1.png assets/design/raw/a1_plume_2.png assets/design/raw/a1_plume_3.png
```

마지막으로 본체를 새로 그린 경우, 키 색이 바뀌지 않았는지 확인한다(키 색이 아니면 `HERO_LOOKS`가 그 픽셀을 못 바꿈).
