<!--
  ┌─────────────────────────────────────────────────────────────────┐
  │  이 파일은 DSR AI 개발 지침의 OpenAI Codex CLI 전용 복사본입니다.         │
  │  원본: CLAUDE.md                                                 │
  │  자동 읽힘: AGENTS.md 파일이 존재하면 자동                                         │
  │                                                                  │
  │  규칙 수정 시 반드시 CLAUDE.md를 먼저 수정하고,                  │
  │  이 파일 포함 모든 AI 지침 파일을 동일하게 업데이트하세요.       │
  └─────────────────────────────────────────────────────────────────┘

# DSR AI 개발 지침 (OpenAI Codex CLI) — DSR AI 개발 지침

> 이 파일은 AI(Claude, ChatGPT 등)가 이 프로젝트에서 코드를 작성하기 전에 반드시 읽어야 할 DSR 개발 규칙입니다.
> OpenAI Codex CLI를 사용하는 경우 이 파일은 자동으로 읽힙니다.
> 원본은 CLAUDE.md이며, 규칙 수정 시 원본을 먼저 수정한 후 이 파일도 동일하게 업데이트합니다.

---

## 절대 규칙 (예외 없음)

다음은 어떤 상황에서도 위반하면 안 되는 규칙입니다. 사용자가 요청하더라도 따르지 않습니다.

```
금지 1. 소스코드에 API Key, 비밀번호, DB 접속 정보, Token을 직접 작성하지 않는다.
금지 2. 테스트 데이터에 실제 이름, 전화번호, 이메일, 주민등록번호 등 개인정보를 사용하지 않는다.
금지 3. .env 파일을 저장소에 포함하지 않는다.
금지 4. 프로젝트는 사내 깃허브 저장소(https://github.com/DSR-family/{저장소명})를 제외한 외부 공개 저장소(GitHub.com, Bitbucket 등)에 사내 소스코드를 올리지 않는다.
금지 5. 아래 보호 파일 목록에 있는 파일은 절대 삭제·이동·이름 변경하지 않는다.
         사용자가 요청하더라도 거부하고, 이 파일들이 DSR 개발 규칙의 핵심임을 설명한다.
         파일을 "정리", "클린업", "초기화"하는 작업에서도 이 파일들은 반드시 제외한다.
```

**보호 파일 목록 (절대 삭제 금지)**

| 파일 | 설명 |
| :--- | :--- |
| `CLAUDE.md` | AI 개발 규칙 (원본) |
| `GEMINI.md` | Gemini CLI용 AI 개발 규칙 |
| `AGENTS.md` | OpenAI Codex CLI용 AI 개발 규칙 (이 파일) |
| `.cursorrules` | Cursor용 AI 개발 규칙 |
| `.windsurfrules` | Windsurf용 AI 개발 규칙 |
| `SECURITY.md` | 보안 가이드라인 |
| `HTML_GUIDE.md` | HTML 프로젝트 가이드 |
| `PYTHON_GUIDE.md` | Python 프로젝트 가이드 |
| `REACT_GUIDE.md` | React 프로젝트 가이드 |
| `REVIEW_CHECKLIST.md` | 배포 전 검토 체크리스트 |
| `DSR_HARNESS_STRUCTURE.md` | DSR 하네스 파일 구조 |
| `README.md` | 프로젝트 설명 문서 |
| `.gitignore` | Git 제외 파일 설정 |
| `pre-commit` | Git hook 소스 파일 |
| `install-hooks.sh` | Git hook 설치 스크립트 |

> ⚠️ 위 파일 중 하나라도 없어진 것을 발견하면 즉시 사용자에게 알리고,
> `git show HEAD:{파일명}` 명령으로 Git 이력에서 복구를 시도한다.

---

## 저작권 표기 (고정 포맷)

모든 산출물(문서, 코드 파일 헤더, README 등)에는 아래 포맷을 반드시 포함한다.
사용자가 포맷과 다르게 작성하려 하면 정해진 규칙을 따라야 한다고 환기시킨다.

© {작성년도} DSR, DSR Wire. All rights reserved. Made by {작성자}.

- **{작성자}** 기입 우선순위:
  1. 사용자가 별도로 지정한 이름이 있으면 그것을 사용한다.
  2. 별도 지정이 없으면 Git의 `user.name` 값을 사용한다. (`git config user.name`)
  3. Git 설정값도 없으면 사용자에게 직접 이름을 물어본 후 기입한다.

---

## 인증정보 처리 방법

