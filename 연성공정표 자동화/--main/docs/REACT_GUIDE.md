# ⚛️ DSR Frontend 개발 가이드 (React + Vite)

> AI 코딩 도구(Claude, ChatGPT 등)가 프론트엔드 코드를 작성할 때 이 가이드를 기준으로 한다.

---

## 0. 먼저 읽어야 할 것: 이 가이드를 써야 하는 경우

> ⚠️ **React는 두 번째 선택이다.** HTML/JS로 해결 가능한지 먼저 검토한다.

| 조건 | 선택 |
| :--- | :--- |
| 설치 없이 바로 실행, 단순 UI | `HTML_GUIDE.md` ← 먼저 검토 |
| 여러 화면 전환, 복잡한 상태 관리가 명확히 필요한 경우 | **이 가이드 (React + Vite)** |
| 파일 처리, 자동화 스크립트가 필요한 경우 | `PYTHON_GUIDE.md` |

> HTML/JS로 감당하기 어려운 복잡도가 있을 때만 React를 선택한다.  
> React 프로젝트도 백엔드(FastAPI) 없이 프론트엔드만으로 구성하는 것을 우선으로 한다.

---

## 1. 기술 스택

| 항목 | 내용 |
| :--- | :--- |
| Build Tool | Vite |
| Language | TypeScript (Strict Mode) |
| UI Library | Tailwind CSS v4 |

---

## 2. 프로젝트 초기화 (신규 프로젝트)

> 기존 저장소를 클론하는 경우 이 단계는 건너뛰고 **3. 저장소 클론 후 설치**로 이동한다.

```bash
# React + TypeScript 템플릿으로 Vite 프로젝트 생성
npm create vite@latest my-project -- --template react-ts

cd my-project
npm install
```

### Tailwind CSS v4 설치 (Vite 플러그인 방식)

Tailwind CSS v4는 v3와 설정 방식이 다르다. 아래 순서를 따른다.

```bash
npm install tailwindcss @tailwindcss/vite
```

`vite.config.ts`에 플러그인을 추가한다.

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})
```

`src/index.css` 최상단에 아래 한 줄을 추가한다.

```css
@import "tailwindcss";
```

---

## 3. 저장소 클론 후 설치

기존 프로젝트를 클론한 경우 반드시 의존성을 설치한 후 실행한다.

```bash
npm install
```

---

## 4. TypeScript 준수 사항

- **`any` 타입 사용 금지:** 모든 데이터는 `interface` 또는 `type`으로 정의한다.
- AI는 컴포넌트 작성 시 Props에 대한 타입을 반드시 먼저 정의하고 시작한다.

```typescript
// ❌ 금지
const MyComponent = (props: any) => { ... }

// ✅ 올바른 방식
interface MyComponentProps {
  title: string;
  count: number;
}
const MyComponent = ({ title, count }: MyComponentProps) => { ... }
```

---

## 5. 폴더 구조

```
my-project/
├── public/
│   └── manifest.json       ← 배포용 설정 파일 (전산팀이 URL 수정)
└── src/
    ├── main.tsx            ← 앱 진입점
    ├── App.tsx             ← 루트 컴포넌트
    ├── index.css           ← 전역 스타일 (Tailwind import 포함)
    ├── components/         ← 재사용 가능한 UI 컴포넌트
    ├── pages/              ← 화면 단위 컴포넌트 (라우트별 페이지)
    ├── hooks/              ← 커스텀 훅 (로직 분리)
    └── types/              ← 공통 타입 정의 파일
```

---

## 6. 환경변수 (.env)

Vite 프로젝트에서 환경변수는 **`VITE_` 접두사**가 붙어야 클라이언트 코드에서 접근할 수 있다.

### .env 파일 예시

```
VITE_SHEET_API_URL=https://script.google.com/macros/s/{배포ID}/exec
VITE_API_KEY=실제키값
```

### 코드에서 사용

```typescript
const sheetApiUrl = import.meta.env.VITE_SHEET_API_URL;
const apiKey = import.meta.env.VITE_API_KEY;
```

### .env.example 파일 (저장소에 반드시 포함)

키 이름만 남기고 값은 비워둔 파일을 저장소에 커밋한다.

```
VITE_SHEET_API_URL=
VITE_API_KEY=
```

> ⚠️ `.env`는 절대 저장소에 커밋하지 않는다. `.env.example`만 커밋한다.  
> `.env`는 이미 `.gitignore`에 포함되어 있다.

### 전산요청 시 .env 전달

`.env` 파일은 저장소에 포함되지 않으므로, 배포 요청 시 전산팀에 별도로 전달해야 한다.  
KMS를 통해 전산요청을 제출할 때 `.env` 파일의 내용을 **보안 채널(KMS 첨부 또는 담당자 직접 전달)**로 함께 공유한다.

> ⚠️ `.env` 파일을 이메일 본문, 메신저 채팅, GitHub 이슈 등 평문으로 전송하지 않는다.

### Google Sheets 연동 시 참고

CLAUDE.md의 데이터 저장 2단계(Google Sheets + Apps Script)를 React에서 사용할 때  
Apps Script 웹앱 URL을 `VITE_SHEET_API_URL` 환경변수로 관리한다.

```typescript
const SHEET_API_URL = import.meta.env.VITE_SHEET_API_URL;

const res = await fetch(`${SHEET_API_URL}?action=read`);
const rows = await res.json();
```

---

## 7. 실행 및 빌드

```bash
# 개발 서버 실행
npm run dev

# 프로덕션 빌드 (결과물은 dist/ 폴더에 생성)
npm run build
```

---

## 8. manifest.json 생성 (배포 필수)

React 프로젝트는 반드시 `public/manifest.json` 파일을 생성한다.  
전산팀이 배포 시 `start_url`과 `scope`를 사내 URL 규칙에 맞게 수정한다.

**개발 단계 템플릿 (값을 임의로 채우지 말 것):**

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

`index.html`의 `<head>`에 아래 태그를 추가하여 연결한다. (Vite는 `public/` 폴더를 루트로 서빙한다.)

```html
<link rel="manifest" href="/manifest.json">
```

> ⚠️ `start_url`과 `scope`에 실제 운영 URL을 직접 입력하지 않는다. 전산팀이 배포 시 `hub-{사내규칙}.pages.dev` 형식으로 통일 수정한다.
