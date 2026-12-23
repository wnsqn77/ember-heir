# PROGRESS — 큰 작업 요약 (대빵 기록)

## ▶ 새 세션 인수인계 (2026-12-20, 이전 클라우드 세션 종료)
사용자가 클라우드 세션을 끝내고 **자기 PC 폴더에서 새 세션**으로 옮겼다. 새 세션은 이 칸부터 읽고 이어서 한다.

### 1. 지금 상태 (한 줄씩)
- 게임: 1회차 본편 M1~M8 + 서리골 + 출정 전야 + 엔딩, 엔딩 뒤 콘텐츠(탑·수호자장·염천사), 2회차 카엘 이야기(짧음, 늘리는 중. 초안 `docs/STORY_KAEL.md`). 아이템·특성(히어로즈 시즈 방식) 들어감.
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

### 3. 정기 작업 (1시간마다)
- 이전 클라우드 세션의 예약 작업은 꺼 둠(세션 종료). PC 세션에서 다시 돌리려면 새로 만들어야 한다.
- 2026-12-20: 클라우드 예약 작업 「ember-heir 매시간 개발 (클라우드)」 새로 만듦(매시 30분, 서울 시간, Opus 5.5, 외부 연결 없음). 2026-12-20 23:00 사용자 지시로 **꺼짐 확인**(다시 켜려면 claude.ai/code/routines).
- 개발도움팀 PC 예약: 매일 21:00(서울) 최신 받기·회귀 테스트·exe 빌드·문제는 dev_outbox REQ. 이 시간(21:00~21:59)에 클라우드 개발팀은 푸시하지 않는다(20:58 작업 건너뜀).
- 개발도움팀 마지막 확인: 2026-12-22, 커밋 0d5deef, 시나리오 103/103 통과, Windows exe 빌드·창 뜸 확인, test_report 새 항목 4개(급함 없음)
- 2026-12-20 사용자 지시: 매시간 개발은 **이전 클라우드 세션의 예약 작업(매시 58분)** 하나로 다시 맡김. **매일 20:58·21:58(서울)은 건너뜀**: 개발도움·테스트팀이 매일 21:00에 PC에서 커밋하므로 겹치지 않게(사용자 지시). 사용자 PC 세션은 pull·exe 빌드·직접 플레이 담당.
- 2026-12-20 사용자 지시: 2시간마다로 변경.
- 2026-12-22 사용자 지시: **다시 1시간마다** — 서울 00~19시, 22~23시 매시 58분(20:58·21:58은 계속 건너뜀). 한 회차에 1건씩.
- 2026-12-22 사용자 지시: **PC 테스트를 19시 → 21시(밤 9시)로.** 클라우드는 20:58·21:58을 건너뛰고 21:00~21:59에 푸시하지 않는다. PC 쪽 예약(`ember-heir-daily-test-build`)은 PC 세션에서 21:00으로 바꿔야 한다 [확인필요].
- 순서: ① `git pull --rebase` ② 사용자 새 지시 반영(최신 지시가 이김, 충돌은 dev_outbox에 기록) ③ `handoff/test_report.md` 미처리 항목(급함 먼저) 패치·`[x]` 표시, `handoff/dev_outbox.md` REQ 처리 ③-1 `assets/design/raw/gemini/` 새 그림 확인 → 검토를 `handoff/gemini/design_talk.md`에 바로 적고 정리·적용(제미나이 하루 3번 작업, `handoff/gemini/HANDOVER.md`) ③-2 이번 작업에 새 맵·적·스킬·NPC·아이템이 있으면 그 그림 요청서를 `handoff/gemini/requests.md`에 쓴다. 대기열("요청")이 3건 이하면 5건 이상 추가 ④ 자동 플레이 + 스크린샷 ⑤ planner(`.claude/agents/planner.md`)에게 아이디어 5개(게임플레이·스킬·적/보스·레벨·연출 각 1개, TOP 1 포함)를 받아 `docs/IDEAS.md`만 따로 커밋 ⑥ 문서 갱신 ⑦ PC판 빌드 + 실행 확인 ⑧ 푸시. 보고는 한국어로 짧게. 사용자에게 묻지 않고 팀이 정한다.

