# 잿불의 계승자 (Ember Heir)

픽셀아트 횡스크롤 실시간 액션 RPG. 화염술사 리안의 이야기를 끝내면 얼음술사 카엘의 2회차가 열립니다.

## 실행 (PC 게임, 2026-12-20부터)
- **바탕 화면의 「잿불의 계승자」 아이콘**을 두 번 누르면 바로 실행(이 PC. 빌드 결과 `desktop/release/win-unpacked/EmberHeir.exe`를 가리킴).
- **Windows에서 바로 하기**: `desktop/release/EmberHeir Setup 1.0.0.exe`(설치 파일)를 실행하거나, `EmberHeir-1.0.0-win.zip`을 풀고 `EmberHeir.exe`.
- 빌드(어느 OS든): Node.js 20 이상 + Python 3 → `node tools/build_pc.js` (Windows: 설치 파일 + zip, 리눅스: AppImage). 리눅스는 `sh tools/build_pc.sh`도 됨.
- 개발 중 바로 띄우기: `node tools/build_pc.js run`
- PC 전용 키: F11 또는 Alt+Enter 전체 화면. 저장은 PC 안(앱 데이터 폴더)에 남습니다.
- 브라우저로 보기(테스트용): `python3 build.py` → `cd dist && python3 -m http.server 8123` → http://localhost:8123

조작: 방향키 이동, Z 공격, X 점프, A·S·D·F 스킬, E 무기 기술, Shift 구르기, C 메뉴. 게임패드·터치 지원.

## 문서 안내 — 무엇을 보고 싶을 때 어디를 열면 되나
| 보고 싶은 것 | 파일 |
|---|---|
| 지금 어디까지 됐나, 다음엔 뭘 하나 | `PROGRESS.md` |
| 작업 요청(REQ)과 진행 상태, 팀이 내린 결정 | `handoff/dev_outbox.md` |
| 내가 내린 지시(1순위) | `handoff/PROJECT.md` (사용자가 작성) |
| 그림 규칙과 사양 (주인공·몬스터·맵) | `assets/ART_GUIDE.md`, `assets/specs/` |
| 디자인팀 인수인계 메모 | `handoff/DESIGN_HANDOVER.md` |
| 끝난 디자인팀 세션의 기록 | `handoff/design_outbox.md` (보관용) |
| 스토리 (1회차·카엘·2회차) | `docs/STORY.md` |
| 아이디어 목록 | `docs/IDEAS.md` |
| 회차별 작업 로그, 결정 근거 | `docs/DEVLOG.md` |
| 화면(UI) 규칙 | `docs/UI_GUIDE.md` |
| 팀 규칙, 작업 방식 | `CLAUDE.md` |
| 에셋 출처·라이선스 | `CREDITS.md` |

## 팀
- 개발 + 디자인: 메인 세션(대빵) + designer 하위 에이전트(그림) · 기획: planner 하위 에이전트
- 디자인팀 세션은 2026-12-18에 끝났고, 그 일은 메인 세션이 이어받았다.
