# 잿불의 계승자 (Ember Heir)

픽셀아트 횡스크롤 실시간 액션 RPG. 화염술사 리안의 이야기를 끝내면 얼음술사 카엘의 2회차가 열립니다.

## 실행 (PC 게임, 2026-12-20부터)
- **바탕 화면의 「잿불의 계승자」 아이콘**을 두 번 누르면 바로 실행(이 PC. 빌드 결과 `desktop/release/win-unpacked/EmberHeir.exe`를 가리킴).
- **Windows에서 바로 하기**: `desktop/release/EmberHeir Setup 1.0.0.exe`(설치 파일)를 실행하거나, `EmberHeir-1.0.0-win.zip`을 풀고 `EmberHeir.exe`.
- 빌드(어느 OS든): Node.js 20 이상 + Python 3 → `node tools/build_pc.js` (Windows: 설치 파일 + zip, 리눅스: AppImage).
- 개발 중 바로 띄우기: `node tools/build_pc.js run`
- PC 전용 키: F11 또는 Alt+Enter 전체 화면. 저장은 PC 안(앱 데이터 폴더)에 남습니다.
- 브라우저로 보기(테스트용): `python3 build.py` → `cd dist && python3 -m http.server 8123` → http://localhost:8123

조작: 방향키 이동, Z 공격, X 점프, A·S·D·F 스킬, E 무기 기술, Shift 구르기, C 메뉴. 게임패드·터치 지원.

## 폴더 안내
```
ember-heir/
├─ README.md       ← 지금 이 파일: 실행법, 폴더 안내
├─ CLAUDE.md       ← 팀 규칙, 팀 구성, 파일 안내 (작업자용)
├─ PROGRESS.md     ← 지금 상태와 할 일
├─ CREDITS.md      ← 에셋 출처·라이선스
├─ handoff/        ← 팀끼리 주고받는 곳
│   ├─ dev_outbox.md   개발팀: 아직 안 끝난 작업 요청과 결정
│   ├─ test_report.md  테스트팀: 버그·피드백 (매일 19시)
│   └─ gemini/         디자인·음악팀(제미나이): 요청서, 검토 기록, 인수인계
├─ docs/           ← 기획과 기록
│   ├─ STORY.md, IDEAS.md, UI_GUIDE.md, DEVLOG.md
│   └─ archive/        끝난 REQ, 지난 아이디어, 옛 디자인팀 기록 (볼 일 거의 없음)
├─ src/            ← 게임 코드 (이름순으로 합쳐서 빌드)
├─ assets/         ← 그림·글꼴 (game = 게임에 들어가는 그림, design = 제미나이 원본, specs = 그림 사양)
├─ tools/          ← 빌드·테스트 도구 (scenario_*.js = 자동 플레이 테스트)
└─ desktop/        ← PC판(Electron) 껍데기
```
자주 볼 파일은 **PROGRESS.md**(상태), **handoff/test_report.md**(테스트 결과), **handoff/gemini/design_talk.md**(그림) 세 개면 충분합니다.

## 팀 (2026-12-20)
- 개발팀 + 기획팀: 클라우드 세션 (2시간마다 58분 자동 작업, 19시대는 쉼)
- 디자인팀 + 음악팀: 제미나이
- 개발도움·테스트팀: PC 작업폴더 세션 (매일 19시)
