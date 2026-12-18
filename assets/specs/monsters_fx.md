# 몬스터 · 스킬 이펙트 · 몬스터 공격 이펙트 개선 사양

작성: 디자인팀 · 2026-12-18 · 기준: `assets/ART_GUIDE.md`

## 0. 왜 퀄리티가 낮아 보이나 (확인한 원인 4가지)

| # | 원인 | 근거 | 영향 |
|---|---|---|---|
| 1 | **몬스터마다 도트 크기가 다름** | `ENEMIES`의 `sp.scale`이 1(불꽃 해골), 1.7, 2, 2.5, 3, 4, 4.5로 제각각 | 2.5·4.5·1.7은 한 몬스터 안에서 픽셀이 2px·3px로 들쭉날쭉. 해골만 디테일이 곱고 나머지는 거침 |
| 2 | **32색 맞춤에서 색이 탁해짐** | `assets/design/audit_monsters_fx.md`: 몬스터 평균 색 오차 dE 17~25 (10 이상이면 눈에 띔). 전체 픽셀의 9%가 dE>18 | 선명한 초록·자홍·빨강이 칙칙해지고, 마법사 옷은 빨강·파랑으로 쪼개짐 |
| 3 | **공격 이펙트가 사각형** | `drawHaz`, `drawHits`(src/07_action.js): 몬스터 탄·바위·포자·광선이 사각형 2~3개. 32색 밖 색(`#3a70c0`, `#b0f060`, `#8a5af0`, `#bfe8ff` 등)과 2px 격자 밖 좌표 사용. `sun`은 원형 그라데이션, `boom`은 부드러운 원 | 다른 그림과 질감이 다르고, 규칙(그라데이션 금지)에도 어긋남 |
| 4 | **좋은 이펙트 그림이 안 쓰임** | `assets/game/`에 Gothicvania 이펙트 7종(`fx_bomb` 15프레임, `fx_breath`, `fx_light` 11프레임, `fx_death` 9프레임 등)이 있으나 `src/`에서 한 번도 그리지 않음 | 바로 쓸 수 있는 고품질 CC0 그림이 놀고 있음 |

미리보기: `assets/design/preview/fx_unused_catalog.png`, `rescale_*.png`, `remap_*.png`.

## 1. 몬스터

### 1-1. 도트 크기 통일: 해골처럼 고운 도트로 (완료, 개발팀 적용 필요)

**사용자 지시(2026-12-18): "해골 그림은 왼쪽(원본)이 더 좋다. 다른 그림도 다 왼쪽 같은 느낌으로 통일."**
불꽃 해골만 배율 1(그림 1px = 화면 1px)로 그려져서 디테일이 곱다. 그래서 몬스터와 이펙트 그림을 **배율만큼 미리 키운 그림**(Scale2x로 계단을 다듬은 것)으로 바꾸고, 게임은 모두 **배율 1**로 그린다.
- 화면 크기는 그대로다. 충돌 판정은 `animBBox(key) × scale`(`src/07_action.js:506`)이므로 새 그림 × 1 = 원래 그림 × 원래 배율, 판정도 그대로(반올림 ±1px).
- 불꽃 해골(`m_skull`, 이미 배율 1)은 원본을 그대로 쓴다. 앞서 만든 축소본(`m_skull_x050`)과 '배율 2 통일본'(`*_x125` 등)은 이 지시로 **취소하고 지웠다**.
- `mode`(ice, frost, violet, fire, ember) 색 바꾸기는 새 키에도 그대로 작동한다. 게임의 32색 맞춤도 그대로 거친다(새 그림은 원본 색만 쓴다).
- 비교 미리보기: `assets/design/preview/fine_grid_compare.png` (위: 지금, 아래: 고운 도트).

적용 방법(개발팀): 아래 파일을 `assets/game/`에 복사하고 `manifest.json`에 항목을 넣는다(`assets/design/out/fine/manifest_entries.jsonl`). 그리고 각 적의 `sp.key`(·`atk`·`run`)를 표의 새 키로, `sp.scale`을 **1**로 바꾼다. 같은 그림을 다른 배율로 쓰는 적은 배율별로 다른 키를 쓴다(예: 교단원 `m_wiz_f2`, 사제 `m_wiz_f25`, 시린 `m_wiz_f4`). 이펙트(`fx_*_f2`)는 2·3절에서 연결할 때 배율 1로 그린다.
`tools/prep_assets.py`로 `assets/game/`을 다시 만들어도 지워지지 않게, 이 파일들을 복사하는 단계도 넣어야 한다.

