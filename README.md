# 잿불의 계승자 (Ember Heir)

픽셀아트 횡스크롤 실시간 액션 RPG. 화염술사 리안의 이야기를 끝내면 얼음술사 카엘의 2회차가 열립니다.

## 실행
1. `python3 build.py`
2. `cd dist && python3 -m http.server 8123`
3. http://localhost:8123 열기

조작: 방향키 이동, Z 공격, X 점프, A·S·D·F 스킬, E 무기 기술, Shift 구르기, C 메뉴. 게임패드·터치 지원.

## 문서 안내 — 무엇을 보고 싶을 때 어디를 열면 되나
| 보고 싶은 것 | 파일 |
|---|---|
| 지금 어디까지 됐나, 다음엔 뭘 하나 | `PROGRESS.md` |
| 디자인팀에 보낸 요청, **내가 정해야 할 것** | `handoff/dev_outbox.md` (맨 위 「사용자 확인 필요」) |
| 내가 내린 지시(1순위) | `handoff/PROJECT.md` (사용자가 작성) |
| 디자인팀의 질문·결과물 | `handoff/design_outbox.md` (디자인팀이 작성) |
| 스토리 (1회차·카엘·2회차) | `docs/STORY.md` |
| 아이디어 목록 | `docs/IDEAS.md` |
| 회차별 작업 로그, 결정 근거 | `docs/DEVLOG.md` |
| 화면(UI) 규칙 | `docs/UI_GUIDE.md` |
| 팀 규칙, 작업 방식 | `CLAUDE.md` |
| 에셋 출처·라이선스 | `CREDITS.md` |

## 팀
- 개발팀: 메인 세션(대빵) · 기획팀: planner 하위 에이전트 · 디자인팀: 다른 세션 (`handoff/`로만 소통)
