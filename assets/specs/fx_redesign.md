# 주인공 스킬 이펙트 다시 만들기 (fx_v2)

작성: designer · 2026-12-18 · 사용자 지시: "스킬 이펙트도 좀 이쁘게", "스팀 도트 게임들 참고(원리만)".
기준: `assets/ART_GUIDE.md`, `.claude/skills/game-designer/SKILL.md`·`visual-catalog.md`(주스·히트스톱·파티클 원칙).
생성기: `assets/pipeline/fx_v2.py` (Pillow + numpy, 코드로 직접 그림, 외부 그림 없음). 레퍼런스 이미지는 저장소에 넣지 않았다.

## 1. 지금 이펙트가 싸 보이는 이유

| # | 원인 | 위치 |
|---|---|---|
| 1 | 타격 순간(임팩트 프레임)이 따로 없다. 사각형·원이 처음부터 끝까지 같은 밝기로 커지거나 줄어든다 | `HITDRAW.boom`, `fxMark('ring')` |
| 2 | 모양이 기하학 도형(원판·고리·마름모) 그대로라 불·얼음 재질이 안 읽힌다 | `HITDRAW.bolt`, `ball`, `slash`, `pxDisc/pxRing` |
| 3 | 사라질 때 색이 식지 않고 `globalAlpha`로 흐려진다(반투명 = 규칙 위반 + 흐릿함) | `boom`, `pillar`, `ring` |
| 4 | 칼 궤적(스미어)이 두께 일정한 호 2개라 속도감이 없다 | `HITDRAW.slash`, `crescent` |
| 5 | 순간이동(`blink`/`frostblink`), 열파(`heatwave`), 레벨업·스킬 습득에 고유 그림이 없다(고리 하나로 때움) | `src/07h_newskills.js:58-68` |

## 2. 조사한 원리 (스팀 도트 액션 게임들, 수치는 출처의 경험칙)

Dead Cells, Blasphemous, Hyper Light Drifter, Owlboy, Katana ZERO, Eastward, Sea of Stars 같은 게임의 이펙트에서 공통으로 보이는 원리를 정리했다. 특정 게임의 프레임 수를 확인한 공개 자료는 찾지 못했으므로 아래 수치는 **업계 가이드의 경험칙**이고, 게임별 수치로 적지 않는다.

1. **예비 → 임팩트 → 흩어짐 3박자.** 예비(0~1프레임: 작은 섬광·응축) → 임팩트(1프레임, 가장 크고 가장 하얀 실루엣) → 흩어짐(3~6프레임: 모양이 쪼개지고 색이 식으며 얇아짐). 임팩트 프레임이 전체 중 가장 밝아야 '때렸다'가 읽힌다.
2. **색은 식는 순서로.** 흰색 → 노랑 → 주황 → 빨강 → (연기) 짙은 회보라. 한 프레임 안에서는 한 램프의 3~5단 + 흰 심(芯)만 쓴다. 투명도로 흐리지 않고 '한 단계 어두운 색으로 바꾸기 + 면적 줄이기'로 사라지게 한다.
3. **스미어(번짐) 프레임.** 근접 공격은 무기 대신 초승달 한 장이 궤적 전체를 보여 준다. 가운데가 두껍고 양 끝이 가늘고, 바깥쪽(진행 방향) 가장자리가 가장 밝다. 낮은 해상도에서도 살아남는 가장 싼 속도 표현.
4. **히트스톱.** 가벼운 타격 2~4프레임(약 30~70ms), 무거운 타격 6~10프레임(100~160ms)을 멈춘다. 때린 쪽과 맞은 쪽을 함께 멈춘다. 흰색 번쩍임은 1~2프레임.
5. **프레임 수와 속도.** 타격 이펙트 4~8프레임, 폭발 8~12프레임, 12~24fps. 짧은 이펙트일수록 fps를 높여 0.2~0.4초 안에 끝낸다.
6. **크기.** 탄은 캐릭터 머리 크기 정도(화면 32~48px), 일반 폭발은 캐릭터 키 정도(화면 96~128px), 대형기는 키의 2배 이상. 임팩트 프레임만 한 번 크게 튀었다가 줄어든다.
7. **불꽃 조각은 1px 점이 아니라 2×1·2×2·십자 모양.** 혼자 떨어진 1px는 깜빡이는 먼지로 보인다.
8. **배경보다 이펙트가 밝고, 적 이펙트는 다른 램프.** 주인공 불 = 불 램프, 적 불 = 보라 램프(기존 팀 결정 유지).

