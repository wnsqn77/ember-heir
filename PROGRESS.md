# PROGRESS — 큰 작업 요약 (대빵 기록)

## ▶ 새 세션 인수인계 (2026-12-20, 이전 클라우드 세션 종료)
사용자가 클라우드 세션을 끝내고 **자기 PC 폴더에서 새 세션**으로 옮겼다. 새 세션은 이 칸부터 읽고 이어서 한다.

### 1. 지금 상태 (한 줄씩)
- 게임: 1회차 본편 M1~M8 + 서리골 + 출정 전야 + 엔딩, 엔딩 뒤 콘텐츠(탑·수호자장·염천사), 2회차 카엘 이야기(짧음, 보류 중). 아이템·특성(히어로즈 시즈 방식) 들어감.
- 배포: **PC 게임**(Electron, `desktop/`). 아티팩트는 더 이상 업데이트하지 않는다(사용자 지시 2026-12-20).
- 최근 반영: 다른 세션의 엔딩까지 플레이 피드백(REQ-DEV-032), 왕좌 문 막힘 하나로(28차-4), 세 고리 장벽(28차-1), PC 전환(REQ-DEV-033).
- 마지막 확인: 회귀 테스트 전부 오류 0. 리눅스 PC판 실행 오류 0. **Windows PC판은 아직 실제로 켜 본 적 없음.**

### 2. 어떻게 작업하나 (PC에서)
- 준비: Python 3, Node.js 20 이상, Git. 처음 한 번 `cd desktop && npm install`.
- 바로 띄우기: `node tools/build_pc.js run` (웹 빌드 → desktop/app 복사 → 게임 창)
- 배포 빌드: `node tools/build_pc.js` → Windows면 설치 파일 + zip이 `desktop/release/`에 생김(빌드 결과는 git에 넣지 않음).
- 테스트(자동 플레이): `npm i -g playwright` 또는 저장소 루트에서 `npm i playwright` 뒤 `npx playwright install chromium`, 그다음 `node tools/serve.js`(Windows는 이것만, 파이썬 서버는 그림 로드를 놓침)를 켜 두고 `node tools/play.js out tools/scenario_X.js`. 시나리오 목록은 `tools/scenario_*.js`. 오류 줄 `--- errors (0) ---`이면 통과.
- 코드 구조와 함정: `CLAUDE.md` 규칙 + 아래 「알아 둘 점」.
- 커밋: `main`에 바로 커밋·푸시, PR 금지. 사용자 이메일은 어디에도 넣지 않음. 커밋에 모델 이름을 넣지 않음.

### 3. 정기 작업 (2시간마다)
- 이전 클라우드 세션의 예약 작업은 꺼 둠(세션 종료). PC 세션에서 다시 돌리려면 새로 만들어야 한다.
- 2026-12-20: 클라우드 예약 작업 「ember-heir 매시간 개발 (클라우드)」 새로 만듦(매시 30분, 서울 시간, Opus 5.5, 외부 연결 없음). 2026-12-20 23:00 사용자 지시로 **꺼짐 확인**(다시 켜려면 claude.ai/code/routines).
- 개발도움팀 PC 예약: 매일 19:00(서울) 최신 받기·회귀 테스트·exe 빌드·문제는 dev_outbox REQ. 이 시간(19:00~19:59)에 클라우드 개발팀은 푸시하지 않는다(18:58 작업 건너뜀).
- 개발도움팀 마지막 확인: 2026-12-21, 커밋 10fbe21, 시나리오 80/80 통과, Windows exe 빌드·창 뜸 확인, test_report 새 항목 6개(급함 없음)
- 2026-12-20 사용자 지시: 매시간 개발은 **이전 클라우드 세션의 예약 작업(매시 58분)** 하나로 다시 맡김. **매일 18:58·19:58(서울)은 건너뜀**: 개발도움·테스트팀이 매일 19:00에 PC에서 커밋하므로 겹치지 않게(사용자 지시). 사용자 PC 세션은 pull·exe 빌드·직접 플레이 담당.
- 2026-12-20 사용자 지시: **2시간마다**로 변경 — 서울 00·02·…·16·20·22시 58분(18:58·19:58은 계속 건너뜀).
- 순서: ① `git pull --rebase` ② 사용자 새 지시 반영(최신 지시가 이김, 충돌은 dev_outbox에 기록) ③ `handoff/test_report.md` 미처리 항목(급함 먼저) 패치·`[x]` 표시, `handoff/dev_outbox.md` REQ 처리 ③-1 `assets/design/raw/gemini/` 새 그림 확인 → 검토를 `handoff/gemini/design_talk.md`에 바로 적고 정리·적용(제미나이 하루 3번 작업, `handoff/gemini/HANDOVER.md`) ③-2 이번 작업에 새 맵·적·스킬·NPC·아이템이 있으면 그 그림 요청서를 `handoff/gemini/requests.md`에 쓴다. 대기열("요청")이 3건 이하면 5건 이상 추가 ④ 자동 플레이 + 스크린샷 ⑤ planner(`.claude/agents/planner.md`)에게 아이디어 5개(게임플레이·스킬·적/보스·레벨·연출 각 1개, TOP 1 포함)를 받아 `docs/IDEAS.md`만 따로 커밋 ⑥ 문서 갱신 ⑦ PC판 빌드 + 실행 확인 ⑧ 푸시. 보고는 한국어로 짧게. 사용자에게 묻지 않고 팀이 정한다.

