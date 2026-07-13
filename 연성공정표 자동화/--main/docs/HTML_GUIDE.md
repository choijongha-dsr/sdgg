# 🌐 DSR HTML 개발 가이드 (Vibe Coding용)

---

## 0. 먼저 읽어야 할 것: 이 가이드를 써야 하는 경우

**AI는 아래 기준으로 판단한다. HTML/JS는 항상 첫 번째 선택이다.**

| 조건 | 선택 |
| :--- | :--- |
| 설치 없이 브라우저에서 바로 열어서 쓰는 도구 | **이 가이드 (HTML/JS)** ← 기본 선택 |
| 여러 화면, 복잡한 상태 관리가 필요한 경우 | `REACT_GUIDE.md` |
| 데이터 처리, 자동화 스크립트가 필요한 경우 | `PYTHON_GUIDE.md` |

> **설치가 필요 없는 단순 업무 도구라면 HTML/JS가 기본이다.**  
> Node.js, npm, 빌드 도구 없이 파일을 더블클릭하면 바로 실행된다.  
> HTML/JS로 해결이 안 될 때만 React를 검토하고, 백엔드 서버(FastAPI)는 최후의 수단이다.

---

## 1. 폴더 구조

```
my-project/
├── index.html      ← 메인 화면 (실행 파일)
├── manifest.json   ← 배포용 설정 파일 (전산팀이 URL 수정)
├── style.css       ← 스타일 (선택)
└── script.js       ← 기능 로직 (선택)
```

- 규모가 작으면 `index.html` 한 파일에 모두 작성해도 된다.
- 규모가 커지면 CSS와 JS를 파일로 분리한다.
- `manifest.json`은 전산팀 배포를 위해 항상 생성한다. (아래 섹션 참고)

---

## 2. index.html 기본 템플릿

한글 깨짐 방지를 위해 `charset`과 `viewport`를 반드시 포함한다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="manifest" href="manifest.json">
  <title>프로젝트 이름</title>
</head>
<body>
  <!-- 내용 -->
</body>
</html>
```

---

## 3. 실행 방법

```
index.html 파일을 더블클릭 → Chrome 브라우저로 열기
```

별도 설치나 서버 실행이 필요하지 않다.

### ⚠️ 로컬 파일 불러오기(fetch)와 file:// 프로토콜 제한

`fetch('./data/products.json')` 처럼 로컬 JSON 파일을 불러오는 코드는  
더블클릭 실행(`file://` 프로토콜) 시 브라우저 CORS 정책으로 인해 **차단된다.**

| 실행 환경 | fetch() 동작 |
| :--- | :--- |
| 더블클릭 (`file://`) | ❌ CORS 오류 |
| 로컬 서버 (`http://localhost`) | ✅ 정상 동작 |
| Cloudflare Pages 배포 후 (`https://`) | ✅ 정상 동작 |

**개발 중 로컬 JSON 파일을 사용해야 한다면**, 아래 방법으로 임시 로컬 서버를 띄운다.

```bash
# Python이 설치되어 있는 경우 (개발용 임시 서버)
python -m http.server 8080
# 이후 브라우저에서 http://localhost:8080 접속
```

> 이 로컬 서버는 **개발 중에만 사용**하는 임시 수단이다.  
> Cloudflare Pages에 배포하면 `https://` 환경이므로 별도 서버 없이 정상 동작한다.  
> 로컬 JSON 파일 대신 `<script>` 태그 내 JS 객체로 데이터를 정의하면 `file://`에서도 동작한다.

---

## 4. 외부 라이브러리 사용 (CDN)

서버 없이 CDN으로 라이브러리를 바로 불러올 수 있다.
npm 설치 없이 `<script>` 태그 한 줄로 사용한다.

| 용도 | 라이브러리 | CDN 태그 예시 |
| :--- | :--- | :--- |
| 엑셀 읽기/쓰기 | SheetJS | `<script src="https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js"></script>` |
| 차트/그래프 | Chart.js | `<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>` |
| CSV 파싱 | PapaParse | `<script src="https://cdn.jsdelivr.net/npm/papaparse@5/papaparse.min.js"></script>` |
| PDF 읽기 | PDF.js | 아래 사용법 참고 |
| UI 스타일 | Tailwind CSS | `<script src="https://cdn.tailwindcss.com"></script>` |

> ⚠️ SheetJS는 `xlsx-latest` 같은 부동 태그를 사용하지 않는다. 라이브러리 업데이트 시 동작이 바뀔 수 있으므로 위처럼 버전을 고정한다.

### PDF.js 사용법

PDF.js는 Worker 경로 설정이 필요하다. 아래 패턴을 그대로 사용한다.

```html
<script type="module">
  import * as pdfjsLib from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.min.mjs';

  // Worker 경로를 반드시 설정해야 한다
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs';

  const pdf = await pdfjsLib.getDocument('./sample.pdf').promise;
  const page = await pdf.getPage(1);
  const textContent = await page.getTextContent();
  console.log(textContent.items.map(item => item.str).join(' '));
</script>
```

---

## 5. 데이터 저장 방법

HTML/JS만으로는 서버가 없으므로 아래 방법을 상황에 맞게 사용한다.

| 방법 | 설명 | 적합한 경우 |
| :--- | :--- | :--- |
| 파일 다운로드 | 결과를 엑셀/CSV 파일로 저장 | 정산, 리포트 출력 |
| 파일 업로드 | 사용자가 파일을 직접 불러옴 | 엑셀 가공, 데이터 변환 |
| localStorage | 브라우저에 데이터 저장 | 설정값, 간단한 메모 |

> ⚠️ localStorage는 같은 PC의 같은 브라우저에서만 유지된다.  
> 여러 사람이 공유해야 하는 데이터는 저장할 수 없다.  
> 그 경우 백엔드 서버가 필요하므로 전산팀에 문의한다.

---

## 6. 보안 주의사항

### API Key / 인증정보 처리

HTML/JS는 소스코드를 누구나 볼 수 있다. **API Key, 비밀번호, DB 접속 정보를 JS 코드에 직접 작성하지 않는다.**

브라우저 환경에서는 `.env` 파일을 사용할 수 없으므로, 외부 API와 연동이 필요한 경우 아래 방식을 사용한다.

- **Google Sheets + Apps Script 방식 (권장):** `CLAUDE.md`의 데이터 저장 2단계 참고.  
  Apps Script 웹앱 URL도 소스코드에 직접 노출되지 않도록 팀 내 별도 보안 채널로 공유한다.
- **외부 API 직접 호출이 불가피한 경우:** 전산팀에 문의하여 Cloudflare Workers를 프록시로 활용하는 방안을 검토한다.

### 그 외 보안 사항

- 외부 사용자가 접근 가능한 환경이라면 입력값 검증 로직을 반드시 포함한다.
- 개인정보가 포함된 파일을 처리할 경우 업로드된 데이터가 서버로 전송되지 않도록 한다.  
  (CDN 라이브러리를 사용하는 경우 데이터가 브라우저 내에서만 처리된다.)

---

## 7. manifest.json 생성 (배포 필수)

HTML 프로젝트는 반드시 `manifest.json` 파일을 생성한다.  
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

`index.html`의 `<head>`에 아래 태그를 추가하여 연결한다.

```html
<link rel="manifest" href="manifest.json">
```

> ⚠️ `start_url`과 `scope`에 실제 운영 URL을 직접 입력하지 않는다. 전산팀이 배포 시 `hub-{사내규칙}.pages.dev` 형식으로 통일 수정한다.