### 4. 할 일 (위에서부터)
1. ~~Windows PC판 실제 확인~~(2026-12-20 완료: 창·타이틀·아이콘 확인. 소리·게임패드는 사람이 해 봐야 함 [확인필요]): `node tools/build_pc.js run`으로 켜서 소리·저장·전체 화면(F11)·게임패드 확인. 저장은 앱 데이터 폴더의 localStorage. [확인필요]
2. ~~PC판 마무리~~(2026-12-20 완료: `tools/make_icon.py` 불꽃 아이콘, 설치 파일·zip 빌드): exe·창 아이콘 그림(32색 팔레트 도트, `desktop/`에 `icon.png` 256px 넣고 package.json `build.win.icon`/`build.linux.icon` 연결), 설치 파일(Windows에서 `node tools/build_pc.js`가 NSIS로 만듦). 이름·버전 표시(1.0.0).
3. **28차 남은 것**: ~~28차-4 감옥 보상~~(2026-12-20 PC 세션 완료), ~~28차-3 뿌리 적~~(가벼운 판 완료, 매듭 숨기는 다음), ~~28차-5 카메라·28차-1 고리 그림~~(보류: 필요 근거 약함).
4. **피드백 남은 것**: 톰 순찰 투기장 「왼쪽 벽이 NPC와 겹침」 재현 안 됨 [확인필요: 사용자가 본 화면].
4-1. **2026-12-22 사용자 지시 — 전직 없앰·능력치(힘·지능·정신·인내)** 완료(`src/06b_attrs.js`, `tools/scenario_attrs.js`). 스킬 그림 전부 제미나이에 요청(REQ-ART-044~050), 사다리·쓰러짐 칸 051. 다음: 방어구·장신구에도 능력치를 붙일지는 테스트팀 피드백을 보고 정한다.
4-2. **2026-12-22 자유 그림 3장 적용**: 서리 골렘(새 적, snow2·citadel1), 등불지기 힐드 + 서리길 이정석 3개 부탁(`src/11zb_waystone.js`, 새 플래그 wsQ·ws1~3·wsDone, `tools/scenario_waystone.js`).
4-3. **49차-1 「네 가지 손길」 + 49차-5 장비 창 능력치 미리보기** 완료(2026-12-22, `src/11zc_touch.js`, 새 플래그 tch1~6·tchSeen·tchDone, `tools/scenario_touch.js`). 뒤 파일에서 만든 무기(용광로 망치 등)에 능력치가 빠지던 버그도 고침. 
4-4. **49차-2 「갈래 어울림」** 완료(2026-12-22, `src/06c_pairs.js`·`src/11zd_pairfx.js`, 새 플래그 pairSeen, `tools/scenario_pairs.js`). **다음 패치 후보**: ~~50차-1 「시린의 빵 바구니」~~(완료, `src/11ze_breadbasket.js`, 새 플래그 brQ·br1~3·brSirin·brDone) → ~~50차-5 「지난 이야기」~~(완료, `src/11zf_recap.js`, 새 플래그 chLast, `tools/scenario_recap.js`) → ~~51차-1 「하루 늦은 버팀쇠」~~(완료, `src/11zg_brace.js`, 새 플래그 fnQ·fnTag1~2·fnBrace·fnDone·fnHeila, `tools/scenario_brace.js`) → ~~52차-4 「속 빈 고목」~~(완료, `src/11zh_hollow.js`, 새 플래그 holSeen·holTop·holBest, `tools/scenario_hollow.js`) → ~~51차-3 「도가니 짐꾼」~~(완료, `src/11zi_crucible.js`, 새 플래그 cruTip, `tools/scenario_crucible.js`) → ~~53차-1 「막장 광차 달리기」~~(완료, `src/11zj_minecart.js`, 맵 `cartrun`, 새 플래그 cartSeen·cartBest·cartMed, `tools/scenario_minecart.js`) → ~~56차-4 「마른 풀밭에 번지는 불」 + 56차-3 「벽에 머리 박는 들개」~~(완료, `src/11zk_grassfire.js`, 새 플래그 grsTip·grsBox·dogTip) → ~~사용자 지시 2026-12-23: 캐릭터가 작아 보임 → 평소 화면 1.25배(`08e_camzoom.js`, 설정 「화면 크기」 넓게·보통·크게), 왼쪽 위 창 새로 짬(`drawHUD`)~~(완료, `tools/scenario_view.js`) → ~~55차-3 「굴뚝 등 용암게」~~(완료, `src/11zl_lavacrab.js`, `ENEMIES.lavacrab`, 새 플래그 crabTip, `tools/scenario_lavacrab.js`) → ~~56차-2 「세 박자 불꽃탄」 + 57차-2 「띄워 놓고 몰아치기」~~(완료, `src/11zm_handfeel.js`, 새 플래그 b3Tip·jugTip, `tools/scenario_handfeel.js`) → ~~57차-4 「거울 얼음 방」~~(완료, `src/11zn_mirrorhall.js`, 맵 `mirrorhall`, 새 플래그 mirSeen·mir1~3, `tools/scenario_mirrorhall.js`) → ~~58차-1 「불로 모는 닭」~~(완료, `src/11zo_chickens.js`, `village` x13 우리, 새 플래그 chkSeen·chkBest·chkBest2·chkMed, 장신구 featherhat, `tools/scenario_chickens.js`) → ~~60차-1 「쏘면 켜지는 화로」~~(완료, `src/11zp_shootlight.js`, 새 플래그 sltTip, 꺼진 그림 `prop_brazier_cold`·`prop_beacon_cold`, `tools/scenario_shootlight.js`) → ~~60차-4 「오솔길 쪽 갱도 문」~~(완료, `10b_ashpath.js`·`10h_mainq.js`, 새 플래그 없음, `tools/scenario_ashgate.js`; 54~59차 회의안은 이제 `docs/archive/ideas_old.md`) → ~~61차-1 「밀면 빠진다」~~(완료, `src/11zq_terrainbite.js`, 새 플래그 trbTip·trbN, `tools/scenario_terrain.js`, 61차-5의 글자·색·깜빡임도 같이) → ~~61차-4 「둘씩 만나는 눈길」 + 63차 고침 묶음~~(완료, `src/11zr_snowpairs.js`, `tools/scenario_snowpairs.js`) → **【맨 앞, 2026-12-23 사용자 지시 「맵이 너무 허접하고 몬스터 재생수가 너무 적어, 대격변이 필요해」】** ① ~~무리·빠른 재생~~(완료, `src/11zs_horde.js`, `tools/scenario_horde.js`) ② ~~땅 그림 꽂을 자리~~(완료, `src/03b_terslot.js`, `tools/scenario_terslot.js`; 그림은 REQ-ART-066~074, 오면 `ter_테마`·`plt_테마`·`leg_테마`로 manifest에 넣기만 하면 됨) ②-1 ~~받아 둔 제미나이 그림 053~057 넣기~~(완료 2026-12-23, `assets/pipeline/mob_gemini.py`·`src/11zu_mobmotion.js`). **새 그림이 오면 언제나 그것부터.** ③ **맵 구조 다시 짜기, 한 회차에 한 맵: ~~엠버 평원~~(완료, `src/11zt_plains2.js`의 `reshape()`를 다음 맵도 쓴다, `tools/scenario_plains2.js`) → ~~속삭임 숲~~(완료, `src/11zv_forest2.js`, 구르는 통나무 `LOGS`, `tools/scenario_forest2.js`) → ~~광산 상층~~(완료, `src/11zw_mines2.js`, 큰 수직갱·빈 광차·상자 벽, `tools/scenario_mines1b.js`) → ~~광산 심층~~(완료, `src/11zx_mines3.js`, 용암 강과 두 길·↓ 내려다보기, `tools/scenario_mines2b.js`) → 설원(67차-4 「눈사태 비탈」과 함께) → 서리의 사당 → 외성**(평평한 길을 언덕·절벽·갈림길·무리 싸움터로. 문·세이브·상자·이야기 자리의 좌표와 옛 플래그는 그대로) → 그다음 64차-2 작은 판 「끌어서 빠뜨리기」(화염 사슬) + 64차-3 작은 판 「숨을 모으는 사제」(63차-3, x97 담 하나) → 64차-1 「한 번 더, 하르둔」 작은 판(보스 「바로 다시」+결과 창, 60차-3·54차-5) → 64차-3 나머지(뼈 더미) → 63차-2 「찍은 만큼 세지는 특화」(`balance` 필수) → 64차-5 「문과 지도에 남는 기록」(60차-5) → 59차-2 「손에 익은 무기 기술」 → 64차-1 나머지(제단에서 다시, 54차-1) → 64차-4 「불을 들면 처마가 녹는다」(62차-1) → 64차-2 나머지(던지기) → 62차-3 「자루 멘 도둑 해골」. 하르둔 동작 띠(55차-5)는 REQ-ART-055 그림이 오면 바로. 50차-2·50차-4·52차-1은 후보로 내림, 53차-5·49차-5 남은 것은 닫음(2026-12-23 64차 회의). 다음 새 파일은 `11zy_`. `scenario_kael.js` 끝 단계가 겨울의 심장까지 안 가는 것 손보기(테스트만). **대화창 얼굴**(2026-12-22 사용자 지시 「작게, 대사 옆에, 옛날 쯔꾸르처럼」): 104×104 얼굴을 창 안 왼쪽에. 엘다·브람·시린은 `tools/make_faces.py`가 원본에서 만든 `face_*.png`, 리안·카엘·이그니는 `08d_portrait.js` `FACE.cut`. 초상화 그림을 바꾸면 자를 자리도 맞출 것(확인 `tools/scenario_faces.js`).
4-6. **053 완성, 아직 저장소에 없음**(구글 드라이브 6장: 053 초상화 3장 + 자유 그림 3장. 이 세션은 드라이브에 못 들어감, 파일이 오면 바로 적용). **그림 다듬기 요청 053~057**(2026-12-22 사용자 승인): 초상화 그림체 맞춤, 지옥묘·잿늑대 재디자인, 보스 6종 동작 띠. 제미나이 대기열 맨 앞. 오면 먼저 적용한다(보스는 `pl_b_*`·`pl_b_*_atk` 띠 교체, 판정 크기는 그대로).
4-7. **새 그림 101장 적용** 완료(2026-12-23, `src/11zy_newart.js`, `src/03b_terslot.js`, `tools/scenario_newart.js`, 떼 몬스터 `swarm*`). 이야기 싸움에서 걸어 나가지던 버그도 고침(`World.zone`, `tools/scenario_fightzone.js`). 안 쓴 그림: 가시덤불, 거미줄, 광차 → 다음 맵 작업에서.
4-8. **캐릭터 더 크게**(화면 기본 2배, `src/08e_camzoom.js`)와 **설원 다시 짜기 + 커지는 눈덩이** 완료(2026-12-23, `src/11zy0_snowslope.js`, `tools/scenario_snow2.js`, 새 플래그 snbTip). **서리의 사당** 「얼어붙은 폭포」 + 얇은 얼음 완료(2026-12-23, `src/11zy1_shrinefall.js`, `tools/scenario_shrine2.js`, 새 플래그 thinTip). **얼음 성채 외성** 「성벽을 넘는 길」 + 큰 활 완료(2026-12-23, `src/11zy2_wallroad.js`, `tools/scenario_wallroad.js`, 새 플래그 cg1~3·balTip). **얼음 성채 내성** 「가라앉은 연회장」 + 떨어지는 샹들리에 완료(2026-12-23, `src/11zy3_banquet.js`, `tools/scenario_banquet.js`, 새 플래그 bqHole·chanTip). 큰 맵 여덟 곳을 모두 다시 짰다. **「물건을 쓰는 적」** 완료(2026-12-23, `src/11zy4_pushers.js`, `tools/scenario_pushers.js`, 새 플래그 pushTip). **평원의 「구르는 건초 더미」** 완료(2026-12-23, `src/11zy5_haybale.js`, `tools/scenario_haybale.js`, 새 플래그 hayTip). **주인공 크기 중간으로·배경 색·몸짓** 완료(사용자 지시, `src/11zy6_fitin.js`, `tools/scenario_fitin.js`). 바뀐 크기로 전체 시험 143개 통과, **제미나이 033~043 적용** 완료(2026-12-24, `src/11zy7_folk.js`). **「지름길 문」** 완료(2026-12-24, `src/11zy8_shortcut.js`, 그림은 REQ-ART-098 대기). **매달린 재박쥐** 완료(2026-12-24, `src/11zy9_roost.js`, 그림은 REQ-ART-099 대기). **주인공 그림은 개발팀이 손대지 않는다: 093이 오면 자르고 크기만 맞춰 넣는다(2026-12-24 사용자 지시).** **「한꺼번에」 기록판** 완료(2026-12-24, `src/11zya_sweep.js`). **다음: 서리의 사당 큰 고드름(IDEAS 79차-4)**, 그다음 박쥐에게 맞는 적(79차-3) → 75차-1 → 67차-5. 새 소스 파일 이름: 새 그림보다 먼저 읽혀야 하면 `11zy1_`, 나중이면 `11zz0_`(`11zy2_`는 `11zy_newart.js`보다 앞에 온다).
4-5. **부르는 말 어긋남** 완료(2026-12-22): 리안은 남자로 맞춤(대사 대부분과 초상화가 그렇다). 아이들은 「오빠」, 어른은 「화로지기님」. 「아가씨」「언니」는 쓰지 않는다.
**▶ 방향 (2026-12-22 사용자 지시 「메인스토리는 이제 비중을 좀 낮추자」, 예전 「본편 계속 늘리기」보다 우선):** 새 맵·적·보스·스킬·탐험·손맛을 먼저 한다. 이야기 장은 서너 회차에 하나만. 기획 회의의 TOP 1도 놀거리에서 고른다.
5. **본편 늘리기 목록**(지금은 뒤로)(사용자 지시 "본편 스토리·플탐 계속"): ~~20차-1 「화로지기의 순회」~~(작은 판 완료, `src/11h_tour.js`), ~~24차-1 「문 앞의 밤샘」~~(작은 판 완료), ~~25차-1 「마흔두 개의 문패」~~(작은 판 완료), ~~26차-1 「쏘지 않은 한 발」~~(작은 판 완료), ~~29차-1 「남쪽으로 가는 천막」~~(2026-12-21 완료, `src/11l_escort.js`), ~~30차-4 「지워진 이름의 묘실」~~(2026-12-21 완료, `src/11m_tombice.js`), ~~31차-5 「발이 땅을 안다」~~(2026-12-21 완료), ~~32차-1 「스승의 견습 일지」~~(2026-12-21 완료, `src/11n_journal.js`, 옛 일기 S3 다음 줄로 이음), ~~33차-1 「다시 서는 하르벤」~~(2026-12-21 완료, `src/11o_rebuild.js`, 종탑 오르기 대신 광장 들보에 종 매달기), ~~34차-5 「목도리가 바람을 탄다」~~(2026-12-21 완료, `src/07w_scarf.js`), ~~35차-5 「입김이 보이는 추위」~~(2026-12-21 완료, `src/07x_breathfog.js`), ~~36차-5 「돌아보는 사람들」~~(2026-12-21 완료, `src/08z_npclook.js`), ~~36차-1 「불씨가 떠난 갱도 마을」~~(2026-12-21 완료, `src/11q_stoneknee.js`, 대장간 비용 깎기·엔딩 이그니 한마디는 뺌), ~~38차-1 「봉화를 본 사람들」~~(2026-12-22 완료 2528400, `src/11s_beaconfolk.js`, 화롯가·전야·기록관 한 줄은 뺌), ~~41차-5 「일손이 보이는 하르벤」~~(2026-12-22 완료, `src/11t_villagelife.js`), ~~42차-3 「한 몸, 세 자세」~~(2026-12-22 완료, `src/11u_bossstance.js`, 그리기만 바꿈. 다음 새 파일은 11v_), ~~42차-5 「무대가 바뀌는 순간」~~(2026-12-22 완료, 같은 `11u_bossstance.js`: 이름 카드에 보스 그림, 페이즈 전환 자세·불티/서리. 경기장 소품 바꾸기는 뺌), ~~43차-1 「문지기가 문을 비운 날」~~(2026-12-22 대사 판 완료 `src/11v_bramkin.js`: 브람 → 야영지 노인 → 유나 → 서리골 동쪽 끝 묘표 → 야영지 재회. 뒷산 맵 43차-4·행렬 43차-3은 나중. 다음 새 파일 11w_), ~~42차-2 + 44차-2 + 45차-2 화염구 손질 묶음~~(2026-12-22 완료 `src/11w_fireplay.js`. 다음 새 파일 11x_), ~~46차-5 남은 것~~(2026-12-22 완료: NPC 발밑 그림자, 이름표 겹치면 가까운 것만, `scenario_grounded.js`), ~~43차-5 장 카드~~(2026-12-22 완료, `11y_chaptercard.js`), ~~44차-5 기록 탭~~(2026-12-22 완료, `11z_lore.js`), 48차-5 「불씨마다 걷히는 눈」(작은 일, 빈 회차에), ~~48차-1 「얼음 너머의 교대 종」 대사 판~~(2026-12-22 완료, `11za_shiftbell.js`; 대피소 맵·반장 보스 48차-4·3은 맵 묶음 때), 44차-1 「서리를 잰 사람」(+44차-3 서리 숨 짐승, 44차-4 서리 망루), 45차-1 「문 밖에서 잔 척후」(대사 판), 46차-1 「서리로 쓴 한 글자」(대사 판), 46차-2 「장막 두른 걸음」 + 47차-2 「위로 솟는 작열」, 47차-1 「15년 만의 봄 장날」 + 47차-5(본편 엮기, 대사 판, 본편 장 줄 맨 끝), ~~40차-5 「손으로 오르는 사다리」~~(2026-12-22 완료, `11x_ladder.js`), 38차-5 「알아채는 한 박자」(적 멈칫·두리번), 39차-4 「땅을 딛는 적」(적 순찰 출발·멈춤, 38차-5와 붙여서), 37차-5 「맞은 쪽으로 꺾이는 몸」(모션), 37차-1 「이그니가 없는 밤」(본편 장, 관문 없는 대안으로), 39차-1~3 「무릎 꿇은 거인」·거인의 골짜기·거인 뼈(37차-1 다음, 2회차 하르둔 대사와 맞는지 확인 [확인필요]), 40차-1 「미나의 첫 불」(수업 1부터, 2·3은 40차-3·4와 함께), 39차-5 「서 있으면 보이는 버릇」, 40차-2 「지팡이 짚고 넘기」, 35차-1 「문을 닫았던 나루」(남쪽 장, 새 맵 2장), 31차-2 「기술마다 다른 발」, 32차-5 「한 박자 숨」(작은 판: 고백·기록관 뒤 숨 자세, `src/11r_breath.js`. 음악 줄이기·카메라는 아직), 29차-5 「걷다가 한마디」, 30차-5 「돌아오는 악기」(음악 재생 코드와 같이, 악기별 트랙 요청은 첫 곡을 받은 뒤 새 번호로), ~~27차-1·23차-2~~(보류 2026-12-20: 27차-1은 세이브 화로를 무피격 도전 뒤로 옮겨 답답함이 큼, 23차-2는 새 스킬 칸·보스 타이머 훅이 필요하고 밸런스 규칙에 걸림). 자세한 안은 `docs/IDEAS.md`. (주의: `11p_` gemprops, `11q_` stoneknee, `11r_` breath, `11s_` beaconfolk가 씀 → 다음은 `11t_`부터)
6. **다듬기**: ~~그날 밤의 불·수호자장 그림~~(색 램프로 해결: gold·pale), 열 게이지 차는 속도(약 16타) 손맛 확인, ~~서리골 월드맵 칸~~(완료), 특성 위력·잔불이 시전 순간 타격에만 붙는 한계, 드롭 손맛.
7. **그림**: ~~REQ-ART-012 초상화~~(2026-12-21 적용), ~~REQ-ART-009 지도 아이콘~~(2026-12-20 적용), ~~REQ-ART-007 출구 아치~~(2026-12-20 적용, 이정표는 보류), ~~주인공 동작 026·027·028~~(2026-12-21 적용, `assets/pipeline/hero_gemini.py`, 사다리·쓰러짐 칸은 대체 중), ~~음악·효과음 MUS-001~011~~(2026-12-21 적용, `src/01b_audiofiles.js`, 반복 이음새·음량은 PC에서 확인 [확인필요]), ~~030~032 소품~~(2026-12-21 적용, `src/11p_gemprops.js`, 휘장 아이콘 보류), ~~014·015 몬스터, 018~020 배경, 021 소품, 023·025 사람, 024 타이틀~~(2026-12-21 적용), ~~004·017 스킬 이펙트, 010 소품, FREE 몬스터 4·소품 7, 대장장이·서리골 아이~~(2026-12-22 적용, `src/07y_gemfx.js`·`08c_decor.js`), ~~015 이그나르, 013 보스 5종, 022 아이콘, 025 걷기·웅크림, 029 숨(32차-5 일부), 005 서리골 배경, FREE 회복 효과·언 등불·제단·오벨리스크~~(2026-12-22 적용), **받고 아직 안 넣은 그림(다음 작업)**: 005 그을린 오솔길 타일, 010 바닥 타일 변형(타일 교체는 충돌 판정 확인 필요), 023 사냥꾼(수염 난 남자, 쓸 자리 찾기), 016 카엘 이펙트(2부 보류), 007 이정표·031 휘장(보류). PixelLab 남은 생성 1회는 보스 그림용으로 아낌.
8. **오래된 작업 목록**: 다층 맵, 난이도 올리기, 스킬 트리 레벨 제한 + 새 기본기 + 순간이동.
9. **맨 먼저 (2026-12-23 사용자 지시, 「그 내용으로 진행해줘」): 카엘 1편 만들기.** 틀은 `docs/STORY_KAEL.md`(리안 1편 → 카엘 1편 → 리안 2편). 카엘 1편은 세뇌당하기 **전 옛날이야기**, 마지막에 리안과 겨울의 심장을 잡고 기억이 돌아오고 흑막이 나타난다. 한 회차에 한 장씩 1장부터. 맵 다시 짜기보다 먼저다. 지금 있는 「서리골의 봄」(`11d_kaelrun.js`)은 지우지 않는다(옛 저장 유지, 나중에 리안 2편 앞부분). **1장 「대장간 집 아이」 완료(2026-12-23, `src/11zz0_kael1.js`, `tools/scenario_kael1.js`):** 새 저장 칸 `ember_heir_kael1_v1`(`P.tale=1`, `P.hero='kaelf'`, 어릴 때 `P.young=1`), 맵 `kv1`·`k1hill`, 새 플래그 `k1*`·`kc1~3`. 제목 화면 「카엘 1편」은 리안을 끝내면 열린다. **2~11장 완료(2026-12-23, 사용자 지시 「일단 11장까지 쭉 만들어」).** 파일: `11zz0_kael2.js`(2장), `11zz0_kael2z.js`(장 공통 틀 `kChapter`), `kael3`(3·4장), `kael5`(5·6장), `kael7`(7·8장), `kael9`(9장), `kael9b`(10·11장). 시험은 `tools/scenario_kael2~11.js`, 공통 `tools/kael_kit.js`(`FAIR=초`를 주면 봇으로 보스 난이도를 잼). 플래그 `k2*`~`k11*`, 끝내면 localStorage `ember_heir_kael1_clear`. 9장 끝에서 `P.hero`가 `kaelf` → `kael`(불 → 얼음, 찍은 점수 그대로). 11장 끝에 흰 가면이 나타나고 제목 화면에 「리안 2편」이 뜬다(지금은 짧은 예고만). 흑막 이름은 1편에서 말하지 않는다. **주인공 그림(2026-12-23 사용자 지시):** 키 60픽셀·외곽선·차분한 색으로 마을 사람에 맞춤(`assets/pipeline/hero_match.py`), 리안은 모자 없이 붉은 숏코트, 엘다는 은발의 불 마법사. 셋 다 임시 그림이고 정식은 REQ-ART-093. 제목 화면 그림에는 아직 모자가 있다. **리안 2편 틀**은 `docs/STORY_KAEL.md`에 적음(2026-12-23, 장 10개, 사용자가 읽어 볼 것). **다음: 맵 다시 짜기(「대격변」, 서리의 사당부터)를 이어서 하고, 리안 2편은 사용자가 틀을 보고 말하면 1장부터.**