출처(경험칙 수치): [Pixel art combat FX: hitstop, smear frames, impact timing (gamineai, 2026)](https://gamineai.com/blog/pixel-art-combat-fx-hitstop-smear-frames-impact-timing-2026), [Game feel in Godot 4: hit stop, screen shake and impact sprites](https://www.getly.store/store/procedural-pixel-works-mwgcav1z/posts/game-feel-in-godot-4-hit-stop-screen-shake-and-impact-sprites-in-60-lines), [Game feel 2D combat juice tricks](https://freegamesprites.com/es/news/game-feel-2d-combat-juice-tricks), Dead Cells 개발진 인터뷰(격투 게임식 정지 프레임·슬로 사용): [Game Developer](https://www.gamedeveloper.com/design/designing-each-of-the-50-weapons-in-i-dead-cells-i-to-feel-distinctive), [PC Gamer](https://www.pcgamer.com/dead-cells-combat-evolved-from-tower-defense-games-and-team-fortress-2). 프로젝트 내부 원칙: `.claude/skills/game-designer/SKILL.md`(HIT_FREEZE 60ms, 큰 효과는 썸네일 크기에서도 보이게).

## 3. 만든 시트 (`assets/design/out/fx_v2/`, manifest: `manifest_entries.jsonl`)

모두 32색 안(불 램프 `#5a1424`~`#ffe070` + `#fffaf0`, 얼음 램프 `#121c38`~`#c4e8ff` + `#fffaf0`, 연기 `#342a48` `#4e4264` `#6e6284`), 반투명 0, 외곽선 없음(이펙트 규칙). 한 시트 4~9색.

**그리는 배율 = 2 (추천).** 그림 1px = 화면 2px로 주인공·NPC·타일과 같은 도트 크기다(사용자 최신 지시 "주인공·NPC·몬스터 통일"). ART_GUIDE 2절은 이펙트를 배율 1(고운 도트)로 적어 두었는데, 그건 몬스터 고운 도트 결정에 맞춘 것이라 주인공 스킬에는 배율 2가 더 어울린다고 판단했다 [확인필요: 대빵이 정하면 ART_GUIDE 2절 고치기]. 배율 1로 쓰면 크기가 절반이 된다.

| 키 | 칸(그림 px) | 프레임 | fps | 화면 크기(×2) | 피벗 | 바꿀 그리기 코드 (draw key) |
|---|---|---|---|---|---|---|
| `fx_s_firebolt` | 24×12 | 4 (반복) | 12 | 48×24 | 가운데, 오른쪽 향함(왼쪽이면 뒤집기) | `HITDRAW.bolt` (불꽃탄, 불씨 정령 탄 `07e_paths.js:37`도) |
| `fx_s_firebolt_hit` | 24×24 | 6 | 20 | 48×48 | 맞은 점 가운데 | `impactFx`/`fxMark('impact')` 중 불 원소 탄 명중 |
| `fx_s_fireball_boom` | 64×64 | 8 | 16 | 128×128 | x 32, y 36 = 폭발 중심 (연기는 위로 올라감) | `HITDRAW.boom` (fxid `fireball`·`meteor`·`w_volcano`·`cinder`), 화염구의 `fxMark('pop')` + `fxMark('ring')` 대체 |
| `fx_s_slash` | 48×48 | 5 | 24 | 96×96 | 호 중심 x 12, y 24 = 가슴 높이, 오른쪽 향함 | `HITDRAW.slash` (기본 베기, 화염검, 불꽃 채찍 `flarecut` 두 번, `w_dragoncut`). 화염검 `big`은 배율 2 + 1.25배 대신 같은 시트 그대로 권장 |
| `fx_s_blink_out` | 32×48 | 5 | 20 | 64×96 | x 16 = 몸 중심, y 46 = 발 | `blink` 출발점 (`07h_newskills.js:58` `fxMark('ring')` 대체) |
| `fx_s_blink_in` | 32×48 | 5 | 20 | 64×96 | 같음 | `blink` 도착점 (임팩트 = 2번 프레임) |
| `fx_s_frostblink_out` / `_in` | 32×48 | 5 / 5 | 20 | 64×96 | 같음 | `frostblink` (얼음판, 불씨 대신 눈송이 십자) |
| `fx_s_icebolt` | 24×12 | 4 (반복) | 12 | 48×24 | 가운데, 오른쪽 향함 | `HITDRAW.icebolt` (얼음탄, 얼음 파편, 서리 조각) |
| `fx_s_icebolt_hit` | 32×32 | 6 | 20 | 64×64 | 맞은 점 가운데 | 얼음 원소 탄 명중 |
| `fx_s_heatwave` | 96×80 | 6 | 18 | 192×160 | x 48, y 40 = 몸 중심 | `heatwave`의 `boom` + `fxMark('ring')` (`07h_newskills.js:67-68`), blink 2레벨 폭발에도 사용 가능 |
| `fx_levelup` | 48×96 | 8 | 12 | 96×192 | x 24 = 몸 중심, y 92 = 발 | 레벨업, 스킬 습득(`learnSkill`, 소리 `learn`과 함께) |

각 시트의 타이밍(임팩트 프레임 굵게):

- 불꽃탄 명중: 0 **십자 섬광** → 1 **뜨거운 원 + 8갈래 빛살(가장 큼)** → 2 끊긴 고리 → 3 얇은 고리 + 불티 → 4·5 식은 불티.
- 화염구 폭발: 0 응축 섬광 → 1 **흰 불덩이(가장 밝음)** → 2 불꽃 덩어리 최대 → 3 바깥부터 식음 + 연기 시작 → 4 구멍이 뚫림 → 5 연기 위로, 바닥에 잔불 → 6·7 연기 흩어짐.
- 베기 스미어: 0 예비(얇은 선) → 1 **초승달 전체(흰 바깥 가장자리)** → 2 앞으로 밀리며 식음 → 3 쪼개짐 + 불티 → 4 불티.
- 순간이동 출발: 0 **몸 모양 섬광** → 1 세로 틈으로 눌림 + 바닥 고리 → 2 위로 쪼개지며 불씨 → 3·4 불씨 올라감. 도착은 반대: 0 불씨 모임 → 1 번개 같은 선 → 2 **기둥 + 바닥 섬광** → 3 속부터 타서 빈 껍질 → 4 바닥 불티.
- 얼음 명중: 0 **흰 십자** → 1 별 모양 결정 → 2~4 조각 8개가 돌며 떨어짐 → 5 반짝임.
- 열파: 0 응축 → 1 **흰 앞가장자리 고리** → 2~5 커지며 얇아지고 끊기고 식음(앞가장자리가 항상 가장 밝음).
- 레벨업: 0 바닥 문양 → 1 기둥 솟음 → 2 기둥 최대(흰 심) → 3 **가장 넓음 + 반짝임** → 4~6 아래부터 사라지며 불씨가 나선으로 오름 → 7 반짝임 3개.

## 4. 엔진에 넣는 방법 (대빵)

1. `fx_v2/*.png`를 `assets/game/`에 복사, `manifest_entries.jsonl` 12줄을 `manifest.json`에 추가(`tools/prep_assets.py`에도 복사 단계 추가).
2. 한 번 재생 이펙트: `fxMark('anim', x, y, n/fps, { key, scale: 2, flip })` 같은 새 종류 하나를 `fxDraw`에 추가해 `drawAnim(key, floor(k*n), …)`로 그린다. 탄 반복(`firebolt`/`icebolt`)은 `HITDRAW.bolt`/`icebolt` 안에서 `floor(o.t*12)%4` 프레임을 `drawAnim`으로 그린다.
3. 피벗: 표의 피벗 좌표가 게임 좌표 (x, y)에 오도록 `x - pivotX*2`, `y - pivotY*2`.
4. 히트스톱(제안, 수치 변경 아님): 불꽃탄·얼음탄 명중 3프레임(50ms), 베기 4프레임(66ms), 화염구·열파 6프레임(100ms). 화염구 임팩트 프레임(1번)에 흰 번쩍임 1프레임 + 화면 흔들림(지금 값 유지).
5. 지금의 `globalAlpha` 페이드는 이 시트들엔 쓰지 않는다(색이 이미 식는다).

## 5. 확인 필요

- [확인필요] 그리는 배율 2 vs 1 (위 3절). 
- [확인필요] 화염검 `big`, 용의 숨결 `cone`, 용 이빨 `dragonslash`, 작열 `pillar`, 메테오는 이번 범위 밖 — 같은 생성기에 추가 가능.
- 미리보기: `assets/design/preview/fx_v2_sheet.png`(전체 프레임 ×3), `fx_v2_<키>.gif`(게임 크기의 2배 = 그림 ×4).
