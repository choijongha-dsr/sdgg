# 🚀 프로젝트 이름: 연선 작업일보 키오스크

> **한 줄 요약:** 연선(STRAND) 공정 작업자가 현장 키오스크에서 5단계 마법사로 작업일보를 입력하면 Google Sheets에 저장되고, 사무실에서는 별도 화면으로 실시간 조회할 수 있는 도구입니다.

---

## 🤖 AI 도구 시작하기 (필독)

이 프로젝트는 어떤 AI 도구를 사용하든 **DSR 개발 규칙이 자동 또는 수동으로 적용**됩니다.
사용하는 AI 도구에 따라 아래 방법으로 시작하세요.

### IDE / 코딩 에이전트 도구 (자동 적용)

| 도구 | 방법 |
| :--- | :--- |
| Claude Code | 프로젝트 폴더를 열면 `CLAUDE.md`가 자동으로 읽힙니다. 별도 작업 불필요. |
| Cursor | 프로젝트 폴더를 열면 `.cursorrules`가 자동으로 읽힙니다. |
| GitHub Copilot | `.github/copilot-instructions.md`가 자동으로 읽힙니다. |
| Windsurf | `.windsurfrules`가 자동으로 읽힙니다. |
| Gemini CLI | `GEMINI.md`가 자동으로 읽힙니다. |
| OpenAI Codex CLI | `AGENTS.md`가 자동으로 읽힙니다. |

> 💡 **Git hook 자동 설치:** IDE 도구 사용 시 AI가 대화 시작 시 자동으로 hook을 설치합니다.
> 수동으로 설치하려면 프로젝트 루트에서 아래 명령을 실행하세요. (clone 후 최초 1회)
> ```bash
> bash _admin/install-hooks.sh
> ```

### 챗 기반 도구 (매 대화 시작 시 첨부 필요)

> ChatGPT, Gemini 웹, Claude.ai 웹 등 브라우저에서 사용하는 AI 도구는  
> 파일을 자동으로 읽을 수 없습니다. 새 대화를 시작할 때마다 아래 단계를 따르세요.

**1단계** — 새 대화를 시작합니다.

**2단계** — 프로젝트 폴더에서 `CLAUDE.md` 파일을 AI 대화창에 첨부(업로드)합니다.

**3단계** — 다음 문장을 입력합니다.
```
첨부한 CLAUDE.md 파일을 읽고, 이 파일의 규칙을 이번 대화 전체에 적용해줘.
읽었으면 "DSR 규칙 확인 완료"라고 답하고 작업을 시작해줘.
```

**4단계** — AI가 "DSR 규칙 확인 완료"라고 답한 후 개발을 시작합니다.

> ⚠️ CLAUDE.md를 첨부하지 않으면 AI가 DSR 보안 규칙을 모른 채로 코드를 작성합니다.

---

## 👤 프로젝트 정보

| 항목 | 내용 |
| :--- | :--- |
| 작성자 | 생산팀-최종하 |
| 최종 수정일 | 2026-07-10 |
| 상태 | ✅ 개발 완료 |

---

## 📌 프로젝트 목적

- 연선(STRAND) 공정 현장에서 종이 작업일보를 수기로 작성하던 업무를 키오스크 화면 입력으로 대체
- 기본정보 → 구성표 → 보빈검사 → 불가동요인 → 환경정리 순서의 5단계 마법사로 입력 항목을 단계별로 안내해 누락·오입력을 줄임
- 입력 데이터를 Google Sheets에 자동 저장해 사무실에서 별도 화면으로 실시간 조회 가능하게 함
- 네트워크가 불안정한 현장 환경을 고려해 저장 실패 시 로컬에 임시 보관 후 재시도하는 오프라인 대응 포함

---

## ✨ 주요 기능

- **5단계 키오스크 입력 마법사** (`index.html`)
  1. 기본정보 (날짜, 설비, 작업자, 근무조)
  2. 구성표 입력
  3. 보빈검사 입력
  4. 불가동요인 / 단선 메모 입력
  5. 환경정리 체크 및 최종 제출
- **Google Sheets 연동 저장**: Apps Script 웹앱(`apps-script/Code.gs`)을 통해 제출 데이터를 시트에 기록
- **오프라인 재시도**: 네트워크 오류 시 `js/storage.js`가 입력 데이터를 로컬에 보관하고, 연결 복구 시 재전송
- **사무실 조회 화면** (`list.html`): 제출된 작업일보 목록을 조회
- **순수 로직 모듈의 단위 테스트(TDD)**: `wizardState`, `validate`, `format`, `storage` 각각 `tests/`에 테스트 존재

---

## 💻 실행 환경

- 브라우저: Chrome 권장
- 실행 방식: 정적 HTML/JS, 로컬 웹서버(Python 내장 서버)로 구동
- 추가 설치 필요 여부: Python 3 (테스트/개발 환경에서는 Node.js, `node --test` 사용)
- 데이터 저장: Google Sheets + Google Apps Script (CLAUDE.md 데이터 저장 2단계 원칙 적용)

---

## 🛠 사용 방법

*비개발자 동료도 따라 할 수 있게 적어주세요.*

1. 프로젝트 폴더에서 터미널을 열고 아래 명령으로 로컬 웹서버를 실행합니다.
   ```bash
   python -m http.server 8080
   ```
