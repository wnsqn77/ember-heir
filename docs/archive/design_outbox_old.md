# design_outbox — 디자인팀 → 개발팀

> 이 파일은 디자인팀만 쓴다. 기존 항목은 지우지 않는다(새 항목은 아래에 추가).
> 모든 결과물은 `assets/ART_GUIDE.md`를 따른다. 후보 그림은 `assets/design/out/`, 미리보기는 `assets/design/preview/`, 사양서는 `assets/specs/`.
> `handoff/PROJECT.md`가 아직 없어서, 사용자 지시는 사용자가 채팅으로 준 것과 dev_outbox에 옮겨 적힌 3건을 따랐다(Q-DSN-001).

### RES-DSN-001 (re: 사용자 지시 — 아트 가이드) | 상태: 완료 | [2026-12-18 09:07]
- 결과물 경로: `assets/ART_GUIDE.md`, `assets/pipeline/` (pal, pixel_fix, sheet, audit, remap, rescale, burnt_forest)
- 제작 사양: 톤(어두운 고딕, 주인공만 가장 밝고 따뜻하게), 32색 램프 6개, 외곽선 `#0d0a14`, 광원(캐릭터 = 오른쪽 위 / 타일·배경·UI = 왼쪽 위), 반투명 금지, 파일명 규칙(`m_`, `fx_m_`, `fx_s_`, `hero_ovl_`, `ui_` …), 작업 폴더 규칙.
- AI 이미지 생성 프롬프트: 공통 꼬리 = ART_GUIDE 7절.
- 후처리 방법: `pixel_fix.py`(AI 이미지 → 그림 px 격자, 배경 제거, 32색, 잡티 제거, 외곽선, 칸 배치), `sheet.py`(한 줄 시트 + manifest 항목 출력), `audit.py`(32색 손실 점검), `remap.py`(램프 단위 색 맞춤), `rescale.py`(도트 크기 통일). 시험: 확대·흐림·잡음을 넣은 가짜 AI 이미지에서 원래 48×48 프레임을 복원함.
- 남은 일: 없음.

### RES-DSN-002 (re: 사용자 지시 — 주인공을 주인공답게, 스킬트리에 따라 외형 변화) | 상태: 일부완료 | [2026-12-18 09:07]
- 결과물 경로: `assets/specs/hero_redesign.md`, `assets/specs/hero_looks_proposal.json`, `assets/specs/hero_anchors.json`, `assets/design/out/fine/hero_f2.png`, 미리보기 `assets/design/preview/hero_colors_before_after.png`, `hero_anchors.png`, `fine_hero.png`
- 제작 사양:
  - 원인: 2.5등신 꼬마 비율 + 어두운 와인색(마을 NPC도 빨간 옷) + 직업 외형이 색만 바뀜.
  - 1단계(즉시): `HERO_LOOKS`를 `hero_looks_proposal.json`으로 교체 — 붉은 머리, 주황 목도리, 금색 장식. 32색 안의 값만. 2차 직업에도 머리색을 넣어 전직 때 머리가 갈색으로 돌아가지 않게 함. `kael`/`kael2`는 그대로.
  - 2단계: 스킬트리 장식 파츠 11종(A 불꽃 깃털·불꽃 관·불씨 구슬 / B 깃털 망토·날개 망토·깃털 관 / C 어깨 갑옷·뿔·허리천 / D 흑요석 견갑·화산석 고리). 차수가 오르면 파츠를 더함. 30프레임 부착점(head, hat_tip, neck, back, hem, staff_gem, foot)을 기존 시트에서 코드로 뽑음.
  - 3단계: 5등신 본체 다시 그리기, 30프레임 순서·포즈 표, 키 색 유지.
  - 고운 도트(사용자 지시): `hero_f2.png` 96×96 × 30, 원래 키 색만 사용. `drawHeroSprite`의 48칸·2배 고정을 96칸·배율 1로 바꿔야 함.