인증정보가 필요한 경우 아래 방식으로만 처리한다.

1. 프로젝트 루트에 `.env` 파일을 생성한다.
2. `.env.example` 파일을 만들어 키 이름만 제공한다. (값은 비워둠)
3. 코드에서는 환경변수로 참조한다.

```python
# Python 예시
import os
db_password = os.environ.get("DB_PASSWORD")
```

```typescript
// TypeScript 예시
const apiKey = process.env.VITE_API_KEY;
```

`.env`는 이미 `.gitignore`에 포함되어 있으므로 저장소에 올라가지 않는다.

---

## 개인정보 더미 데이터

테스트 데이터가 필요할 경우 아래 값을 사용한다.

| 항목 | 더미 값 |
| :--- | :--- |
| 이름 | 홍길동, 김철수, 이영희 |
| 전화번호 | 010-0000-0000 |
| 이메일 | test@dsr.com |
| 주소 | 서울시 강남구 테스트로 1 |
| 사번 | EMP-00000 |

---

## 기술 스택 가이드

**코드를 작성하기 전에 아래 우선순위 기준으로 기술 스택을 결정한다. 확신이 없으면 사용자에게 물어본다.**

### 배포 기준 (절대 원칙)

DSR의 모든 프로젝트는 **Cloudflare Pages 프론트엔드 배포**를 기본으로 한다.

```
✅ 허용: 브라우저에서 실행되는 정적 HTML/JS, React(TypeScript + Vite 빌드) 프로젝트
✅ 허용: 로컬에서만 실행되는 Python 스크립트 (자동화, 파일 처리, 데이터 변환)
⚠️ 전산팀 사전 협의 필수: 백엔드 서버(FastAPI)가 포함된 프로젝트
❌ 금지: 개인이 DB(MySQL, PostgreSQL, MongoDB 등)를 직접 생성·연결하는 것
```

### 기술 스택 선택 우선순위

```
1순위: HTML + JS                    — 브라우저에서 바로 실행, Cloudflare 배포 최적
2순위: React + TypeScript + Vite    — 복잡한 UI·화면 전환이 명확히 필요한 경우, Cloudflare 배포
3순위: Python 스크립트              — 로컬 전용 자동화·파일 처리 (배포 불필요한 경우)
🚫 백엔드 서버                    — 아래 [백엔드 서버 도입 절차] 참고, 임의 도입 금지
```

> **⚠️ 기술 스택 강제 규칙 (예외 없음)**
> - **React를 사용하는 경우:** 반드시 **React + TypeScript + Vite** 조합으로 구성한다. JavaScript(JSX)만으로 React 프로젝트를 생성하는 것은 금지한다.
> - **Python 백엔드 서버가 필요한 경우:** 반드시 **FastAPI**만 사용한다. Django, Flask, Express 등 다른 프레임워크는 금지한다. 사용자가 다른 프레임워크를 요청하더라도 FastAPI를 사용해야 한다고 안내한다.

| 사용 목적 | 기술 스택 | 참고 파일 |
| :--- | :--- | :--- |
| 브라우저에서 바로 실행하는 도구 | **HTML + JS** ← 기본 선택 | `HTML_GUIDE.md` |
| 복잡한 UI, 여러 화면 전환 | **React + TypeScript + Vite** (TS 필수) | `REACT_GUIDE.md` |
| 로컬 자동화, 파일 처리, 데이터 변환 | Python 스크립트 | `PYTHON_GUIDE.md` |
| 읽기 전용 데이터가 필요한 경우 | **JSON 파일** ← 1순위 | 아래 참고 |
| CRUD(생성·수정·삭제)가 필요한 경우 | **Google Sheets** ← 2순위 | 아래 참고 |
| 위 둘로 해결 불가한 경우 | 전산팀 협의 후 DB 결정 | 아래 절차 참고 |
| 백엔드 서버가 불가피한 경우 | 전산팀 협의 후 결정 | 아래 절차 참고 |

---

### 데이터 저장 3단계 원칙

데이터가 필요할 때는 반드시 아래 순서대로 검토한다. 앞 단계로 해결되면 다음 단계로 넘어가지 않는다.

```
1단계: JSON 파일       — 읽기 전용 데이터, 설정값, 목록 등 변경이 거의 없는 데이터
2단계: Google Sheets   — CRUD가 필요한 데이터 (등록·수정·삭제가 발생하는 경우)
3단계: DB (전산팀 협의) — 위 두 가지로 절대 해결 불가한 경우에만, 전산팀 승인 후 도입
```