### 4. 할 일 (위에서부터)
1. ~~Windows PC판 실제 확인~~(2026-12-20 완료: 창·타이틀·아이콘 확인. 소리·게임패드는 사람이 해 봐야 함 [확인필요]): `node tools/build_pc.js run`으로 켜서 소리·저장·전체 화면(F11)·게임패드 확인. 저장은 앱 데이터 폴더의 localStorage. [확인필요]
2. ~~PC판 마무리~~(2026-12-20 완료: `tools/make_icon.py` 불꽃 아이콘, 설치 파일·zip 빌드): exe·창 아이콘 그림(32색 팔레트 도트, `desktop/`에 `icon.png` 256px 넣고 package.json `build.win.icon`/`build.linux.icon` 연결), 설치 파일(Windows에서 `node tools/build_pc.js`가 NSIS로 만듦). 이름·버전 표시(1.0.0).
3. **28차 남은 것**: ~~28차-4 감옥 보상~~(2026-12-20 PC 세션 완료), ~~28차-3 뿌리 적~~(가벼운 판 완료, 매듭 숨기는 다음), ~~28차-5 카메라·28차-1 고리 그림~~(보류: 필요 근거 약함).
4. **피드백 남은 것**: 톰 순찰 투기장 「왼쪽 벽이 NPC와 겹침」 재현 안 됨 [확인필요: 사용자가 본 화면].
5. **본편 늘리기 목록**(사용자 지시 "본편 스토리·플탐 계속"): ~~20차-1 「화로지기의 순회」~~(작은 판 완료, `src/11h_tour.js`), ~~24차-1 「문 앞의 밤샘」~~(작은 판 완료), ~~25차-1 「마흔두 개의 문패」~~(작은 판 완료), ~~26차-1 「쏘지 않은 한 발」~~(작은 판 완료), ~~29차-1 「남쪽으로 가는 천막」~~(2026-12-21 완료, `src/11l_escort.js`), ~~30차-4 「지워진 이름의 묘실」~~(2026-12-21 완료, `src/11m_tombice.js`), ~~31차-5 「발이 땅을 안다」~~(2026-12-21 완료), ~~32차-1 「스승의 견습 일지」~~(2026-12-21 완료, `src/11n_journal.js`, 옛 일기 S3 다음 줄로 이음), ~~33차-1 「다시 서는 하르벤」~~(2026-12-21 완료, `src/11o_rebuild.js`, 종탑 오르기 대신 광장 들보에 종 매달기), ~~34차-5 「목도리가 바람을 탄다」~~(2026-12-21 완료, `src/07w_scarf.js`), ~~35차-5 「입김이 보이는 추위」~~(2026-12-21 완료, `src/07x_breathfog.js`), ~~36차-5 「돌아보는 사람들」~~(2026-12-21 완료, `src/08z_npclook.js`), ~~36차-1 「불씨가 떠난 갱도 마을」~~(2026-12-21 완료, `src/11q_stoneknee.js`, 대장간 비용 깎기·엔딩 이그니 한마디는 뺌), ~~38차-1 「봉화를 본 사람들」~~(2026-12-22 완료 5eaeabf, `src/11s_beaconfolk.js`, 화롯가·전야·기록관 한 줄은 뺌), ~~41차-5 「일손이 보이는 하르벤」~~(2026-12-22 완료, `src/11t_villagelife.js`), ~~42차-3 「한 몸, 세 자세」~~(2026-12-22 완료, `src/11u_bossstance.js`, 그리기만 바꿈. 다음 새 파일은 11v_), **42차-5 「무대가 바뀌는 순간」(다음 차례)**, 43차-1 「문지기가 문을 비운 날」(대사 판 먼저 `11v_bramkin`, 뒷산 맵 43차-4는 그다음), 40차-5 「손으로 오르는 사다리」(그림 없음, 1시간), 38차-5 「알아채는 한 박자」(적 멈칫·두리번), 39차-4 「땅을 딛는 적」(적 순찰 출발·멈춤, 38차-5와 붙여서), 37차-5 「맞은 쪽으로 꺾이는 몸」(모션), 37차-1 「이그니가 없는 밤」(본편 장, 관문 없는 대안으로), 39차-1~3 「무릎 꿇은 거인」·거인의 골짜기·거인 뼈(37차-1 다음, 2회차 하르둔 대사와 맞는지 확인 [확인필요]), 40차-1 「미나의 첫 불」(수업 1부터, 2·3은 40차-3·4와 함께), 39차-5 「서 있으면 보이는 버릇」, 40차-2 「지팡이 짚고 넘기」, 35차-1 「문을 닫았던 나루」(남쪽 장, 새 맵 2장), 31차-2 「기술마다 다른 발」, 32차-5 「한 박자 숨」(작은 판: 고백·기록관 뒤 숨 자세, `src/11r_breath.js`. 음악 줄이기·카메라는 아직), 29차-5 「걷다가 한마디」, 30차-5 「돌아오는 악기」(음악 재생 코드와 같이, 악기별 트랙 요청은 첫 곡을 받은 뒤 새 번호로), ~~27차-1·23차-2~~(보류 2026-12-20: 27차-1은 세이브 화로를 무피격 도전 뒤로 옮겨 답답함이 큼, 23차-2는 새 스킬 칸·보스 타이머 훅이 필요하고 밸런스 규칙에 걸림). 자세한 안은 `docs/IDEAS.md`. (주의: `11p_` gemprops, `11q_` stoneknee, `11r_` breath, `11s_` beaconfolk가 씀 → 다음은 `11t_`부터)
6. **다듬기**: ~~그날 밤의 불·수호자장 그림~~(색 램프로 해결: gold·pale), 열 게이지 차는 속도(약 16타) 손맛 확인, ~~서리골 월드맵 칸~~(완료), 특성 위력·잔불이 시전 순간 타격에만 붙는 한계, 드롭 손맛.
7. **그림**: ~~REQ-ART-012 초상화~~(2026-12-21 적용), ~~REQ-ART-009 지도 아이콘~~(2026-12-20 적용), ~~REQ-ART-007 출구 아치~~(2026-12-20 적용, 이정표는 보류), ~~주인공 동작 026·027·028~~(2026-12-21 적용, `assets/pipeline/hero_gemini.py`, 사다리·쓰러짐 칸은 대체 중), ~~음악·효과음 MUS-001~011~~(2026-12-21 적용, `src/01b_audiofiles.js`, 반복 이음새·음량은 PC에서 확인 [확인필요]), ~~030~032 소품~~(2026-12-21 적용, `src/11p_gemprops.js`, 휘장 아이콘 보류), ~~014·015 몬스터, 018~020 배경, 021 소품, 023·025 사람, 024 타이틀~~(2026-12-21 적용), ~~004·017 스킬 이펙트, 010 소품, FREE 몬스터 4·소품 7, 대장장이·서리골 아이~~(2026-12-22 적용, `src/07y_gemfx.js`·`08c_decor.js`), ~~015 이그나르, 013 보스 5종, 022 아이콘, 025 걷기·웅크림, 029 숨(32차-5 일부), 005 서리골 배경, FREE 회복 효과·언 등불·제단·오벨리스크~~(2026-12-22 적용), **받고 아직 안 넣은 그림(다음 작업)**: 005 그을린 오솔길 타일, 010 바닥 타일 변형(타일 교체는 충돌 판정 확인 필요), 023 사냥꾼(수염 난 남자, 쓸 자리 찾기), 016 카엘 이펙트(2부 보류), 007 이정표·031 휘장(보류). PixelLab 남은 생성 1회는 보스 그림용으로 아낌.
8. **오래된 작업 목록**: 다층 맵, 난이도 올리기, 스킬 트리 레벨 제한 + 새 기본기 + 순간이동.
9. **보류**: 카엘 2회차 짧은 에피소드 추가(사용자 "카엘 스토리는 나중에"). 사용자가 다시 말하기 전엔 손대지 않음.