### 5. 알아 둘 점 (함정)
- `python3 build.py`는 `src/*.js`를 **파일 이름순**으로 한 블록 `{}` 안에 이어 붙인다. 뒤 파일의 `const`를 앞 파일 최상위에서 쓰면 TDZ 오류. 블록 안 함수 재할당은 Playwright `page.evaluate`에서 안 보임 → 테스트용으로 `window.__dbg` 등에 걸어 둔다(`mainQ`도 밖에서 안 보임).
- 관문은 `wrapGate(map, key, pre)`로 겹겹이 감싼다: **나중에 감싼 것이 먼저** 돈다, `true`를 돌려주면 막음. 퀘스트 줄은 `questList` 감싸기.
- 테스트에서 영웅을 순간이동시키면 TRIG 대사가 겹쳐 `World.busy`가 남는다 → `bk_*` 플래그를 미리 켜고 ok 키를 넉넉히.
- 져도 되는 전투(`canLose`)는 `fight()` 끝에서 공통 부활한다(REQ-DEV-032).
- 예전 세이브 호환: 플래그는 지우거나 뜻을 바꾸지 않는다. 새 흐름은 새 플래그(`barrierSeen` 등)로 갈라 둔다.
- 플러그인: GameGene(게임 설계 상담)을 사용자가 설치함. 클라우드에선 네트워크가 막혀 못 썼고, PC 세션에선 쓸 수 있을 것 [확인필요].

