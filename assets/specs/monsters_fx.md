# 몬스터 · 스킬 이펙트 · 몬스터 공격 이펙트 개선 사양

작성: 디자인팀 · 2026-12-18 · 기준: `assets/ART_GUIDE.md`

## 0. 왜 퀄리티가 낮아 보이나 (확인한 원인 4가지)

| # | 원인 | 근거 | 영향 |
|---|---|---|---|
| 1 | **몬스터 배율이 정수가 아님** | `ENEMIES`의 `sp.scale`이 2.5(얼음 해골병, 서리 교단 사제), 4.5(하르둔), 1.7(겨울의 심장), 1(불꽃 해골) | 한 몬스터 안에서 픽셀이 2px·3px로 들쭉날쭉. 주인공(2px)과 도트 크기도 다름 |
| 2 | **32색 맞춤에서 색이 탁해짐** | `assets/design/audit_monsters_fx.md`: 몬스터 평균 색 오차 dE 17~25 (10 이상이면 눈에 띔). 전체 픽셀의 9%가 dE>18 | 선명한 초록·자홍·빨강이 칙칙해지고, 마법사 옷은 빨강·파랑으로 쪼개짐 |
| 3 | **공격 이펙트가 사각형** | `drawHaz`, `drawHits`(src/07_action.js): 몬스터 탄·바위·포자·광선이 사각형 2~3개. 32색 밖 색(`#3a70c0`, `#b0f060`, `#8a5af0`, `#bfe8ff` 등)과 2px 격자 밖 좌표 사용. `sun`은 원형 그라데이션, `boom`은 부드러운 원 | 다른 그림과 질감이 다르고, 규칙(그라데이션 금지)에도 어긋남 |
| 4 | **좋은 이펙트 그림이 안 쓰임** | `assets/game/`에 Gothicvania 이펙트 7종(`fx_bomb` 15프레임, `fx_breath`, `fx_light` 11프레임, `fx_death` 9프레임 등)이 있으나 `src/`에서 한 번도 그리지 않음 | 바로 쓸 수 있는 고품질 CC0 그림이 놀고 있음 |

미리보기: `assets/design/preview/fx_unused_catalog.png`, `rescale_*.png`, `remap_*.png`.

## 1. 몬스터

### 1-1. 도트 크기 통일 (완료, 개발팀 적용 필요)

배율만큼 그림 자체를 미리 키우거나 줄여서, 모든 몬스터를 **배율 2**로 그리게 한다. 화면 크기는 그대로다. 충돌 판정은 `animBBox(key) × scale`로 계산하므로(`src/07_action.js:506`), 새 그림 + 배율 2의 판정 크기는 원래와 같다(반올림으로 ±1px).

결과물: `assets/design/out/rescale/` (manifest 항목: `manifest_entries.jsonl`)

| 적 (id) | 기존 | 새 키 / 칸 크기 | 적용 |
|---|---|---|---|
| 얼음 해골병 (knight) | `m_skel` × 2.5 | `m_skel_x125` 55×65 ×8 | `sp.key`를 새 키로, `scale` 삭제 |
| 서리 교단 사제 (priest) | `m_wiz`/`m_wizcast` × 2.5 | `m_wiz_x125`, `m_wizcast_x125` 101×82 | 같음 (`atk`도 새 키) |
| 대사제 시린 (sirin) | `m_wiz`/`m_wizcast` × 4 | `m_wiz_x200`, `m_wizcast_x200` 162×132 | 같음 |
| 서리 마수 하르둔 (giant) | `m_gato` × 4.5 | `m_gato_x225` 216×119 ×4 | 같음 |
| 겨울의 심장 (heart) | `m_demon` × 1.7 | `m_demon_x085` 136×122 ×6 | 같음 |
| 불꽃 해골 (bat) | `m_skull` × 1 | `m_skull_x050` 48×56 ×8 | 같음. **축소라 턱 디테일이 조금 줄어듦 — 확인 필요** |
| 서리 거미 (iceslime) | `m_spider` × 3 | `m_spider_x150` 48×32 ×4 | 같음 |
| 용암 마수 이프리트 (crystal) | `m_beast`/`m_beastbr` × 4 | `m_beast_x200` 110×134, `m_beastbr_x200` 128×128 | 같음 |
| 염천사 이그나르 (dragon) | `m_angel`/`m_angelatk` × 3 | `m_angel_x150`, `m_angelatk_x150` 183×176 | 같음 |

- `mode`(ice, frost, violet, fire) 색 바꾸기는 새 키에도 그대로 작동한다.
- 다시 만들 때: `python3 assets/pipeline/rescale.py assets/game/m_skel.png assets/design/out/rescale/m_skel_x125.png --from-scale 2.5 --fw 44`
- 원본 Gothicvania 파일을 고친 게 아니라 새 파일이므로, `tools/prep_assets.py`로 `assets/game/`을 다시 만들어도 지워지지 않게 개발팀이 복사 단계에 넣어야 한다.