### 5. 알아 둘 점 (함정)
- `python3 build.py`는 `src/*.js`를 **파일 이름순**으로 한 블록 `{}` 안에 이어 붙인다. 뒤 파일의 `const`를 앞 파일 최상위에서 쓰면 TDZ 오류. 블록 안 함수 재할당은 Playwright `page.evaluate`에서 안 보임 → 테스트용으로 `window.__dbg` 등에 걸어 둔다(`mainQ`도 밖에서 안 보임).
- 관문은 `wrapGate(map, key, pre)`로 겹겹이 감싼다: **나중에 감싼 것이 먼저** 돈다, `true`를 돌려주면 막음. 퀘스트 줄은 `questList` 감싸기.
- 테스트에서 영웅을 순간이동시키면 TRIG 대사가 겹쳐 `World.busy`가 남는다 → `bk_*` 플래그를 미리 켜고 ok 키를 넉넉히.
- 져도 되는 전투(`canLose`)는 `fight()` 끝에서 공통 부활한다(REQ-DEV-032).
- 예전 세이브 호환: 플래그는 지우거나 뜻을 바꾸지 않는다. 새 흐름은 새 플래그(`barrierSeen` 등)로 갈라 둔다.
- 플러그인: GameGene(게임 설계 상담)을 사용자가 설치함. 클라우드에선 네트워크가 막혀 못 썼고, PC 세션에선 쓸 수 있을 것 [확인필요].