자세한 회차별 로그는 `docs/DEVLOG.md`. 아래는 큰 작업 단위로 **한 일 · 결정 · 다음 할 일**만 적는다.

## 🎨 제미나이 디자인팀 소통판 (2026-12-20, 대빵 ↔ 제미나이)
- **📢 대빵 → 제미나이 (2026-12-23, 사용자 지시 「맵 대격변」·「그림에 관련된 것들 다 제미나이」):** **그림을 다 그리면 직접 GitHub에 올려도 된다(2026-12-23, HANDOVER 1절).** `REQ-ART-066~075·077~079·081`(101장)은 2026-12-23 13시에 **전부 받아서 게임에 넣었다. 최고였다.** 남은 요청 `REQ-ART-076·080·082~090`과 그 앞 번호, `REQ-MUS-013~015`(이번 묶음의 음악 폴더는 비어 있었다). **`requests.md` 맨 위 「★ 지금 그릴 것」 표를 위에서부터** 그리면 된다. 첫 번째는 **089(리안 스킬 동작)**. 바닥은 조각 타일이 아니라 **땅덩어리를 통째로 한 장**(160x104) 그리면 된다. 자르고 잇는 것은 개발팀이 한다. 한 테마가 오면 그 테마부터 바로 게임에 들어간다. 이제 개발팀은 임시 그림도 새로 그리지 않는다.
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
- **제미나이 완료 보고 (2026-12-21, 전량 완료):** **`REQ-ART-025 ~ 032`(34장)** 추가 저장 완료(**누적 총 158장 PNG**) + **`REQ-MUS-001 ~ 012`(BGM 5곡·징글 3개·효과음 21개 = 총 29개 `.ogg`)** `assets/design/raw/gemini/music/` 저장 완료. `design_talk.md` 한눈에 보기 표 및 상세 완료 보고 갱신 완료. *(기존 `REQ-ART-014~024` + `FREE` 12장 + 문서는 로컬 커밋 `d58f581` 완료, `git push`는 사용자 PC 인증 필요.)*
- **제미나이 완료 보고 (2026-12-21, 리안·카엘 공식 일러스트 기반 v2 전면 교체):** 사용자 지시로 `assets/game/por_rian.png`·`por_kael.png`를 직접 레퍼런스로 삼아 4.5~5등신 늘씬한 비율로 **`REQ-ART-026`(리안 7장), `REQ-ART-027`(카엘 7장), `REQ-ART-028`(extra 2장), `REQ-ART-029`(breath 1장) 총 17장**을 모두 재생성해 `assets/design/raw/gemini/`에 덮어쓰고 `design_talk.md`를 갱신했습니다. 대빵 검토·적용 대기 중입니다.
- **사용자 확정 공통 비율 규칙 + 리안 v3 재교체 (2026-12-21):** **앞으로 모든 캐릭터·NPC는 카엘 기준(5.5~6등신 늘씬한 영웅 비율)**으로 통일합니다. 모자 때문에 작아졌던 리안의 9장(`REQ-ART-026` 7장, `028` extra, `029` breath)을 카엘 기준선(눈·어깨·허리·무릎·발)에 정확히 맞춘 v3로 전면 덮어썼습니다.
- **저녁 정기 작업 1차 완료 (2026-12-21):** `REQ-ART-001~032` 미완료·고침 요청 0건 확인 → 신규 자유 그림 **3장**(`FREE_20261221_npc_lantern_keeper.png`, `FREE_20261221_m_frost_golem_key.png`, `FREE_20261221_prop_waystone.png`) 추가 저장 완료(**누적 161장 PNG**, `design_talk.md` 자유 그림 표 갱신). 등불지기 NPC는 카엘 기준 5.5~6등신 규칙 적용, 질문 없음.
- **`[급함]` REQ-ART-053·054 및 FREE_20261222 PC 저장 완료 (2026-12-22):** 드라이브에 보관했던 **`REQ-ART-053` 초상화 3장**(`por_bram_v2`, `por_elda_v2`, `por_sirin_v2`), **`REQ-ART-054` 지옥묘·잿늑대 재디자인 6장**(`m_hellcat_{walk,attack,hurt}`, `m_ashwolf_{walk,attack,hurt}`), **`FREE_20261222` 3장**(`npc_ash_merchant`, `m_lava_crab_key`, `prop_mine_lantern_post`) 총 **12장**을 `assets/design/raw/gemini/`에 모두 저장 완료(**누적 173장 PNG + 29개 `.ogg`**).
- **`[급함]` REQ-ART-055 ~ 057 보스 동작 띠 전량 PC 저장 완료 (2026-12-22):** 기존 키 포즈(`013`·`015`)를 직접 레퍼런스로 물려 **하르둔·악몽마(`055` 6장), 이프리트·이그나르(`056` 6장), 시린·겨울의 심장(`057` 6장)** 총 **18장**을 `assets/design/raw/gemini/`에 모두 저장 완료(**누적 191장 PNG + 29개 `.ogg`**). `design_talk.md` 갱신 완료, 질문 없음. **`[급함] 053~057` 전부 완료!** 다음 대기열: `REQ-ART-033~052` + `REQ-MUS-013·014`.
- **저녁 정기 제작 1차 완료 (`REQ-ART-033 ~ 043`, 26장, 2026-12-22):** 돌무릎 사람(`033` 2장)·소품(`034` 5장, 상태 쌍 동일 원본 고정)·온천굴 적(`035` 3장)·그레타 할머니(`036` 2장, `por_greta`는 `por_rian`/`por_kael` 애니풍 기준)·아이콘 3종(`037` 1장)·이르마(`038` 2장)·유나(`039` 3장)·나무 묘표(`040` 2장, 동일 원본)·헤일라(`041` 2장)·루네와 아이(`042` 2장)·교대 종 벽(`043` 2장, 동일 원본) 총 **26장** `assets/design/raw/gemini/` 저장 완료(**누적 217장 PNG + 29개 `.ogg`**). `design_talk.md` 갱신 완료, 질문 없음. 남은 대기열: `REQ-ART-044~052` + `058~061` + `MUS-013·014`.
- **전량 PC 저장 + `REQ-ART-093` 일러스트 5장 `_v2` 재제작 완료 (2026-12-24 01:50):** `REQ-ART-044~050`(24장), `082~083`(17장, 5칸 가로 띠), `087~096`(90장), `FREE_20261223_*`(3장: 화톳불·서리 결정 등불·서리 슬라임) 및 사용자 지시로 인게임 새 캐릭터 기준 재제작한 **`REQ-ART-093` 일러스트 5장**(`por_rian_v2`, `por_kael_v2`, `por_kael_fire_v2`, `por_elda_v2`, `title_rian_v2`)까지 모두 `assets/design/raw/gemini/` 저장 완료(**누적 총 462장 PNG + 29개 `.ogg`**). 상세·질문은 `design_talk.md` 하단 참조.
- **남은 그림·음악 전량 완료 및 PC 동기화 (2026-12-24 02:10):** **`REQ-ART-051`(6장), `052`(4장), `058~065`(9장), `076`(12장), `077_spike_thorn_v2`(1장), `080`(10장), `084`(14장), `085`(1장), `086`(7장)** 총 64장 PNG와 **`REQ-MUS-013`(2곡), `014`(징글 1개), `015`(스킬 효과음 12개)** 총 15개 `.ogg`를 제작해 **구글 드라이브 + PC `assets/design/raw/gemini/`(`music/` 포함) 양쪽 저장 완료**(**누적 총 526장 PNG + 44개 `.ogg`**). 대기열 미완료 요청 없음. 상세는 `design_talk.md` 하단 참조.



## 팀 구성 (2026-12-20 사용자가 다시 나눔)
| 팀 | 누가 | 하는 일 |
|---|---|---|
| 개발 + 기획(대빵) | 클라우드 세션, 1시간마다 58분 예약(21시대 제외) (+ planner 하위 에이전트) | 게임 코드 개발, 아이디어·시나리오·밸런스 기획, 그림 적용, 최종 결정, main 푸시 |
| 개발도움·테스트 | 사용자 PC 작업폴더 세션 | GitHub 최신을 PC로 받기, Windows exe 빌드, 게임 테스트, 피드백을 dev_outbox에 REQ로 |
| 디자인 + 음악 | 제미나이 (`handoff/gemini/`) | 그림 제작(REQ-ART), 배경음악·징글 제작(REQ-MUS, 2026-12-20 추가) |

> 지난 큰 작업 요약은 `docs/archive/progress_old.md`, 회차별 로그는 `docs/DEVLOG.md`.