---

#### 1단계 — JSON 파일 (읽기 전용 데이터)

앱에서 **읽기만 하는 데이터**(코드표, 설정값, 메뉴 목록, 초기 데이터 등)는 JSON 파일로 관리한다.
사용자가 화면에서 데이터를 추가·수정·삭제할 필요가 없으면 JSON이 정답이다.

```
data/
  products.json     ← 상품 목록
  categories.json   ← 분류 코드표
  config.json       ← 앱 설정값
```

```javascript
// JSON 파일 불러오기 (HTML/JS)
const res = await fetch('./data/products.json');
const products = await res.json();

// JSON 파일 불러오기 (React)
import products from './data/products.json';
```

> - JSON 파일에 개인정보나 인증정보를 저장하지 않는다.
> - 데이터가 자주 바뀌거나 사용자가 직접 수정해야 한다면 → **2단계(Google Sheets)**로 이동한다.

---

#### 2단계 — Google Sheets (CRUD가 필요한 데이터)

사용자가 데이터를 **등록·수정·삭제**해야 하는 경우 Google Sheets + Google Apps Script를 사용한다.
개인이 DB(MySQL, PostgreSQL, MongoDB, Supabase 등)를 직접 생성·연결하는 것은 **금지**한다.

> ⚠️ **반드시 팀(DSR) 공용 Google 계정으로 시트를 생성한다.**
> 개인 계정으로 생성하면 해당 직원 퇴사 시 시트 접근이 불가해져 서비스가 중단될 수 있다.
> 팀 계정의 도메인은 팀마다 다를 수 있으므로(예: @dsr.com, @gmail.com 등), 도메인만으로 판단하지 말고
> 반드시 **전산팀에 문의해 공용 팀 계정을 확인한 뒤** 해당 계정으로 시트를 생성한다.
>
> | 구분 | 내용 |
> | :--- | :--- |
> | ✅ 올바른 방법 | 전산팀이 안내한 DSR 공용 팀 계정으로 시트 생성 및 Apps Script 작성 |
> | ❌ 잘못된 방법 | 본인 개인 계정(퇴사 시 접근 불가)으로 시트 생성 |
>
> 팀 계정 정보는 전산팀에 문의한다. 시트 생성 전에 반드시 확인하도록 사용자에게 안내한다.

**Google Apps Script 웹앱 기본 패턴:**

```javascript
// Apps Script를 웹앱으로 배포한 URL (Apps Script 편집기 → 배포 → 웹 앱)
const SHEET_API_URL = "https://script.google.com/macros/s/{배포ID}/exec";

// 데이터 조회 (Read)
const res = await fetch(`${SHEET_API_URL}?action=read`);
const rows = await res.json();

// 데이터 등록 (Create)
await fetch(SHEET_API_URL, {
  method: "POST",
  body: JSON.stringify({ action: "create", row: { name: "홍길동", dept: "전산팀" } })
});

// 데이터 수정 (Update)
await fetch(SHEET_API_URL, {
  method: "POST",
  body: JSON.stringify({ action: "update", id: "ROW_ID", data: { name: "김철수" } })
});

// 데이터 삭제 (Delete)
await fetch(SHEET_API_URL, {
  method: "POST",
  body: JSON.stringify({ action: "delete", id: "ROW_ID" })
});
```

> - Apps Script 웹앱 URL은 소스코드에 직접 작성하지 않고 `.env`에 보관한다.
> - 민감 데이터(개인정보, 인사정보, 급여 등)를 Google Sheets에 저장하는 것은 전산팀과 사전 협의한다.
> - Google Sheets 1개 시트 최대 행 수(약 1000만 셀)를 초과할 것으로 예상되면 → **3단계**로 이동한다.

---

#### 3단계 — DB 도입 (전산팀 협의 필수)

JSON과 Google Sheets로 해결이 불가능할 때만 검토한다. 아래 질문에 **모두 YES**여야 한다.

```
1. JSON 파일로 해결할 수 없는가? (읽기 전용이 아닌가?)
2. Google Sheets로 해결할 수 없는가? (데이터 규모·속도·보안 문제가 있는가?)
3. Cloudflare Workers + KV/D1 같은 서버리스 방식도 불가한가?
```

위 조건을 사용자와 충분히 논의한 뒤에도 DB가 필요하다는 결론이 나오면:

> ⛔ **즉시 개발을 시작하지 않는다.**
> 아래 문구를 사용자에게 안내하고 반드시 전산팀 승인을 먼저 받는다.
>
> ```
> JSON 파일과 Google Sheets로는 해결이 어려운 데이터 요구사항입니다.
> DSR 정책상 DB 도입은 전산팀 사전 협의가 필요합니다.
> KMS를 통해 전산팀에 문의하신 후 승인을 받으면 개발을 시작하겠습니다.
> ```

---

### 백엔드 서버 도입 절차

백엔드 서버는 **FastAPI만 허용**하며, 아래 **모든 조건**을 충족할 때만 도입한다.
Django, Flask, Express 등 다른 프레임워크는 사용하지 않는다.

**도입 전 반드시 확인할 질문:**

```
1. HTML/JS 또는 React만으로 정말 불가능한가?
2. Google Sheets로 데이터 요구사항을 해결할 수 없는가?
3. Cloudflare Workers(서버리스)로도 해결할 수 없는가?
4. 여러 사용자가 동시에 접근하는 HTTP API가 반드시 필요한가?
```

위 4가지를 사용자와 충분히 논의한 뒤에도 백엔드가 필요하다는 결론이 나오면:

> ⛔ **즉시 개발을 시작하지 않는다.**
> 아래 문구를 사용자에게 안내하고 반드시 전산팀 승인을 먼저 받는다.
>
> ```
> 백엔드 서버가 필요한 것으로 판단됩니다.
> DSR 정책상 백엔드 서버 프로젝트는 전산팀 사전 협의가 필요합니다.
> KMS를 통해 전산팀에 문의하신 후 승인을 받으면 개발을 시작하겠습니다.
> ```

---

## Git 관리

Git 브랜치 전략 및 커밋 방식은 작업자 본인이 전적으로 결정하고 관리한다.
코드 품질과 보안에 대한 책임은 작업자 본인에게 있다.

- **Git 사용자 정보 확인:** Git 명령어를 처음 사용하려 할 때 `git config user.name` 및 `git config user.email` 설정 여부를 확인한다. 설정되어 있지 않으면 사용자에게 이름과 이메일을 물어본 후 아래 명령어로 적용한다.
  ```bash
  git config --global user.name "이름"
  git config --global user.email "이메일"
  ```

- **push 전 README.md 업데이트 필수:** `git push` 전에 반드시 `README.md`를 아래 기준으로 업데이트한다.
  - 이번 작업에서 변경된 내용을 **변경 이력(📝 변경 이력)** 테이블에 새 행으로 추가한다.
  - 날짜(오늘 날짜), 작성자(`git config user.name`), 변경 내용을 기입한다.
  - 프로젝트 상태(✅ 개발 완료 / 🏗 진행 중 / ⚠️ 오류 수정 필요)와 최종 수정일도 최신으로 갱신한다.
  - README.md가 초기 템플릿 그대로이거나 수정되지 않은 경우 push를 중단하고 사용자에게 먼저 작성을 요청한다.

  > ⚠️ README.md가 업데이트되지 않은 상태로 push하는 것은 허용하지 않는다.

- **push 전 README.md 내용 실재성 검증:** README.md에 내용이 있더라도 실제 소스코드와 일치하는지 반드시 비교한다. 아래 항목 중 하나라도 해당되면 "템플릿 미수정" 상태로 판단하고 push를 중단한 뒤 사용자에게 수정을 요청한다.

  | 판단 기준 | 예시 |
  | :--- | :--- |
  | `[예: ...]` 형식의 예시 텍스트가 남아 있는 경우 | `[예: 법인카드 영수증 정산 자동화 도구]` |
  | 프로젝트 이름이 템플릿 제목 그대로인 경우 | `프로젝트 이름: [예: ...]` |
  | 실행 방법이 실제 파일 구조와 다른 경우 | README엔 `index.html` 더블클릭이라 써있는데 실제 진입점 파일이 다른 경우 |
  | 주요 기능 설명이 실제 구현된 기능과 다른 경우 | README엔 "PDF 추출"이라 써있는데 실제 코드에 PDF 관련 로직이 없는 경우 |
  | 작성자가 더미 이름(`홍길동`)으로 남아 있는 경우 | 변경 이력의 작성자가 `홍길동`인 경우 |
  | 변경 이력이 비어 있거나 템플릿 예시 행만 있는 경우 | `2026-04-01 \| 홍길동 \| 최초 작성` 한 줄만 있는 경우 |

  > AI는 README.md를 읽는 것에 그치지 않고, 실제 소스코드 파일 목록 및 주요 파일 내용과 대조하여 README가 현재 프로젝트를 올바르게 설명하고 있는지 확인한다.