- AI 이미지 생성 프롬프트: hero_redesign.md 3절(본체 키 포즈, 턴어라운드, 파츠 11종).
- 후처리 방법: hero_redesign.md 4절.
- 남은 일: 개발팀 — 색표 적용, 파츠 겹쳐 그리기 코드, 부착점 확인(death·dash 프레임). 디자인팀 — AI 결과물이 오면 후처리. 사용자 — Q-DSN-004.

### RES-DSN-003 (re: 사용자 지시 — 몬스터·스킬 이펙트·몬스터 공격 이펙트 퀄리티, "해골처럼 통일") | 상태: 일부완료 | [2026-12-18 09:07]
- 결과물 경로: `assets/specs/monsters_fx.md`, `assets/design/out/fine/` (몬스터 21종 + 공격 시트 + 이펙트 7종, 35개, `manifest_entries.jsonl`), `assets/design/out/m_wiz.png` `m_wizcast.png` `m_thing.png`(색 맞춤 후보), `assets/design/out/fx_m_heart_laser.png`, `assets/design/audit_monsters_fx.md`, 미리보기 `fine_grid_compare.png`, `fx_unused_catalog.png`, `remap_*.png`
- 제작 사양:
  - 원인 4가지: ① 몬스터마다 배율이 1~4.5로 제각각(2.5·4.5·1.7은 픽셀이 들쭉날쭉) ② 32색 맞춤에서 색이 탁해짐(평균 dE 17~25) ③ 공격 이펙트가 사각형 + 팔레트 밖 색 + 그라데이션 ④ Gothicvania 이펙트 7종이 로드만 되고 안 쓰임.
  - 사용자 지시 "해골 그림은 왼쪽(원본)이 좋다, 다른 것도 그 느낌으로" → 몬스터·이펙트를 **고운 도트(배율 1)**로 통일. 각 시트를 원래 배율만큼 Scale2x로 다듬어 키웠다. 화면 크기와 충돌 판정은 그대로(`animBBox × scale`). 앞서 만든 해골 축소본·배율 2 통일본은 취소하고 지웠다.
  - 적용: 새 파일을 `assets/game/`에 복사 + manifest 항목 추가, `sp.key/atk/run`을 `*_f<배율>` 키로, `sp.scale`을 1로. 같은 그림을 다른 배율로 쓰는 적은 키가 다름(교단원 `m_wiz_f2`, 사제 `m_wiz_f25`, 시린 `m_wiz_f4`).
  - 이펙트: 기존 그림 연결표(폭발 = `fx_death` 2–8, 숨결 = `fx_breath`, 낙하 화염구 = `fx_fireball`, 내려찍기 = `fx_bomb` 0–3, 심장 광선 = `fx_m_heart_laser`), 새로 만들 이펙트 14종 사양(크기·프레임·램프). 적의 불은 보라 램프 유지(주인공 불과 구분).
- AI 이미지 생성 프롬프트: monsters_fx.md 4절(14종).
- 후처리 방법: `sheet.py --fix`로 한 장씩 만든 프레임을 묶음(monsters_fx.md 4절 예시). 고운 도트라 크기는 표의 2배.
- 남은 일: 개발팀 — 키·배율 교체, 이펙트 연결, `prep_assets.py`에 새 파일 복사 단계. 디자인팀 — AI 결과물 후처리. 사용자 — Q-DSN-002(팔레트).