### 1-2. 색 (일부 완료, 사용자 결정 필요)

- `assets/pipeline/remap.py`: 색을 '가장 가까운 색' 대신 **같은 계열의 램프 안에서 명암 순서대로** 옮긴다. 마법사처럼 한 재질이 여러 램프로 쪼개지는 그림에 효과가 있고, 천사 날개처럼 흰색 위주 그림에는 오히려 나쁘다.
- 후보: `assets/design/out/m_wiz.png`, `m_wizcast.png`(보라 로브가 한 색 계열로 유지됨), `m_thing.png`(늪괴물 명암 복원). 1-1의 배율 파일과 겹치는 `m_wiz`는 개발팀이 둘 중 하나를 고르거나, 색 맞춘 파일로 다시 `rescale.py`를 돌린다.
- **근본 원인은 팔레트에 선명한 초록·자홍·순수 빨강·청록이 없는 것**이다. 32색 개수는 지키면서 몇 색을 바꾸는 안을 사용자에게 질문으로 올렸다(design_outbox Q-DSN-002).

### 1-3. 같은 그림 재사용

적 24종(카엘 포함)이 그림 17종을 나눠 쓴다(`m_wiz` 3종, `m_spider`·`m_wolfs`·`m_beast`·`m_gato` 각 2종). 색만 다른 적은 실루엣으로 구분되지 않는다. 새 몬스터 그림 계획은 `assets/specs/user_directives.md`의 '맵·몬스터 추가'에 있다.

## 2. 몬스터 공격 이펙트

원칙: 사각형을 **스프라이트 시트**로 바꾼다. 적의 불은 주인공의 불과 구분되도록 **보라 램프**(`#3a2a5a` `#8a6aa0` `#d4cede` `#fffaf0`)를 유지한다(현재 코드도 적 화염을 보라로 그림). 얼음은 얼음 램프, 독은 초록 램프.

| 현재 (`drawHaz` 키) | 쓰는 적/패턴 | 바꿀 것 | 파일 / 칸 / 프레임 | 출처 |
|---|---|---|---|---|
| `fireball`, `firedrop` | 이그나르, 이프리트 낙하탄 | 균열 난 화염구 | `fx_fireball` 26×26 ×3 (`mode: 'violet'`) | **기존 그림 사용** |
| (이프리트 숨결 탄) | 이프리트 | 작은 불덩이 | `fx_beastball` 19×16 ×3 | **기존 그림 사용** |
| `breath` 패턴 | 하르둔, 이그나르 | 숨결 구름 | `fx_breath` 160×96 ×5 (하르둔은 `mode: 'frost'`) | **기존 그림 사용** |
| `laser` | 겨울의 심장 | 번개 기둥을 옆으로 | `fx_light` 프레임 0–4, 90° 회전본 `fx_m_heart_laser.png` 128×64 ×5 | 기존 그림 회전(디자인팀 작업 가능) |
| `smash` | 내려찍기 | 충격파 고리 | `fx_bomb` 프레임 0–3 | **기존 그림 사용** |
| `ice`, `shard`, `icicle` | 서리 교단, 하르둔 | 얼음 조각 | `fx_m_ice_shard.png` 12×24 ×3 | 새로 제작(아래 프롬프트) |
| `spike` (ice/root) | 얼음 가시, 뿌리 | 바닥에서 솟는 가시 | `fx_m_spike_ice.png`, `fx_m_spike_root.png` 16×40 ×4 | 새로 제작 |
| `spore` | 늪괴물 | 독 포자 | `fx_m_spore.png` 10×10 ×4 | 새로 제작 |
| `rock` | 해골 광부 | 굴러오는 바위 | `fx_m_rock.png` 16×16 ×4 (회전) | 새로 제작 |
| `snowball` | 서리 마귀 | 눈덩이 | `fx_m_snowball.png` 20×20 ×4 | 새로 제작 |
| `lavabeam`, `magma`, `flame`, `firefloor` | 이그나르 바닥 공격 | 보라 불길 띠(반복 타일) | `fx_m_firefloor.png` 32×24 ×4, 가로로 이어 붙임 | 새로 제작 |
| `frostpatch`, `frostfloor` | 하르둔 | 얼음 바닥(반복 타일) | `fx_m_frostfloor.png` 32×12 ×3 | 새로 제작 |
| `wave`, `crystalwave`, `firewave` | 충격파 | 바닥을 달리는 파도 | `fx_m_wave.png` 32×24 ×4 | 새로 제작 |
| 경고 영역 `warns` | 모든 장판 예고 | 반투명 빨강 사각형 → **빨강 사선 무늬 + 깜빡이는 테두리** | `fx_warn_tile.png` 16×16 ×2 (반복) | 새로 제작 |