| 원본 × 지금 배율 | 새 키 (배율 1로 그림) | 칸 크기 × 프레임 |
|---|---|---|
| `fx_beastball` × 2 | `fx_beastball_f2` | 38×32 ×3 |
| `fx_bomb` × 2 | `fx_bomb_f2` | 128×128 ×15 |
| `fx_breath` × 2 | `fx_breath_f2` | 320×192 ×5 |
| `fx_death` × 2 | `fx_death_f2` | 162×132 ×9 |
| `fx_fireball` × 2 | `fx_fireball_f2` | 52×52 ×3 |
| `fx_light` × 2 | `fx_light_f2` | 128×256 ×11 |
| `fx_spark` × 2 | `fx_spark_f2` | 64×64 ×8 |
| `m_angel` × 3 | `m_angel_f3` | 366×351 ×8 |
| `m_angelatk` × 3 | `m_angelatk_f3` | 366×351 ×3 |
| `m_beast` × 2 | `m_beast_f2` | 110×134 ×6 |
| `m_beast` × 4 | `m_beast_f4` | 220×268 ×6 |
| `m_beastbr` × 4 | `m_beastbr_f4` | 256×256 ×4 |
| `m_demon` × 1.7 | `m_demon_f17` | 272×245 ×6 |
| `m_gato` × 2 | `m_gato_f2` | 192×106 ×4 |
| `m_gato` × 4.5 | `m_gato_f45` | 432×238 ×4 |
| `m_ghost` × 2 | `m_ghost_f2` | 128×160 ×7 |
| `m_ghosth` × 2 | `m_ghosth_f2` | 74×130 ×4 |
| `m_ghostsh` × 2 | `m_ghostsh_f2` | 128×160 ×4 |
| `m_ghoul` × 2 | `m_ghoul_f2` | 114×120 ×8 |
| `m_night` × 2 | `m_night_f2` | 256×192 ×4 |
| `m_nightrun` × 2 | `m_nightrun_f2` | 288×192 ×4 |
| `m_sghost` × 2 | `m_sghost_f2` | 62×88 ×4 |
| `m_skel` × 2.5 | `m_skel_f25` | 110×130 ×8 |
| `m_skelc` × 2 | `m_skelc_f2` | 88×104 ×8 |
| `m_spider` × 2 | `m_spider_f2` | 64×42 ×4 |
| `m_spider` × 3 | `m_spider_f3` | 96×63 ×4 |
| `m_thing` × 2 | `m_thing_f2` | 66×90 ×4 |
| `m_wiz` × 2 | `m_wiz_f2` | 162×132 ×5 |
| `m_wiz` × 2.5 | `m_wiz_f25` | 202×165 ×5 |
| `m_wiz` × 4 | `m_wiz_f4` | 324×264 ×5 |
| `m_wizcast` × 2 | `m_wizcast_f2` | 162×132 ×10 |
| `m_wizcast` × 2.5 | `m_wizcast_f25` | 202×165 ×10 |
| `m_wizcast` × 4 | `m_wizcast_f4` | 324×264 ×10 |
| `m_wolf` × 2 | `m_wolf_f2` | 112×64 ×4 |
| `m_wolfs` × 2 | `m_wolfs_f2` | 112×64 ×4 |

다시 만들 때(예): `python3 assets/pipeline/rescale.py assets/game/m_skel.png assets/design/out/fine/m_skel_f25.png --from-scale 2.5 --to-scale 1 --fw 44`

### 1-2. 색 (일부 완료, 사용자 결정 필요)

- `assets/pipeline/remap.py`: 색을 '가장 가까운 색' 대신 **같은 계열의 램프 안에서 명암 순서대로** 옮긴다. 마법사처럼 한 재질이 여러 램프로 쪼개지는 그림에 효과가 있고, 천사 날개처럼 흰색 위주 그림에는 오히려 나쁘다.
- 후보: `assets/design/out/m_wiz.png`, `m_wizcast.png`(보라 로브가 한 색 계열로 유지됨), `m_thing.png`(늪괴물 명암 복원). 색 맞춘 그림을 쓰기로 하면, 그 파일로 `rescale.py`를 다시 돌려 고운 도트 버전을 만든다.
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
이펙트는 고운 도트(배율 1)로 그리므로, 아래 '후처리 높이'와 2·3절 칸 크기는 **2배**로 잡는다(예: 포자 10 → 20). 파일 이름 끝에 `_f2`를 붙이지 않는다(처음부터 고운 도트로 만든 그림).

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

- 개발팀: 1-1 적용(키 교체, 배율 1), 2·3의 '기존 그림 사용' 항목 연결(그리는 코드).
- 디자인팀: `fx_light` 회전본(`fx_m_heart_laser.png`) 제작, AI 결과물이 들어오면 후처리.
- 팔레트 교체는 하지 않음(RES-DSN-009).
