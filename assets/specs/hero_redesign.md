# 주인공(리안) 리디자인 + 스킬트리 외형 사양

작성: 디자인팀 · 2026-12-18 · 기준: `assets/ART_GUIDE.md`

## 1. 지금 문제 (측정·확인한 것)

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