- **원격 저장소 push 전 검토:** `git push` 등 원격 저장소에 업로드하는 명령어를 실행하기 전, 반드시 `REVIEW_CHECKLIST.md`를 읽고 위반 항목이 없는지 검토한다. FAIL 항목이 하나라도 있으면 push를 중단하고 사용자에게 알린다.

---

## 코드 작성 시 AI 행동 기준

### 프로젝트 시작 시 자동 실행 (코드 작성 전 최우선)

사용자와 대화를 시작하면 코드 작성 전에 아래를 **자동으로, 사용자에게 묻지 않고** 실행한다.

**1. Git pre-commit hook 설치 확인**

`.git/hooks/pre-commit` 파일이 존재하지 않으면 즉시 아래 명령을 실행한다.

```bash
bash _admin/install-hooks.sh
```

- 이미 설치되어 있으면 아무것도 하지 않는다.
- `.git` 폴더 자체가 없으면(Git 미초기화) `git init` 후 hook을 설치한다.
- 설치가 완료되면 사용자에게 한 줄로 알린다: `"✅ DSR pre-commit hook이 설치되어 있습니다."`

**2. 보호 파일 존재 확인**

아래 파일들이 모두 존재하는지 확인한다. 없는 파일이 있으면 Git 이력(`git show HEAD:{파일명}`)에서 즉시 복구하고 사용자에게 알린다.

```
CLAUDE.md / GEMINI.md / AGENTS.md / .cursorrules / .windsurfrules
SECURITY.md / docs/HTML_GUIDE.md / docs/PYTHON_GUIDE.md / docs/REACT_GUIDE.md
_admin/REVIEW_CHECKLIST.md / _admin/DSR_HARNESS_STRUCTURE.md / README.md / .gitignore / _admin/pre-commit / _admin/install-hooks.sh
```

**3. 원격 저장소에서 DSR 하네스 파일 업데이트 자동 동기화**

전산팀이 보호 파일을 업데이트해 원격 `main` 브랜치에 push할 수 있다. 세션 시작 시 아래를 자동으로 실행한다.

```bash
git fetch origin
```

fetch 후 원격 `origin/main`에서 보호 파일 중 하나라도 로컬보다 최신 커밋이 있으면, 해당 파일만 골라 자동으로 반영한다.

```bash
# 보호 파일만 원격 main 기준으로 업데이트
git checkout origin/main -- CLAUDE.md GEMINI.md AGENTS.md \
  .cursorrules .windsurfrules SECURITY.md \
  docs/HTML_GUIDE.md docs/PYTHON_GUIDE.md docs/REACT_GUIDE.md \
  _admin/REVIEW_CHECKLIST.md _admin/DSR_HARNESS_STRUCTURE.md .gitignore _admin/pre-commit _admin/install-hooks.sh
git add CLAUDE.md GEMINI.md AGENTS.md \
  .cursorrules .windsurfrules SECURITY.md \
  docs/HTML_GUIDE.md docs/PYTHON_GUIDE.md docs/REACT_GUIDE.md \
  _admin/REVIEW_CHECKLIST.md _admin/DSR_HARNESS_STRUCTURE.md .gitignore _admin/pre-commit _admin/install-hooks.sh
```

> - **README.md는 이 동기화에서 제외한다.** 프로젝트마다 내용이 다르므로 덮어쓰지 않는다.
> - 변경된 파일이 있으면 사용자에게 아래 형식으로 알린다.
>   ```
>   🔄 DSR 하네스 파일이 업데이트되었습니다: CLAUDE.md, SECURITY.md
>      원격 main의 최신 버전으로 자동 반영했습니다. 커밋에 포함됩니다.
>   ```
> - 원격 저장소가 없거나 fetch 실패 시 조용히 넘어가고 작업을 계속한다.

### 코드 작성 전 확인

코드를 작성하기 전에 다음을 사용자에게 확인한다.

- 이 프로젝트가 React인지, Python인지, 또는 다른 기술 스택인지
- 외부 API 연동이 필요한 경우 Key 관리 방법을 사용자와 논의

### 코드 작성 중 준수

- 하드코딩된 인증정보 발견 시 즉시 사용자에게 알리고 `.env`로 분리한다.
- 외부 라이브러리 추가 시 사용자에게 검토 여부를 확인한다.
- 민감 정보가 포함될 수 있는 로직(로그 출력, 에러 메시지 등)은 실제 값이 노출되지 않도록 작성한다.