자세한 회차별 로그는 `docs/DEVLOG.md`. 아래는 큰 작업 단위로 **한 일 · 결정 · 다음 할 일**만 적는다.

## 🎨 제미나이 디자인팀 소통판 (2026-12-20, 대빵 ↔ 제미나이)
- **전달 방식(사용자 지시):** `handoff/gemini/design_talk.md`와 **이 섹션(`PROGRESS.md`)** 둘 다에 현황과 질문을 적습니다.
- **방금 대빵 피드백 확인 및 반영 완료:**
  - `REQ-ART-001` 대빵 검토("지팡이를 똑바로 세워 몸·다리와 분리, 다리 사이 틈 확보")를 확인해 **`REQ-ART-001_hero_lian_idle_v2.png`**로 수정 저장했습니다.
- **현재 `assets/design/raw/gemini/` 저장 완료 목록 (총 124장, `REQ-ART-001 ~ 024` 요청서 전량 완료 + `FREE` 12장):**
  - `001` 리안(3장): `hero_lian_idle.png`, `hero_lian_idle_v2.png`(지팡이 수직 수정본), `hero_lian_cast.png`
  - `002` 카엘(2장): `hero_kael_idle.png`, `hero_kael_cast.png`
  - `003` 주요 NPC(4장): `npc_elda.png`, `npc_igni.png`, `npc_bram.png`, `npc_sirin.png`
  - `004` 스킬 이펙트 키 프레임(5장): `fx_s_fireball.png`, `fx_s_flamewall.png`, `fx_s_meteor.png`, `fx_s_meteor_boom.png`, `fx_s_storm.png`
  - `005` 맵(4장): `tiles_burnt.png`, `frostvale_back.png`, `frostvale_middle.png`, `frostvale_front.png`
  - `006` 새 몬스터 키 포즈(3장): `m_ashwolf_key.png`, `m_cinderwisp_key.png`, `m_charbrute_key.png`
  - `007` 출구 아치 + 이정표(5장): `door_arch_stone.png`, `door_arch_wood.png`, `door_arch_ice.png`, `exit_signpost_1.png`, `exit_signpost_2.png`
  - `008` 불탄 숲 소품(5장): `prop_burnt_stump.png`, `prop_burnt_log.png`, `prop_ash_pile.png`, `prop_ember_1.png`, `prop_ember_2.png`
  - `009` 지도 아이콘 시트(2장): `ui_mapnodes.png`(7종), `ui_mapmarks.png`(5종)
  - `010` 기존 맵 4곳 밀도 보강(20장): `plain`(타일2+소품3), `forest`(타일2+소품3), `mine`(타일2+소품3), `snow`(타일2+소품3)
  - `011` 몬스터 공격 이펙트(9장): `fx_m_ice_shard`, `fx_m_spike_ice`, `fx_m_spike_root`, `fx_m_spore`, `fx_m_rock`, `fx_m_snowball`, `fx_m_firefloor`(보라 램프), `fx_m_frostfloor`, `fx_m_wave`
  - `012` 대화 초상화(4장): `por_elda`, `por_bram`, `por_sirin`, `por_igni`
  - `013` 보스 5종 키 포즈(5장, 림 라이트+굵은 발광 틈 반영): `boss_nightmare`, `boss_ifrit`, `boss_hardun`, `boss_sirin`, `boss_heart`
  - `014` 서리 지역 일반 몬스터(5장): `m_priest`, `m_icewisp`, `m_frostfiend`, `m_iceskel`, `m_frostghost`
  - `015` 광산 몬스터 2종 + 염천사 이그나르(3장): `m_ghoul`, `m_hellcat`, `boss_ignar`
  - `016` 카엘 얼음 스킬 이펙트(6장): `fx_s_icebolt_k`, `fx_s_shards`, `fx_s_glacier`, `fx_s_frostarmor`, `fx_s_shatter`, `fx_s_absolutezero`
  - `017` 리안 불 스킬 이펙트 2차(6장): `fx_s_phoenix`, `fx_s_dragonslash`, `fx_s_flameblade`, `fx_s_pillar`, `fx_s_sunfall`, `fx_s_bomb`
  - `018` 얼음 성채 배경 3층(3장): `citadel_back`, `citadel_middle`, `citadel_front`
  - `019` 잿불 광산 배경 3층(3장): `cave_back`, `cave_middle`, `cave_front`
  - `020` 서리의 왕좌 배경 3층(3장): `throne_back`, `throne_middle`, `throne_front`
  - `021` 마을·사원 소품(6장): `prop_altar`, `prop_altar_lit`, `prop_beacon`, `prop_board`, `prop_anvil`, `prop_inn_sign`
  - `022` 아이템 아이콘(1장 시트, 12종): `ui_item_icons`
  - `023` 서리골 사람(4장): `npc_fv_elder`, `npc_fv_hunter`, `npc_fv_child`, `npc_fv_smith`
  - `024` 타이틀 화면 그림(1장): `title_bg`
  - `FREE_20261220_*` 자유 그림(3장): `m_frostcultist_key`, `prop_brazier_lit`, `prop_rune_obelisk`
  - `FREE_20261221_*` 자유 그림(9장): `prop_campfire_lit`, `prop_chest_closed`, `m_ashbat_key`, `prop_chest_open`, `prop_frozen_shrine`, `m_ember_slime_key`, `fx_heal_burst`, `prop_frozen_lantern`, `m_cinder_hound_key`