2. 브라우저에서 아래 주소로 접속합니다.
   - 현장 키오스크 입력 화면: `http://localhost:8080/index.html`
   - 사무실 조회 화면: `http://localhost:8080/list.html`
3. **Google Sheets 연동 설정 (최초 1회, 필수)**
   - `js/config.example.js` 파일을 같은 폴더에 `js/config.js`라는 이름으로 복사합니다.
   - `js/config.js` 안의 Apps Script 웹앱 URL 값을 실제 배포된 URL로 채웁니다.
   - `js/config.js`는 `.gitignore`에 포함되어 있어 저장소에 커밋되지 않습니다. URL은 팀 보안 채널로만 공유하세요.
   - Google Sheets와 Apps Script는 반드시 **DSR 공용 팀 계정**으로 생성해야 합니다. (개인 계정 생성 금지 — CLAUDE.md 2단계 원칙 참고) 팀 계정 정보는 전산팀에 문의하세요.
4. 키오스크 화면에서 5단계 입력을 순서대로 진행한 뒤 제출하면 Google Sheets에 데이터가 저장됩니다.
5. 사무실 조회 화면(`list.html`)에서 제출된 작업일보 목록을 확인할 수 있습니다.

---

## 📂 입력 / 출력 파일

- 입력: 키오스크 화면에서 입력하는 작업일보 데이터 (기본정보/구성표/보빈검사/불가동요인/환경정리)
- 출력: Google Sheets에 저장되는 작업일보 행 데이터 (`apps-script/Code.gs`의 `createRow`를 통해 기록)
- 설비/작업자 명단: `js/data/` 폴더의 JSON 파일 (배포 전 실제 명단으로 교체 필요)

---

## ⚠️ 오류 발생 시 확인 사항

- 화면이 정상 동작하지 않으면 브라우저를 새로고침해 주세요.
- Chrome 브라우저 사용을 권장합니다.
- 제출이 실패하면 네트워크 연결을 확인하세요. 데이터는 로컬에 임시 저장되며 연결 복구 시 자동 재전송을 시도합니다.
- `js/config.js`가 없거나 Apps Script URL이 비어 있으면 Google Sheets 저장이 동작하지 않습니다.
- 계속 오류가 발생하면 전산팀에 문의해 주세요.

---

## 🤖 AI 활용 정보 (Vibe Coding 기록)

- **사용 AI:** Claude Code (Claude Sonnet 5)
- **핵심 프롬프트:**
  > "연선 공정 작업일보를 종이 대신 키오스크 화면에서 5단계로 입력받고, Google Sheets에 저장한 뒤 사무실에서 조회할 수 있는 화면을 HTML/JS로 만들어줘. 순수 로직은 TDD로 작성해줘."

---

## 📁 주요 파일 설명

- `index.html`: 현장 키오스크 입력 화면 (5단계 마법사)
- `list.html`: 사무실 조회 화면
- `js/app.js`: 키오스크 마법사 흐름 제어 로직
- `js/wizardState.js`: 마법사 단계별 상태 관리 (순수 로직, 테스트 있음)
- `js/validate.js`: 입력값 검증 로직 (순수 로직, 테스트 있음)
- `js/format.js`: 제출 데이터 포맷 변환 로직 (순수 로직, 테스트 있음)
- `js/storage.js`: 오프라인 저장/재시도 로직 (순수 로직, 테스트 있음)
- `js/sheetsApi.js`: Google Sheets Apps Script 웹앱과의 통신 로직
- `js/listApp.js`: 조회 화면 로직
- `js/steps/`: 마법사 각 단계별 화면 렌더러
- `js/data/`: 설비/작업자 명단 등 읽기 전용 데이터 (JSON)
- `js/config.example.js`: Apps Script URL 설정 예시 (실제 값은 `js/config.js`에 작성, 커밋 금지)
- `apps-script/Code.gs`: Google Apps Script 웹앱 소스 (Google Sheets 저장/조회 처리)
- `tests/`: `wizardState`, `validate`, `format`, `storage` 순수 로직 단위 테스트
- `manifest.json`: PWA 배포용 설정 파일 (전산팀이 배포 시 URL 수정)
- `CLAUDE.md`: AI 도구 공용 개발 규칙 파일 (챗 AI 사용 시 첨부)

---

## 📝 변경 이력

> ⚠️ **`git push` 전에 반드시 이 테이블을 업데이트하세요.**  
> AI도 push 전에 이 테이블이 실제 작업 내용으로 채워져 있는지 확인합니다.  
> 더미 이름(`홍길동`) 또는 `[예: ...]` 형식의 내용이 남아 있으면 push가 중단됩니다.

| 날짜 | 작성자 | 내용 |
| :--- | :--- | :--- |
| 2026-07-10 | 생산팀-최종하 | STRAND 작업일보 키오스크 최초 구현 (5단계 입력 마법사, Google Sheets 연동, 사무실 조회 화면, 순수 로직 TDD 테스트) |

---

© 2026 DSR, DSR Wire. All rights reserved. Made by 생산팀-최종하.

> ⚠️ **보안 주의:** 이 코드에 API Key나 개인정보를 직접 입력하지 마세요. 자세한 보안 규칙은 `SECURITY.md`를 참고하세요. 문제가 생기면 즉시 전산팀으로 연락 바랍니다.