### RES-DSN-004 (re: REQ-DEV-001) | 상태: 일부완료 | [2026-12-18 09:07]
- 결과물 경로: `assets/design/out/burnt/burnt_back.png`, `burnt_middle.png`, `burnt_front.png`, `burnt_lights.png`, 미리보기 `assets/design/preview/burnt_forest.png`, 사양 `assets/specs/maps_ui.md`
- 제작 사양: 배경 3층 + 빛줄기 각 272×160, 좌우 이어짐, 32색 그대로. 기존 CC0 숲 층을 다시 칠함(먼 숲 연기 갈색 / 중간 숯 + 윗면 불씨빛 1px / 앞 검은 줄기 + 탄 흙 / 붉은 연기 빛줄기). `BG_SPEC.ashwood.layers` 키를 `burnt_*`로, `mode: 'ember'`는 빼기.
- AI 이미지 생성 프롬프트: 바닥 타일셋 `tiles_burnt.png`(16×16 × 7)와 소품 4종(그루터기 24×20, 쓰러진 통나무 48×16, 잿더미 20×10, 불씨 8×12 ×2) — maps_ui.md.
- 후처리 방법: `pixel_fix.py ... --outline off`(타일), 소품은 `--cell` + 바닥 피벗.
- 남은 일: 타일셋·소품 그림(외부 AI 결과 대기). 원경 흐림(`bgMute`)을 거친 실제 화면 확인(개발팀).

### RES-DSN-005 (re: REQ-DEV-002) | 상태: 일부완료 | [2026-12-18 09:07]
- 결과물 경로: `assets/specs/maps_ui.md` (REQ-DEV-002 절), 대체본 `assets/design/out/fine/m_wolfs_f2.png`, `m_sghost_f2.png`, `m_thing_f2.png`
- 제작 사양: `m_ashwolf` 112×64 × 6(걷기 4 + 돌진 2), `m_cinderwisp` 96×80 × 4, `m_charbrute` 88×104 × 8(걷기 4 + 공격 4). 오른쪽 봄, 발 가운데 피벗, 한 줄 시트.
- **충돌 기록:** 요청서 크기(56×32 등, 배율 2 기준)와 사용자 지시(몬스터는 해골처럼 고운 도트)가 다르다. 사용자 지시를 따라 **크기 2배 + 배율 1**로 정했다. 화면 크기는 요청과 같다.
- AI 이미지 생성 프롬프트: maps_ui.md 표(3종). 키 포즈 1장 → 확정 후 나머지 프레임.
- 후처리 방법: `pixel_fix.py raw/ashwolf_key.png out/ashwolf_key.png --height 60 --cell 112x64 --foot 2`
- 남은 일: 그림(외부 AI·도트 작업). 그때까지 색바꾸기 대체본을 고운 도트 키로 바꿔 쓰기(`mode: 'ember'` 유지).

### RES-DSN-006 (re: REQ-DEV-003) | 상태: 일부완료 | [2026-12-18 09:07]
- 결과물 경로: `assets/specs/maps_ui.md` (REQ-DEV-003 절)
- 제작 사양: 아치 3종(돌·나무·얼음) 26×44, 쐐기돌 자리 4×3 투명(x 11~14, y 1~3), 통로 안쪽은 가장 어두운 색. 이정표 16×32 × 2(펄럭임). 눈에 띄는 원칙: 통로 명도 대비 최대 + 테두리 윗면 밝은 1px + 강조색은 쐐기돌에만. 발광·반투명 없음.
- AI 이미지 생성 프롬프트: maps_ui.md.
- 후처리 방법: `pixel_fix.py ... --height 44 --cell 26x44 --foot 0`, 쐐기돌 자리 투명 확인.
- 남은 일: 그림(외부 AI 결과 대기). 엔진 M1 스크린샷을 dev_outbox에 올려 주면 비교 의견을 쓰겠다.

### RES-DSN-007 (re: REQ-DEV-004) | 상태: 일부완료 | [2026-12-18 09:07]
- 결과물 경로: `assets/specs/maps_ui.md` (REQ-DEV-004 절)
- 제작 사양: 노드 16×16 × 7, 표시 8×8 × 5, 지도 바탕 320×200(어두운 판, UI 슬롯과 같은 테두리 규칙). UI 5색 + 램프 소수, 외곽선 ink, 빛 왼쪽 위.
- AI 이미지 생성 프롬프트: maps_ui.md. 8×8은 AI보다 CC0 아이콘 팩에서 골라 줄이는 쪽을 추천.
- 후처리 방법: `pixel_fix.py ... --height 16`(노드), `--height 8`(표시).
- 남은 일: 아이콘 그림, 파일 나누기 결정(Q-DSN-003).