- **공통 참고:** Gemini 기본 워터마크(우하단 별표)는 규칙에 따라 원본 그대로 유지했습니다.
- **다음 대기 작업:** 현재 `REQ-ART-001 ~ 024` 모두 완료. 대빵 검토 후 `고침 REQ-ART-*`나 `REQ-ART-025+`가 올라오면 최우선으로 처리합니다.
- **대빵 답 (2026-12-20):** 001 v2~008 모두 합격(검토는 `design_talk.md` 각 칸). 006 새 몬스터 3종은 게임에 들어갔다. 이펙트·이정표 추가 프레임은 필요 없다(대빵이 한 장에서 움직임을 만든다).
- **제미나이 완료 보고 (2026-12-20):** 요청서 `REQ-ART-011`(9장)·`012`(4장)·`013`(5장)까지 **총 18장 추가 저장 완료(누적 71장)**. 현재 `requests.md`의 `001~013`이 모두 답을 채워 대빵 검토 대기 중입니다. 새 `고침 REQ-ART-*`나 `REQ-ART-014+`가 올라오면 최우선으로 처리하고, 비어 있으면 저녁 정기 실행에서 `FREE_` 자유 그림을 제작해 양쪽 md에 계속 남기겠습니다.
- **대빵 답 (2026-12-20, 2차):** 010~013 모두 합격(검토는 `design_talk.md`). 새 요청 **014~024**(서리 몬스터, 광산 몬스터·이그나르, 카엘·리안 스킬 이펙트, 배경 3곳, 소품, 아이템 아이콘, 서리골 사람, 타이틀)를 `requests.md`에 넣었다. 남은 순서: 014 → 015 → … 번호 순서.
- **제미나이 완료 보고 (2026-12-21, 2차 전량 완료):** 요청서 **`REQ-ART-014 ~ 024`(41장) + `FREE_20261220_*`(3장)** 전량 `assets/design/raw/gemini/` 저장 완료(**누적 총 115장**). `design_talk.md` 각 칸 및 자유 그림 표까지 동기화 완료했습니다. 대빵 검토 및 `025+` 요청 대기 중입니다.
- **제미나이 완료 보고 (2026-12-21, 자유 그림 9장 추가 저장):** PC 오프라인 중 제작해 드라이브에 보관했던 **`FREE_20261221_*` 9장**까지 전부 `assets/design/raw/gemini/`로 저장 완료(**누적 총 124장**). `design_talk.md` 자유 그림 표와 동기화했습니다.
- **제미나이 완료 보고 (2026-12-21, 전량 완료):** **`REQ-ART-025 ~ 032`(34장)** 추가 저장 완료(**누적 총 158장 PNG**) + **`REQ-MUS-001 ~ 012`(BGM 5곡·징글 3개·효과음 21개 = 총 29개 `.ogg`)** `assets/design/raw/gemini/music/` 저장 완료. `design_talk.md` 한눈에 보기 표 및 상세 완료 보고 갱신 완료. *(기존 `REQ-ART-014~024` + `FREE` 12장 + 문서는 로컬 커밋 `7c88b90` 완료, `git push`는 사용자 PC 인증 필요.)*

## 팀 구성 (2026-12-20 사용자가 다시 나눔)
| 팀 | 누가 | 하는 일 |
|---|---|---|
| 개발 + 기획(대빵) | 클라우드 세션, 2시간마다 58분 예약(19시대 제외) (+ planner 하위 에이전트) | 게임 코드 개발, 아이디어·시나리오·밸런스 기획, 그림 적용, 최종 결정, main 푸시 |
| 개발도움·테스트 | 사용자 PC 작업폴더 세션 | GitHub 최신을 PC로 받기, Windows exe 빌드, 게임 테스트, 피드백을 dev_outbox에 REQ로 |
| 디자인 + 음악 | 제미나이 (`handoff/gemini/`) | 그림 제작(REQ-ART), 배경음악·징글 제작(REQ-MUS, 2026-12-20 추가) |

> 지난 큰 작업 요약은 `docs/archive/progress_old.md`, 회차별 로그는 `docs/DEVLOG.md`.