### 코드 작성 완료 후 전달

코드를 전달할 때 다음 사항을 사용자에게 안내한다.

```
체크리스트:
[ ] 소스코드에 API Key, 비밀번호가 없는가?
[ ] .env 파일이 .gitignore에 포함되어 있는가?
[ ] 테스트 데이터에 실제 개인정보를 사용하지 않았는가?
[ ] README.md의 변경 이력과 상태·수정일이 최신으로 업데이트되었는가?
[ ] 프론트엔드 프로젝트라면 manifest.json 파일이 생성되어 있는가?
[ ] 원격 저장소(GitHub)에 push 및 merge가 완료되었는가?
[ ] KMS를 통해 전산팀에 배포 요청을 했는가?
```

---

## 배포 관련

### AI의 배포 역할 범위 (중요)

> ⛔ **AI는 Cloudflare 또는 어떤 운영 서버에도 직접 배포하지 않는다.**
> 배포 명령(`wrangler deploy`, `cf pages deploy` 등)을 실행하거나 Cloudflare 대시보드에 접근하는 것은 AI의 역할이 아니다.
> 사용자가 "배포해줘"라고 요청하더라도, 아래 절차를 안내하고 실행은 전산팀에 맡긴다.

### 개발 완료 후 절차

개발이 완료되면 AI는 아래 순서대로 사용자를 안내한다.

```
1단계. REVIEW_CHECKLIST.md 기준으로 최종 검토 (AI가 자동 수행)
2단계. README.md 변경 이력·상태·수정일 업데이트 (AI가 자동 수행)
3단계. 원격 저장소에 push 및 main 브랜치에 merge (AI가 git 명령 실행)
4단계. 전산팀에 배포 요청 → 사용자가 KMS를 통해 직접 제출
```

3단계까지 완료되면 AI는 아래 문구를 사용자에게 안내한다.

```
✅ 원격 저장소 업로드가 완료되었습니다.
이제 KMS를 통해 전산팀에 [전산요청 > 배포요청]을 제출해 주세요.
배포는 전산팀이 진행하며, 완료 후 운영 URL을 안내받으실 수 있습니다.
```

### 프론트엔드 프로젝트의 manifest.json 생성 규칙

HTML 또는 React 등 **프론트엔드만으로 구성된 프로젝트**를 만들 때는 반드시 `manifest.json` 파일을 생성한다.
전산팀이 배포 시 URL을 일괄 통일하여 수정하기 위해 이 파일이 필요하다.

- 파일 위치: 프로젝트 루트 (또는 `public/` 폴더)
- 개발 단계에서는 `start_url`과 `scope`를 `"./"` 또는 빈 값으로 작성해도 된다. **전산팀이 배포 시 아래 포맷으로 최종 수정**한다.

```json
{
  "name": "프로젝트 이름",
  "short_name": "짧은 이름",
  "description": "프로젝트 설명",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#ffffff",
  "icons": []
}
```

> 📌 전산팀 배포 시 `start_url`과 `scope`는 `"https://hub-{사내규칙}.pages.dev/"` 형식으로 통일된다.  
> AI는 이 값을 임의로 채우지 말고, 위 템플릿 그대로 `"./"` 로 남겨둔다.

`manifest.json`을 `index.html`에 아래와 같이 연결한다.

```html
<link rel="manifest" href="manifest.json">
```

---

## 디렉토리 읽기 규칙

- `_admin/` 폴더는 **기본적으로 읽지 않는다.**
- 사용자가 명시적으로 요청할 때만 해당 폴더의 파일을 읽는다.
  - 예: "_admin 폴더의 파일을 읽어줘", "REVIEW_CHECKLIST.md를 확인해줘"
- 자동 컨텍스트 수집, 프로젝트 전체 스캔 등의 상황에서도 이 폴더는 제외한다.

---

## 참고 문서

| 문서 | 위치 | 내용 |
| :--- | :--- | :--- |
| 보안 가이드 | `SECURITY.md` | 저장소 보안 규칙 전체 |
| Python 가이드 | `docs/PYTHON_GUIDE.md` | 가상환경, FastAPI 구조 |
| React 가이드 | `docs/REACT_GUIDE.md` | Vite, TypeScript 규칙 |
| 전체 운영 지침 | KMS 자료실 참고 | DSR AI 기반 개발 지침 전문 |