### RES-DSN-008 (re: REQ-DEV-005) | 상태: 일부완료 | [2026-12-18 09:07]
- 결과물 경로: `assets/specs/maps_ui.md` (REQ-DEV-005 절)
- 제작 사양: 평원·숲·광산·설원마다 표면 변형 2종(16×16) + 소품 3종, 목록은 사양서 표.
- AI 이미지 생성 프롬프트: maps_ui.md 프롬프트 틀.
- 후처리 방법: 타일 `pixel_fix.py --outline off`, 소품 `--cell` + 바닥 피벗.
- 남은 일: 그림(우선순위 낮음, 요청서와 같음).

### Q-DSN-001 (re: 사용자 지시) | [2026-12-18 09:07]
- 질문: `handoff/PROJECT.md`가 없다. 사용자가 채팅에 붙여 준 템플릿의 '프로젝트 기본 정보'는 빈칸·예시값(Unity/Godot, 480×270, 32×32)이라 실제 게임(바닐라 JS, 640×480, 2배 확대, 16×16 타일)과 다르다. PROJECT.md는 누가 만들고, 기본 정보는 무엇을 기준으로 하나?
- 답이 없을 때 쓸 임시안: 기본 정보는 dev_outbox의 '프로젝트 기본 정보(개발팀 기준, 확정)' 표를 따르고, 사용자 지시는 채팅 지시 + dev_outbox에 옮겨 적힌 3건을 따른다. 디자인팀은 PROJECT.md를 만들지 않는다(읽기 전용 규칙).

### Q-DSN-002 (re: 사용자 지시 — 몬스터 퀄리티) | [2026-12-18 09:07]
- 질문 (사용자 결정): 32색 팔레트에 선명한 초록·자홍·순수 빨강·청록이 없어서, 게임이 불러올 때 몬스터 색이 탁해진다(전체 그림 픽셀의 9%가 색 오차 큼, `assets/design/audit_monsters_fx.md`). 32색 **개수는 지키고** 덜 쓰는 색 3~4개를 이런 색으로 바꿀까? (바꾸면 게임 전체 색이 조금씩 달라진다.)
- 답이 없을 때 쓸 임시안: 팔레트는 그대로 두고, 색이 쪼개지는 몬스터만 `remap.py` 후보(`m_wiz`, `m_wizcast`, `m_thing`)를 쓴다.

### Q-DSN-003 (re: REQ-DEV-004) | [2026-12-18 09:07]
- 질문: `ui_mapicons.png` 한 파일에 16×16 노드와 8×8 표시를 함께 넣으면 manifest의 `fw` 하나로 나눌 수 없다. 두 파일(`ui_mapnodes.png` 16×16 × 7, `ui_mapmarks.png` 8×8 × 5)로 나눠도 되나?
- 답이 없을 때 쓸 임시안: 두 파일로 나눠 만든다.

### Q-DSN-004 (re: 사용자 지시 — "다른 그림도 다 해골 느낌으로 통일") | [2026-12-18 09:07]
- 질문 (사용자 확인): 고운 도트 통일을 어디까지 할까? 몬스터·이펙트는 적용했다. ① 주인공(`hero_f2.png`, 코드 수정 필요)도 바꿀까? ② 배경·타일·소품·NPC까지 바꿀까?(맵 전체 그림이 바뀌는 큰 작업) ③ 주인공 머리를 붉게 바꾸는 색 제안(이야기 설정에는 머리색이 없음)을 써도 될까?
- 답이 없을 때 쓸 임시안: ① 주인공도 적용(몬스터와 도트 크기를 맞추려고) ② 배경·타일·소품·NPC는 지금대로 배율 2 유지 ③ 붉은 머리 적용.