## 3. 주인공 스킬 이펙트

`src/07b_skillfx.js`의 `HITDRAW`가 이미 픽셀 격자로 그리는 것: `bolt`, `spark`, `ball`, `boom`, `meteor`. 품질 기준으로 삼는다.
아직 사각형·벡터로 그리는 것과 바꿀 것:

| 키 | 스킬 | 문제 | 바꿀 것 |
|---|---|---|---|
| `sun` | 태양 붕괴 | 원형 그라데이션(규칙 위반) | 불 램프 동심원 4단 + 체커 디더 가장자리, 또는 `fx_death` 프레임 3–8을 2배 크기로 |
| `phoenix` | 불사조 강림 | 벡터 삼각형 날개 | 불사조 스프라이트 `fx_s_phoenix.png` 96×64 ×4 (새로 제작) |
| `dragonslash` | 용염 해방 | 굵은 선 호(arc) | 초승달 베기 스프라이트 `fx_s_dragonslash.png` 128×96 ×4 (새로 제작) |
| `slash`, `crescent` | 화염검, 무기 베기 | 선 호 | `fx_s_slash.png` 48×48 ×4 (새로 제작) |
| `pillar` | 작열, 무기 | 사각형 기둥 | `fx_light` 프레임 5–7(솟는 불꽃)을 불 램프로 |
| `beam`, `cone`(용의 숨결) | 성화, 용의 숨결 | 사각형 띠 | 숨결은 `fx_breath`, 광선은 `fx_light` 0–4 회전본 |
| `boom`(무기·폭탄) | 폭발 | 부드러운 원(HITDRAW로 일부 대체됨) | 큰 폭발은 `fx_death` 프레임 2–8 |
| `bomb` | 불씨 폭탄 | 사각형 | `fx_s_bomb.png` 16×16 ×2 (심지 깜빡임) |

크기 규칙: 탄 8~32px, 폭발 32~64px, 대형 기술 64~128px(아트 px). 모든 이펙트는 한 램프 + 흰색, 최대 6색, 외곽선 없음, 반투명 없음.

## 4. AI 이미지 프롬프트 (새로 만드는 것)

공통 꼬리(`ART_GUIDE.md` 7절)에서 이펙트는 `1-pixel dark outline`을 `no outline`으로 바꾼다.

| 파일 | 프롬프트 앞부분 | 후처리 높이 |
|---|---|---|
| fx_m_ice_shard | `sharp ice crystal shard projectile, pale blue and white, pointing down` | 24 |
| fx_m_spike_ice | `ice spike erupting from the ground, 4 stages from small to full height, blue and white` | 40 |
| fx_m_spike_root | `twisted dark tree root spike erupting from the ground, 4 stages, brown` | 40 |
| fx_m_spore | `small floating poison spore ball, green with yellow core` | 10 |
| fx_m_rock | `round rolling boulder, grey brown stone, 4 rotation frames` | 16 |
| fx_m_snowball | `packed snowball projectile with flying snow bits, white and pale blue` | 20 |
| fx_m_firefloor | `tileable strip of low violet magic flames on the ground, purple and pale lilac, seamless left and right` | 24 |
| fx_m_frostfloor | `tileable strip of frost and ice crystals on the ground, seamless left and right` | 12 |
| fx_m_wave | `ground shockwave of dust and energy moving right, 4 frames` | 24 |
| fx_warn_tile | `seamless tile of red diagonal warning stripes, two frames bright and dim` | 16 |
| fx_s_phoenix | `phoenix made of fire spreading its wings, side view flying right, orange yellow and white` | 64 |
| fx_s_dragonslash | `huge crescent sword slash made of orange dragon fire, motion arc, 4 frames from start to fade` | 96 |
| fx_s_slash | `crescent sword slash arc, yellow and white fire, 4 frames from start to fade` | 48 |
| fx_s_bomb | `small round black bomb with a lit fuse spark` | 16 |

프레임이 여러 개인 것은 한 장에 한 프레임씩 만들어 `sheet.py`로 묶는다:

```bash
python3 assets/pipeline/sheet.py assets/design/out/fx_m_spore.png --cell 10x10 --foot 0 --fix --height 10 --outline off assets/design/raw/spore_1.png assets/design/raw/spore_2.png assets/design/raw/spore_3.png assets/design/raw/spore_4.png
```

## 5. 남은 일

- 개발팀: 1-1 적용(키·배율 교체), 2·3의 '기존 그림 사용' 항목 연결(그리는 코드).
- 디자인팀: `fx_light` 회전본(`fx_m_heart_laser.png`) 제작, AI 결과물이 들어오면 후처리.
- 사용자: 팔레트 교체 여부(Q-DSN-002).