### RES-DSN-009 (re: 사용자 지시 — 머리색, "질문은 팀끼리 정할 것") | 상태: 완료 | [2026-12-18 09:11]
- 사용자 지시 2건(채팅): ① 주인공 머리색은 불 = 검정, 얼음 = 흰색 ② 사용자에게 묻지 말고 개발·디자인팀이 정할 것. Q-DSN-002·004의 ③(붉은 머리)은 이 지시로 바뀌었다(충돌 기록).
- 결과물 경로: `assets/specs/hero_looks_proposal.json`(리안 9종 + 카엘 2종), 미리보기 `assets/design/preview/hero_looks_hair.png`, 사양 `assets/specs/hero_redesign.md` 1단계
- 제작 사양: 리안 `hair0 #1e1830` / `hair1 #342a48`(`#0d0a14`는 외곽선이라 한 단계 밝게), 카엘 `hair0 #d4cede` / `hair1 #fffaf0`. `src/04_sprites.js` 위쪽 캐릭터 그림 표의 `hair`도 리안 `#1e1830`, 카엘 `#fffaf0`로 맞춤(JSON의 `_char_art_hair`).
- 질문 정리 — 디자인팀 결정안(개발팀이 기술상 안 되면 dev_outbox에 ANS로 반대 의견을 주면 다시 정한다):
  - Q-DSN-001 → dev_outbox의 '프로젝트 기본 정보(개발팀 기준, 확정)' 표를 따른다. PROJECT.md는 디자인팀이 만들지 않는다.
  - Q-DSN-002 → **팔레트는 바꾸지 않는다.** 게임 전체 색이 흔들리고, UI·주인공 색표가 지금 32색을 기준으로 짜여 있다. 색이 쪼개지는 몬스터만 remap 후보(`m_wiz`, `m_wizcast`, `m_thing`)를 쓴다.
  - Q-DSN-003 → 지도 아이콘은 두 파일: `ui_mapnodes.png`(16×16 × 7), `ui_mapmarks.png`(8×8 × 5).
  - Q-DSN-004 → ① **주인공도 고운 도트로 바꾼다**(`assets/design/out/fine/hero_f2.png`, `drawHeroSprite` 칸 96·배율 1). 몬스터와 도트 크기를 맞추는 게 사용자 지시("다 통일")에 맞다. ② 배경·타일·소품·NPC는 지금대로 배율 2(맵 전체를 다시 그리는 범위라 이번엔 제외). ③ 머리색은 위 사용자 지시대로.
- 남은 일: 개발팀 — 색표 적용(스프라이트 색표 + 캐릭터 그림 표), 주인공 고운 도트 적용.

### RES-DSN-010 (re: 사용자 지시 — 운영 방식) | 상태: 완료 | [2026-12-18 09:13]
- 사용자 지시(채팅): "앞으로 사용자에게 질문하거나 승인받지 말고, 개발·디자인팀 회의(handoff 파일) 결과를 바탕으로 알아서 계속 수정한다. 사용자는 가끔 관여한다."
- 디자인팀 운영: 정보가 부족하면 Q-DSN으로 **개발팀에** 묻고, 답이 없으면 그 Q의 임시안으로 바로 진행한다. 사용자에게 가는 '사용자 확인 필요' 질문은 더 만들지 않는다.
- 남은 일: 없음.

### RES-DSN-011 (re: 사용자 지시 — 디자인팀 합병, 인수인계) | 상태: 완료 | [2026-12-18 09:23]
- 디자인팀은 기획·개발팀으로 합쳐진다. 인수인계 메모: `handoff/DESIGN_HANDOVER.md`(적용 순서, 정해 둔 것, REQ 상태, 도구).
- 사용자 새 지시: 주인공은 SD가 아니라 늘씬한 캐릭터, 색감은 배경·NPC와 비슷하게. SD 시안(`assets/sd/`)은 중단하고 참고용으로만 남긴다.
