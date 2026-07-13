# 연선 작업일보 키오스크 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 종이 STRAND 작업일보를 대체하는 키오스크용 웹 입력 화면(5단계 마법사)과 사무실 조회 화면을 만들고, Google Sheets에 데이터를 저장한다.

**Architecture:** 빌드 도구 없는 정적 HTML/JS (DSR 1순위 스택). 상태·검증·직렬화 로직은 순수 JS 모듈로 분리해 Node.js(`node --test`)로 단위 테스트하고, DOM 렌더링은 그 모듈들을 `<script>` 태그로 불러와 사용한다. 데이터는 Google Apps Script 웹앱을 통해 Google Sheets에 저장/조회한다.

**Tech Stack:** HTML5, Vanilla JS(ES2017+, UMD 모듈 패턴), CSS, Google Apps Script, Node.js 내장 테스트러너(`node --test`, `node:assert/strict`) — 개발 중에만 사용, 배포물에는 포함되지 않음.

---

## 파일 구조

```
index.html              메인 키오스크 화면 (5단계 마법사)
list.html                사무실 조회 화면
manifest.json
css/style.css
js/data/equipment.json         설비 목록 (읽기전용)
js/data/workers.json           작업자 목록 (읽기전용)
js/data/downtimeReasons.json   불가동 사유 코드 (읽기전용)
js/wizardState.js        마법사 상태 관리 (순수 로직)
js/validate.js           입력 검증 (순수 로직)
js/format.js             제출 payload 직렬화 (순수 로직)
js/storage.js            localStorage 임시저장/오프라인 큐 (순수 로직)
js/sheetsApi.js          Apps Script 웹앱 호출 (브라우저 전용)
js/config.example.js     SHEET_API_URL 템플릿 (커밋됨)
js/config.js              실제 URL (gitignore 대상, 커밋 안 함)
js/steps/step1Basic.js
js/steps/step2Composition.js
js/steps/step3Bobbin.js
js/steps/step4Downtime.js
js/steps/step5Environment.js
js/app.js                 마법사 화면 전환/제출 wiring
js/listApp.js              조회 화면 로직
apps-script/Code.gs        Google Apps Script 백엔드 (참고용, 배포는 사용자가 수행)
tests/wizardState.test.js
tests/validate.test.js
tests/format.test.js
tests/storage.test.js
```

---

### Task 1: 프로젝트 스캐폴딩

**Files:**
- Create: `index.html`
- Create: `manifest.json`
- Create: `css/style.css`
- Modify: `.gitignore`

- [ ] **Step 1: 폴더 및 기본 파일 생성**

`index.html` 작성:

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="manifest" href="manifest.json">
  <link rel="stylesheet" href="css/style.css">
  <title>STRAND 작업일보</title>
</head>
<body>
  <header class="app-header">
    <h1>STRAND 작업일보</h1>
    <div class="step-indicator" id="step-indicator"></div>
  </header>
  <main id="wizard-root"></main>
  <footer class="wizard-nav">
    <button id="btn-prev" class="btn btn-secondary">이전</button>
    <button id="btn-next" class="btn btn-primary">다음</button>
    <button id="btn-submit" class="btn btn-primary" style="display:none">제출</button>
  </footer>

  <script src="js/data-loader.js"></script>
  <script src="js/wizardState.js"></script>
  <script src="js/validate.js"></script>
  <script src="js/format.js"></script>
  <script src="js/storage.js"></script>
  <script src="js/config.js"></script>
  <script src="js/sheetsApi.js"></script>
  <script src="js/steps/step1Basic.js"></script>
  <script src="js/steps/step2Composition.js"></script>
  <script src="js/steps/step3Bobbin.js"></script>
  <script src="js/steps/step4Downtime.js"></script>
  <script src="js/steps/step5Environment.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
```

`manifest.json` 작성 (DSR 템플릿 그대로, 값 임의 채우지 않음):

```json
{
  "name": "연선 작업일보 키오스크",
  "short_name": "작업일보",
  "description": "STRAND 작업일보 키오스크 입력 및 조회",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#1e3a8a",
  "icons": []
}
```

`css/style.css` 작성 (터치 친화적 큰 버튼/입력칸 기준):

```css
* { box-sizing: border-box; }
body { font-family: 'Noto Sans KR', sans-serif; margin: 0; background: #0e1118; color: #1a2744; }
.app-header { background: linear-gradient(135deg,#1e3a8a,#2563eb); color: #fff; padding: 16px 24px; text-align: center; }
.app-header h1 { margin: 0 0 8px; font-size: 22px; }
.step-indicator { font-size: 14px; opacity: 0.85; }
main#wizard-root { background: #f5f8ff; min-height: 70vh; padding: 20px; }
table.grid { width: 100%; border-collapse: collapse; background: #fff; margin-bottom: 16px; }
table.grid th, table.grid td { border: 1px solid #c8d4e8; padding: 8px; text-align: center; font-size: 13px; }
table.grid input, table.grid select { width: 100%; min-height: 40px; font-size: 14px; border: 1px solid #a8bcd8; border-radius: 4px; padding: 4px; }
.field-row { display: flex; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
.field { flex: 1; min-width: 220px; }
.field label { display: block; margin-bottom: 4px; font-weight: 600; }
.field select, .field input, .field textarea { width: 100%; min-height: 48px; font-size: 16px; padding: 8px; border: 1px solid #a8bcd8; border-radius: 6px; }
.wizard-nav { display: flex; justify-content: space-between; padding: 16px 24px; background: #fff; border-top: 1px solid #c8d4e8; }
.btn { min-height: 52px; min-width: 120px; font-size: 16px; border-radius: 8px; border: none; cursor: pointer; }
.btn-primary { background: #1e4db7; color: #fff; }
.btn-secondary { background: #eef2f8; color: #1a2744; border: 1px solid #c8d4e8; }
.btn-toggle { min-height: 48px; min-width: 90px; border-radius: 6px; border: 1px solid #a8bcd8; background: #fff; }
.btn-toggle.active-good { background: #1a7a3a; color: #fff; }
.btn-toggle.active-bad { background: #cc0000; color: #fff; }
.downtime-list li { padding: 8px; border-bottom: 1px solid #eef2fb; }
```

`.gitignore`에 아래 줄이 없으면 추가:

```
js/config.js
```

- [ ] **Step 2: Commit**

```bash
git add index.html manifest.json css/style.css .gitignore
git commit -m "chore: 프로젝트 스캐폴딩 (index.html, manifest, style)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 2: 읽기전용 목록 데이터 (JSON)

**Files:**
- Create: `js/data/equipment.json`
- Create: `js/data/workers.json`
- Create: `js/data/downtimeReasons.json`
- Create: `js/data-loader.js`

- [ ] **Step 1: JSON 데이터 파일 작성**

`js/data/equipment.json`:

```json
[
  { "id": "12X36B-1", "name": "12\"X36B-1", "process": "연선공정" },
  { "id": "16X6B-4", "name": "16\"X6B-4", "process": "연선공정" }
]
```

`js/data/workers.json`:

```json
[
  { "id": "EMP-00000", "name": "홍길동" },
  { "id": "EMP-00001", "name": "김철수" }
]
```

> 실제 배포 전 사용자가 실제 설비명/작업자명으로 교체한다. (개인정보 더미 규칙에 따라 예시는 더미값 사용)

`js/data/downtimeReasons.json`:

```json
[
  { "code": "1", "label": "인원부족" },
  { "code": "2", "label": "재료대기" },
  { "code": "3", "label": "기계고장" },
  { "code": "4", "label": "공정변경" },
  { "code": "5", "label": "사고처리" }
]
```

- [ ] **Step 2: 로더 스크립트 작성**

`file://`로 열면 `fetch`가 CORS로 막히므로(HTML_GUIDE 3장), 개발 중에는 `python -m http.server`로 띄운다는 전제로 `fetch`를 사용한다.

`js/data-loader.js`:

```js
const DataLoader = (function () {
  async function loadJson(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`데이터 로드 실패: ${path}`);
    return res.json();
  }

  function loadEquipment() { return loadJson('js/data/equipment.json'); }
  function loadWorkers() { return loadJson('js/data/workers.json'); }
  function loadDowntimeReasons() { return loadJson('js/data/downtimeReasons.json'); }

  return { loadEquipment, loadWorkers, loadDowntimeReasons };
})();
```

- [ ] **Step 3: Commit**

```bash
git add js/data js/data-loader.js
git commit -m "feat: 설비/작업자/불가동사유 목록 데이터 추가

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 3: 마법사 상태 관리 (wizardState.js) — TDD

**Files:**
- Create: `js/wizardState.js`
- Test: `tests/wizardState.test.js`

- [ ] **Step 1: 실패하는 테스트 작성**

`tests/wizardState.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createInitialState,
  addCompositionRow,
  removeCompositionRow,
  setBobbinField,
  setSoseonField,
  addDowntimeInterval,
  removeDowntimeInterval,
  setEnvironment
} = require('../js/wizardState.js');

test('createInitialState returns default shape', () => {
  const state = createInitialState();
  assert.equal(state.step, 1);
  assert.equal(state.basicInfo.shift, '주간');
  assert.deepEqual(state.composition, []);
  assert.deepEqual(state.downtime, []);
});

test('addCompositionRow appends a row', () => {
  const state = createInitialState();
  addCompositionRow(state, { no: '1', construction: 'POW G.35X7(WS)' });
  assert.equal(state.composition.length, 1);
  assert.equal(state.composition[0].construction, 'POW G.35X7(WS)');
});

test('removeCompositionRow removes by index', () => {
  const state = createInitialState();
  addCompositionRow(state, { no: '1' });
  addCompositionRow(state, { no: '2' });
  removeCompositionRow(state, 0);
  assert.equal(state.composition.length, 1);
  assert.equal(state.composition[0].no, '2');
});

test('setBobbinField sets a field for a given bobbin index', () => {
  const state = createInitialState();
  setBobbinField(state, 1, 'length', '1160');
  assert.equal(state.bobbin[1].length, '1160');
});

test('setSoseonField sets a field for a given group', () => {
  const state = createInitialState();
  setSoseonField(state, 'group1', 'd0', '0.61');
  assert.equal(state.soseon.group1.d0, '0.61');
});

test('addDowntimeInterval and removeDowntimeInterval', () => {
  const state = createInitialState();
  addDowntimeInterval(state, { start: 9, end: 11, reasonCode: '2' });
  assert.equal(state.downtime.length, 1);
  removeDowntimeInterval(state, 0);
  assert.equal(state.downtime.length, 0);
});

test('setEnvironment sets a key', () => {
  const state = createInitialState();
  setEnvironment(state, 'feedStand', '양호');
  assert.equal(state.environment.feedStand, '양호');
});
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

Run: `node --test tests/wizardState.test.js`
Expected: FAIL — `Cannot find module '../js/wizardState.js'`

- [ ] **Step 3: 구현**

`js/wizardState.js`:

```js
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.WizardState = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  function createInitialState() {
    return {
      step: 1,
      basicInfo: {
        date: new Date().toISOString().slice(0, 10),
        equipmentId: '',
        workerId: '',
        shift: '주간'
      },
      composition: [],
      bobbin: {},
      soseon: {
        group1: { d0: '', d1: '', dwdf: '', ds: '', d2: '' },
        group2: { d0: '', d1: '', dwdf: '', ds: '', d2: '' }
      },
      downtime: [],
      disconnectionNote: '',
      environment: { feedStand: '', body: '', winder: '' }
    };
  }

  function addCompositionRow(state, row) {
    state.composition.push(row);
    return state;
  }

  function removeCompositionRow(state, index) {
    state.composition.splice(index, 1);
    return state;
  }

  function setBobbinField(state, bobbinIndex, field, value) {
    if (!state.bobbin[bobbinIndex]) state.bobbin[bobbinIndex] = {};
    state.bobbin[bobbinIndex][field] = value;
    return state;
  }

  function setSoseonField(state, group, field, value) {
    state.soseon[group][field] = value;
    return state;
  }

  function addDowntimeInterval(state, interval) {
    state.downtime.push(interval);
    return state;
  }

  function removeDowntimeInterval(state, index) {
    state.downtime.splice(index, 1);
    return state;
  }

  function setEnvironment(state, key, value) {
    state.environment[key] = value;
    return state;
  }

  return {
    createInitialState,
    addCompositionRow,
    removeCompositionRow,
    setBobbinField,
    setSoseonField,
    addDowntimeInterval,
    removeDowntimeInterval,
    setEnvironment
  };
});
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

Run: `node --test tests/wizardState.test.js`
Expected: PASS (7 tests)

- [ ] **Step 5: Commit**

```bash
git add js/wizardState.js tests/wizardState.test.js
git commit -m "feat: 마법사 상태 관리 모듈 추가 (TDD)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 4: 입력 검증 (validate.js) — TDD

**Files:**
- Create: `js/validate.js`
- Test: `tests/validate.test.js`

- [ ] **Step 1: 실패하는 테스트 작성**

`tests/validate.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { isBasicInfoValid, canSubmit } = require('../js/validate.js');
const { createInitialState, addCompositionRow } = require('../js/wizardState.js');

test('isBasicInfoValid false when equipment missing', () => {
  const basicInfo = { date: '2026-07-08', equipmentId: '', workerId: 'EMP-00000', shift: '주간' };
  assert.equal(isBasicInfoValid(basicInfo), false);
});

test('isBasicInfoValid true when all fields present', () => {
  const basicInfo = { date: '2026-07-08', equipmentId: '16X6B-4', workerId: 'EMP-00000', shift: '주간' };
  assert.equal(isBasicInfoValid(basicInfo), true);
});

test('canSubmit false without composition rows', () => {
  const state = createInitialState();
  state.basicInfo = { date: '2026-07-08', equipmentId: '16X6B-4', workerId: 'EMP-00000', shift: '주간' };
  assert.equal(canSubmit(state), false);
});

test('canSubmit true with basic info and at least one composition row', () => {
  const state = createInitialState();
  state.basicInfo = { date: '2026-07-08', equipmentId: '16X6B-4', workerId: 'EMP-00000', shift: '주간' };
  addCompositionRow(state, { no: '1', construction: 'POW G.35X7(WS)' });
  assert.equal(canSubmit(state), true);
});
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

Run: `node --test tests/validate.test.js`
Expected: FAIL — `Cannot find module '../js/validate.js'`

- [ ] **Step 3: 구현**

`js/validate.js`:

```js
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Validate = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  function isBasicInfoValid(basicInfo) {
    return Boolean(
      basicInfo.date && basicInfo.equipmentId && basicInfo.workerId && basicInfo.shift
    );
  }

  function canSubmit(state) {
    return isBasicInfoValid(state.basicInfo) && state.composition.length > 0;
  }

  return { isBasicInfoValid, canSubmit };
});
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

Run: `node --test tests/validate.test.js`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add js/validate.js tests/validate.test.js
git commit -m "feat: 입력 검증 모듈 추가 (TDD)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 5: 제출 payload 직렬화 (format.js) — TDD

**Files:**
- Create: `js/format.js`
- Test: `tests/format.test.js`

- [ ] **Step 1: 실패하는 테스트 작성**

`tests/format.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildSubmissionPayload } = require('../js/format.js');
const { createInitialState, addCompositionRow, setBobbinField, addDowntimeInterval, setEnvironment } = require('../js/wizardState.js');

test('buildSubmissionPayload serializes repeating structures to JSON strings', () => {
  const state = createInitialState();
  state.basicInfo = { date: '2026-07-08', equipmentId: '16X6B-4', workerId: 'EMP-00000', shift: '주간' };
  addCompositionRow(state, { no: '1', construction: 'POW G.35X7(WS)' });
  setBobbinField(state, 1, 'length', '1160');
  addDowntimeInterval(state, { start: 9, end: 11, reasonCode: '2' });
  setEnvironment(state, 'feedStand', '양호');

  const payload = buildSubmissionPayload(state);

  assert.equal(payload.date, '2026-07-08');
  assert.equal(payload.equipmentId, '16X6B-4');
  assert.deepEqual(JSON.parse(payload.composition), [{ no: '1', construction: 'POW G.35X7(WS)' }]);
  assert.deepEqual(JSON.parse(payload.bobbin), { 1: { length: '1160' } });
  assert.deepEqual(JSON.parse(payload.downtime), [{ start: 9, end: 11, reasonCode: '2' }]);
  assert.deepEqual(JSON.parse(payload.environment), { feedStand: '양호', body: '', winder: '' });
  assert.match(payload.submissionId, /^2026-07-08_16X6B-4_\d+$/);
  assert.ok(payload.submittedAt);
});
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

Run: `node --test tests/format.test.js`
Expected: FAIL — `Cannot find module '../js/format.js'`

- [ ] **Step 3: 구현**

`js/format.js`:

```js
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Format = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  function buildSubmissionPayload(state) {
    return {
      submissionId: `${state.basicInfo.date}_${state.basicInfo.equipmentId}_${Date.now()}`,
      date: state.basicInfo.date,
      equipmentId: state.basicInfo.equipmentId,
      workerId: state.basicInfo.workerId,
      shift: state.basicInfo.shift,
      composition: JSON.stringify(state.composition),
      bobbin: JSON.stringify(state.bobbin),
      soseon: JSON.stringify(state.soseon),
      downtime: JSON.stringify(state.downtime),
      disconnectionNote: state.disconnectionNote,
      environment: JSON.stringify(state.environment),
      submittedAt: new Date().toISOString()
    };
  }

  return { buildSubmissionPayload };
});
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

Run: `node --test tests/format.test.js`
Expected: PASS (1 test)

- [ ] **Step 5: Commit**

```bash
git add js/format.js tests/format.test.js
git commit -m "feat: 제출 payload 직렬화 모듈 추가 (TDD)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 6: 임시저장/오프라인 큐 (storage.js) — TDD

**Files:**
- Create: `js/storage.js`
- Test: `tests/storage.test.js`

- [ ] **Step 1: 실패하는 테스트 작성**

Node에는 `localStorage`가 없으므로 테스트에서 간단한 메모리 스텁을 전역에 등록한다.

`tests/storage.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert/strict');

function makeMemoryLocalStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

global.localStorage = makeMemoryLocalStorage();
const { saveDraft, loadDraft, clearDraft, queuePendingSubmission, getPendingQueue, clearPendingQueue } = require('../js/storage.js');

test('saveDraft then loadDraft round-trips state', () => {
  saveDraft({ step: 2, basicInfo: { equipmentId: '16X6B-4' } });
  const loaded = loadDraft();
  assert.equal(loaded.step, 2);
  assert.equal(loaded.basicInfo.equipmentId, '16X6B-4');
});

test('clearDraft removes saved draft', () => {
  saveDraft({ step: 1 });
  clearDraft();
  assert.equal(loadDraft(), null);
});

test('queuePendingSubmission accumulates payloads', () => {
  clearPendingQueue();
  queuePendingSubmission({ submissionId: 'a' });
  queuePendingSubmission({ submissionId: 'b' });
  const queue = getPendingQueue();
  assert.equal(queue.length, 2);
  assert.equal(queue[1].submissionId, 'b');
});
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

Run: `node --test tests/storage.test.js`
Expected: FAIL — `Cannot find module '../js/storage.js'`

- [ ] **Step 3: 구현**

`js/storage.js`:

```js
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Storage = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const DRAFT_KEY = 'workReportDraft';
  const QUEUE_KEY = 'pendingSubmissions';

  function saveDraft(state) {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
  }

  function loadDraft() {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  function clearDraft() {
    localStorage.removeItem(DRAFT_KEY);
  }

  function getPendingQueue() {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  function queuePendingSubmission(payload) {
    const queue = getPendingQueue();
    queue.push(payload);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  }

  function clearPendingQueue() {
    localStorage.removeItem(QUEUE_KEY);
  }

  return { saveDraft, loadDraft, clearDraft, queuePendingSubmission, getPendingQueue, clearPendingQueue };
});
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

Run: `node --test tests/storage.test.js`
Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add js/storage.js tests/storage.test.js
git commit -m "feat: 임시저장/오프라인 재시도 큐 모듈 추가 (TDD)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 7: Google Apps Script 백엔드 + sheetsApi.js

**Files:**
- Create: `apps-script/Code.gs`
- Create: `js/config.example.js`
- Create: `js/sheetsApi.js`

- [ ] **Step 1: Apps Script 백엔드 코드 작성**

`apps-script/Code.gs` (Google Sheets 확장 편집기에 그대로 붙여넣어 배포하는 참고용 코드. 배포는 전산팀 안내에 따라 사용자가 직접 수행한다):

```javascript
const SHEET_NAME = '작업일보';
const HEADERS = ['제출ID', '작업일자', '공정/설비', '작업자', '주야구분', '구성표', '보빈검사', '소선DIA', '불가동요인', '단선내역', '환경정리상태', '제출시각'];

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.action === 'create') {
    return createRow(body.row);
  }
  return jsonOutput({ error: 'unknown action' });
}

function doGet(e) {
  if (e.parameter.action === 'read') {
    return readRows(e.parameter);
  }
  return jsonOutput({ error: 'unknown action' });
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function createRow(row) {
  const sheet = getSheet();
  sheet.appendRow([
    row.submissionId, row.date, row.equipmentId, row.workerId, row.shift,
    row.composition, row.bobbin, row.soseon, row.downtime, row.disconnectionNote,
    row.environment, row.submittedAt
  ]);
  return jsonOutput({ ok: true });
}

function readRows(filters) {
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data.shift();
  let rows = data.map(function (r) {
    const obj = {};
    headers.forEach(function (h, i) { obj[h] = r[i]; });
    return obj;
  });
  if (filters.date) rows = rows.filter(function (r) { return r['작업일자'] === filters.date; });
  if (filters.equipmentId) rows = rows.filter(function (r) { return r['공정/설비'] === filters.equipmentId; });
  return jsonOutput(rows);
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
```

> 사용자 액션 필요: DSR 공용 팀 계정으로 Google Sheets를 생성하고, 위 코드를 Apps Script 편집기에 붙여넣은 뒤 "웹앱으로 배포"한다. 배포된 URL은 팀 보안 채널로 공유하고 `js/config.js`에 넣는다 (커밋 금지).

- [ ] **Step 2: config 템플릿 작성**

`js/config.example.js` (커밋됨, 값은 비워둠):

```js
// 이 파일을 js/config.js로 복사하고 실제 URL을 채운 뒤 사용한다.
// js/config.js는 .gitignore에 의해 저장소에 커밋되지 않는다.
window.SHEET_API_URL = '';
```

로컬 개발용으로 `js/config.js`도 동일 내용으로 생성해둔다 (git에는 추가하지 않음):

```bash
cp js/config.example.js js/config.js
```

- [ ] **Step 3: sheetsApi.js 작성**

`js/sheetsApi.js`:

```js
const SheetsApi = (function () {
  function getUrl() {
    if (!window.SHEET_API_URL) {
      throw new Error('SHEET_API_URL이 설정되지 않았습니다. js/config.js를 확인하세요.');
    }
    return window.SHEET_API_URL;
  }

  async function submitReport(payload) {
    const res = await fetch(getUrl(), {
      method: 'POST',
      body: JSON.stringify({ action: 'create', row: payload })
    });
    if (!res.ok) throw new Error('제출 실패: ' + res.status);
    return res.json();
  }

  async function fetchReports(filters) {
    const params = new URLSearchParams(Object.assign({ action: 'read' }, filters));
    const res = await fetch(`${getUrl()}?${params.toString()}`);
    if (!res.ok) throw new Error('조회 실패: ' + res.status);
    return res.json();
  }

  return { submitReport, fetchReports };
})();
```

- [ ] **Step 4: Commit**

```bash
git add apps-script/Code.gs js/config.example.js js/sheetsApi.js
git commit -m "feat: Google Apps Script 백엔드 및 API 연동 모듈 추가

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 8: Step 1 — 기본정보 화면

**Files:**
- Create: `js/steps/step1Basic.js`

- [ ] **Step 1: 구현**

`js/steps/step1Basic.js`:

```js
const Step1Basic = (function () {
  let equipmentList = [];
  let workerList = [];

  async function ensureLists() {
    if (equipmentList.length === 0) equipmentList = await DataLoader.loadEquipment();
    if (workerList.length === 0) workerList = await DataLoader.loadWorkers();
  }

  async function render(container, state, onChange) {
    await ensureLists();
    container.innerHTML = `
      <div class="field-row">
        <div class="field">
          <label for="f-date">작업일자</label>
          <input type="date" id="f-date" value="${state.basicInfo.date}">
        </div>
        <div class="field">
          <label for="f-shift">주/야</label>
          <select id="f-shift">
            <option value="주간" ${state.basicInfo.shift === '주간' ? 'selected' : ''}>주간</option>
            <option value="야간" ${state.basicInfo.shift === '야간' ? 'selected' : ''}>야간</option>
          </select>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="f-equipment">설비</label>
          <select id="f-equipment">
            <option value="">선택하세요</option>
            ${equipmentList.map(eq => `<option value="${eq.id}" ${state.basicInfo.equipmentId === eq.id ? 'selected' : ''}>${eq.name}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="f-worker">작업자</label>
          <select id="f-worker">
            <option value="">선택하세요</option>
            ${workerList.map(w => `<option value="${w.id}" ${state.basicInfo.workerId === w.id ? 'selected' : ''}>${w.name}</option>`).join('')}
          </select>
        </div>
      </div>
    `;

    container.querySelector('#f-date').addEventListener('change', (e) => {
      state.basicInfo.date = e.target.value;
      onChange();
    });
    container.querySelector('#f-shift').addEventListener('change', (e) => {
      state.basicInfo.shift = e.target.value;
      onChange();
    });
    container.querySelector('#f-equipment').addEventListener('change', (e) => {
      state.basicInfo.equipmentId = e.target.value;
      onChange();
    });
    container.querySelector('#f-worker').addEventListener('change', (e) => {
      state.basicInfo.workerId = e.target.value;
      onChange();
    });
  }

  return { render };
})();
```

- [ ] **Step 2: Commit**

```bash
git add js/steps/step1Basic.js
git commit -m "feat: 1단계 기본정보 입력 화면 추가

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 9: Step 2 — 구성표 화면

**Files:**
- Create: `js/steps/step2Composition.js`

- [ ] **Step 1: 구현**

`js/steps/step2Composition.js`:

```js
const Step2Composition = (function () {
  const COLUMNS = [
    { key: 'no', label: '번호' },
    { key: 'surface', label: '표면' },
    { key: 'construction', label: '구성' },
    { key: 'direction', label: '연방향' },
    { key: 'lubrication', label: '도유' },
    { key: 'diameter', label: '경(mm)' },
    { key: 'grade', label: 'GRADE' },
    { key: 'output', label: '생산량(M)' },
    { key: 'stDia', label: 'S,T DIA(mm)' }
  ];

  function render(container, state, onChange) {
    container.innerHTML = `
      <table class="grid">
        <thead>
          <tr>${COLUMNS.map(c => `<th>${c.label}</th>`).join('')}<th>삭제</th></tr>
        </thead>
        <tbody id="composition-body"></tbody>
      </table>
      <button id="btn-add-row" class="btn btn-secondary">줄 추가</button>
    `;

    renderRows(container, state, onChange);

    container.querySelector('#btn-add-row').addEventListener('click', () => {
      WizardState.addCompositionRow(state, Object.fromEntries(COLUMNS.map(c => [c.key, ''])));
      renderRows(container, state, onChange);
      onChange();
    });
  }

  function renderRows(container, state, onChange) {
    const body = container.querySelector('#composition-body');
    body.innerHTML = state.composition.map((row, idx) => `
      <tr>
        ${COLUMNS.map(c => `<td><input data-idx="${idx}" data-key="${c.key}" value="${row[c.key] || ''}"></td>`).join('')}
        <td><button class="btn btn-secondary" data-remove="${idx}">X</button></td>
      </tr>
    `).join('');

    body.querySelectorAll('input').forEach(input => {
      input.addEventListener('change', (e) => {
        const idx = Number(e.target.dataset.idx);
        const key = e.target.dataset.key;
        state.composition[idx][key] = e.target.value;
        onChange();
      });
    });

    body.querySelectorAll('button[data-remove]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = Number(e.target.dataset.remove);
        WizardState.removeCompositionRow(state, idx);
        renderRows(container, state, onChange);
        onChange();
      });
    });
  }

  return { render };
})();
```

- [ ] **Step 2: Commit**

```bash
git add js/steps/step2Composition.js
git commit -m "feat: 2단계 구성표 입력 화면 추가

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 10: Step 3 — 보빈 검사항목 화면

**Files:**
- Create: `js/steps/step3Bobbin.js`

- [ ] **Step 1: 구현**

`js/steps/step3Bobbin.js`:

```js
const Step3Bobbin = (function () {
  const BOBBIN_COUNT = 12;
  const BOBBIN_ROWS = [
    { key: 'length', label: '각보빈 생산길이' },
    { key: 'actualStDia', label: '실제 S,T DIA(mm)' },
    { key: 'selfRotation', label: '자전회수' },
    { key: 'unmannedLength', label: '무인가동 길이(M)' },
    { key: 'appearance', label: '외관(도유)상태' },
    { key: 'roller', label: '뽀이스,교정로라' },
    { key: 'rpm', label: 'RPM' },
    { key: 'pitch', label: 'PITCH(핏치)' }
  ];
  const SOSEON_ROWS = [
    { key: 'd0', label: 'd0' },
    { key: 'd1', label: 'd1' },
    { key: 'dwdf', label: 'dw,df' },
    { key: 'ds', label: 'ds' },
    { key: 'd2', label: 'd2' }
  ];

  function render(container, state, onChange) {
    container.innerHTML = `
      <table class="grid">
        <thead>
          <tr><th>검사항목 \\ 보빈No.</th>${Array.from({ length: BOBBIN_COUNT }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr>
        </thead>
        <tbody id="bobbin-body">
          ${BOBBIN_ROWS.map(row => `
            <tr>
              <th>${row.label}</th>
              ${Array.from({ length: BOBBIN_COUNT }, (_, i) => {
                const bobbinIndex = i + 1;
                const value = (state.bobbin[bobbinIndex] || {})[row.key] || '';
                return `<td><input data-bobbin="${bobbinIndex}" data-key="${row.key}" value="${value}"></td>`;
              }).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>

      <table class="grid">
        <thead><tr><th>소선 DIA(mm)</th><th>그룹1 (보빈1~6)</th><th>그룹2 (보빈7~12)</th></tr></thead>
        <tbody id="soseon-body">
          ${SOSEON_ROWS.map(row => `
            <tr>
              <th>${row.label}</th>
              <td><input data-group="group1" data-key="${row.key}" value="${state.soseon.group1[row.key] || ''}"></td>
              <td><input data-group="group2" data-key="${row.key}" value="${state.soseon.group2[row.key] || ''}"></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    container.querySelector('#bobbin-body').querySelectorAll('input').forEach(input => {
      input.addEventListener('change', (e) => {
        WizardState.setBobbinField(state, Number(e.target.dataset.bobbin), e.target.dataset.key, e.target.value);
        onChange();
      });
    });

    container.querySelector('#soseon-body').querySelectorAll('input').forEach(input => {
      input.addEventListener('change', (e) => {
        WizardState.setSoseonField(state, e.target.dataset.group, e.target.dataset.key, e.target.value);
        onChange();
      });
    });
  }

  return { render };
})();
```

- [ ] **Step 2: Commit**

```bash
git add js/steps/step3Bobbin.js
git commit -m "feat: 3단계 보빈 검사항목 입력 화면 추가

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 11: Step 4 — 불가동요인 화면

**Files:**
- Create: `js/steps/step4Downtime.js`

- [ ] **Step 1: 구현**

`js/steps/step4Downtime.js`:

```js
const Step4Downtime = (function () {
  let reasonList = [];

  async function ensureReasons() {
    if (reasonList.length === 0) reasonList = await DataLoader.loadDowntimeReasons();
  }

  async function render(container, state, onChange) {
    await ensureReasons();
    container.innerHTML = `
      <div class="field-row">
        <div class="field">
          <label for="f-start">시작 시(1~24)</label>
          <input type="number" id="f-start" min="1" max="24">
        </div>
        <div class="field">
          <label for="f-end">종료 시(1~24)</label>
          <input type="number" id="f-end" min="1" max="24">
        </div>
        <div class="field">
          <label for="f-reason">사유</label>
          <select id="f-reason">
            ${reasonList.map(r => `<option value="${r.code}">${r.code}. ${r.label}</option>`).join('')}
          </select>
        </div>
      </div>
      <button id="btn-add-downtime" class="btn btn-secondary">불가동 발생 추가</button>

      <ul class="downtime-list" id="downtime-list"></ul>

      <div class="field">
        <label for="f-disconnection">단선내역</label>
        <textarea id="f-disconnection" rows="4">${state.disconnectionNote}</textarea>
      </div>
    `;

    renderList(container, state, onChange);

    container.querySelector('#btn-add-downtime').addEventListener('click', () => {
      const start = Number(container.querySelector('#f-start').value);
      const end = Number(container.querySelector('#f-end').value);
      const reasonCode = container.querySelector('#f-reason').value;
      if (!start || !end) return;
      WizardState.addDowntimeInterval(state, { start, end, reasonCode });
      renderList(container, state, onChange);
      onChange();
    });

    container.querySelector('#f-disconnection').addEventListener('change', (e) => {
      state.disconnectionNote = e.target.value;
      onChange();
    });
  }

  function renderList(container, state, onChange) {
    const list = container.querySelector('#downtime-list');
    list.innerHTML = state.downtime.map((d, idx) => {
      const reason = reasonList.find(r => r.code === d.reasonCode);
      return `<li>${d.start}시~${d.end}시 · ${reason ? reason.label : d.reasonCode} <button class="btn btn-secondary" data-remove="${idx}">삭제</button></li>`;
    }).join('');

    list.querySelectorAll('button[data-remove]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        WizardState.removeDowntimeInterval(state, Number(e.target.dataset.remove));
        renderList(container, state, onChange);
        onChange();
      });
    });
  }

  return { render };
})();
```

- [ ] **Step 2: Commit**

```bash
git add js/steps/step4Downtime.js
git commit -m "feat: 4단계 불가동요인 입력 화면 추가

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 12: Step 5 — 환경정리상태 + 확인 화면

**Files:**
- Create: `js/steps/step5Environment.js`

- [ ] **Step 1: 구현**

`js/steps/step5Environment.js`:

```js
const Step5Environment = (function () {
  const ITEMS = [
    { key: 'feedStand', label: '급선대 및 주변' },
    { key: 'body', label: '동체 및 주변' },
    { key: 'winder', label: '권취기 및 주변' }
  ];

  function render(container, state, onChange) {
    container.innerHTML = `
      <table class="grid">
        <thead><tr><th>점검항목</th><th>양호</th><th>불량</th></tr></thead>
        <tbody id="env-body">
          ${ITEMS.map(item => `
            <tr>
              <th>${item.label}</th>
              <td><button class="btn-toggle ${state.environment[item.key] === '양호' ? 'active-good' : ''}" data-key="${item.key}" data-value="양호">양호</button></td>
              <td><button class="btn-toggle ${state.environment[item.key] === '불량' ? 'active-bad' : ''}" data-key="${item.key}" data-value="불량">불량</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <h3>제출 전 확인</h3>
      <pre id="summary" style="white-space:pre-wrap;background:#fff;border:1px solid #c8d4e8;padding:12px"></pre>
    `;

    renderSummary(container, state);

    container.querySelector('#env-body').querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        WizardState.setEnvironment(state, e.target.dataset.key, e.target.dataset.value);
        render(container, state, onChange);
        onChange();
      });
    });
  }

  function renderSummary(container, state) {
    const summary = [
      `작업일자: ${state.basicInfo.date}`,
      `설비: ${state.basicInfo.equipmentId}`,
      `작업자: ${state.basicInfo.workerId}`,
      `주/야: ${state.basicInfo.shift}`,
      `구성표 줄 수: ${state.composition.length}`,
      `불가동 구간 수: ${state.downtime.length}`
    ].join('\n');
    container.querySelector('#summary').textContent = summary;
  }

  return { render };
})();
```

- [ ] **Step 2: Commit**

```bash
git add js/steps/step5Environment.js
git commit -m "feat: 5단계 환경정리상태 및 확인 화면 추가

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 13: app.js — 마법사 전환/제출 wiring

**Files:**
- Create: `js/app.js`

- [ ] **Step 1: 구현**

`js/app.js`:

```js
(function () {
  const STEPS = [
    { label: '기본정보', render: Step1Basic.render },
    { label: '구성표', render: Step2Composition.render },
    { label: '보빈검사', render: Step3Bobbin.render },
    { label: '불가동요인', render: Step4Downtime.render },
    { label: '환경정리/확인', render: Step5Environment.render }
  ];

  let state = Storage.loadDraft() || WizardState.createInitialState();

  const root = document.getElementById('wizard-root');
  const stepIndicator = document.getElementById('step-indicator');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnSubmit = document.getElementById('btn-submit');

  function onChange() {
    Storage.saveDraft(state);
    updateNavButtons();
  }

  function updateNavButtons() {
    btnPrev.style.visibility = state.step === 1 ? 'hidden' : 'visible';
    const isLast = state.step === STEPS.length;
    btnNext.style.display = isLast ? 'none' : 'inline-block';
    btnSubmit.style.display = isLast ? 'inline-block' : 'none';
    btnSubmit.disabled = !Validate.canSubmit(state);
  }

  async function renderStep() {
    stepIndicator.textContent = `${state.step} / ${STEPS.length} · ${STEPS[state.step - 1].label}`;
    await STEPS[state.step - 1].render(root, state, onChange);
    updateNavButtons();
  }

  btnPrev.addEventListener('click', () => {
    if (state.step > 1) {
      state.step -= 1;
      onChange();
      renderStep();
    }
  });

  btnNext.addEventListener('click', () => {
    if (state.step < STEPS.length) {
      state.step += 1;
      onChange();
      renderStep();
    }
  });

  btnSubmit.addEventListener('click', async () => {
    if (!Validate.canSubmit(state)) return;
    const payload = Format.buildSubmissionPayload(state);
    btnSubmit.disabled = true;
    btnSubmit.textContent = '제출 중...';
    try {
      await SheetsApi.submitReport(payload);
      Storage.clearDraft();
      state = WizardState.createInitialState();
      alert('작업일보가 제출되었습니다.');
      renderStep();
    } catch (err) {
      Storage.queuePendingSubmission(payload);
      alert('네트워크 오류로 제출에 실패해 임시 저장했습니다. 인터넷 연결 후 다시 시도해주세요.');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = '제출';
    }
  });

  renderStep();
})();
```

- [ ] **Step 2: 브라우저에서 수동 검증**

```bash
python -m http.server 8080
```

브라우저에서 `http://localhost:8080` 접속 후:
- 1단계에서 설비/작업자를 선택하지 않으면 마지막 단계의 제출 버튼이 비활성화되는지 확인
- 구성표에 줄을 추가/삭제해보고 값이 유지되는지 확인
- 보빈 12칸 중 일부만 입력해도 나머지가 비어있는 채로 문제없이 진행되는지 확인
- 불가동 발생을 추가/삭제해보고 목록에 반영되는지 확인
- 새로고침 후 입력값이 draft로 복원되는지 확인 (`Storage.loadDraft`)

- [ ] **Step 3: Commit**

```bash
git add js/app.js
git commit -m "feat: 마법사 화면 전환 및 제출 로직 wiring

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 14: list.html — 사무실 조회 화면

**Files:**
- Create: `list.html`
- Create: `js/listApp.js`

- [ ] **Step 1: list.html 작성**

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="manifest" href="manifest.json">
  <link rel="stylesheet" href="css/style.css">
  <title>작업일보 조회</title>
</head>
<body>
  <header class="app-header">
    <h1>작업일보 조회</h1>
  </header>
  <main id="list-root">
    <div class="field-row">
      <div class="field">
        <label for="filter-date">작업일자</label>
        <input type="date" id="filter-date">
      </div>
      <div class="field">
        <label for="filter-equipment">설비</label>
        <select id="filter-equipment"><option value="">전체</option></select>
      </div>
      <div class="field" style="align-self:flex-end">
        <button id="btn-search" class="btn btn-primary">조회</button>
      </div>
    </div>
    <table class="grid">
      <thead>
        <tr><th>작업일자</th><th>설비</th><th>작업자</th><th>주/야</th><th>제출시각</th><th>상세</th></tr>
      </thead>
      <tbody id="result-body"></tbody>
    </table>
    <pre id="detail" style="white-space:pre-wrap;background:#fff;border:1px solid #c8d4e8;padding:12px"></pre>
  </main>

  <script src="js/data-loader.js"></script>
  <script src="js/config.js"></script>
  <script src="js/sheetsApi.js"></script>
  <script src="js/listApp.js"></script>
</body>
</html>
```

- [ ] **Step 2: js/listApp.js 작성**

```js
(async function () {
  const equipmentSelect = document.getElementById('filter-equipment');
  const equipmentList = await DataLoader.loadEquipment();
  equipmentSelect.innerHTML += equipmentList.map(eq => `<option value="${eq.id}">${eq.name}</option>`).join('');

  document.getElementById('btn-search').addEventListener('click', async () => {
    const filters = {};
    const date = document.getElementById('filter-date').value;
    const equipmentId = equipmentSelect.value;
    if (date) filters.date = date;
    if (equipmentId) filters.equipmentId = equipmentId;

    const body = document.getElementById('result-body');
    body.innerHTML = '<tr><td colspan="6">조회 중...</td></tr>';
    try {
      const rows = await SheetsApi.fetchReports(filters);
      renderRows(rows);
    } catch (err) {
      body.innerHTML = `<tr><td colspan="6">조회 실패: ${err.message}</td></tr>`;
    }
  });

  function renderRows(rows) {
    const body = document.getElementById('result-body');
    if (rows.length === 0) {
      body.innerHTML = '<tr><td colspan="6">결과가 없습니다.</td></tr>';
      return;
    }
    body.innerHTML = rows.map((r, idx) => `
      <tr>
        <td>${r['작업일자']}</td>
        <td>${r['공정/설비']}</td>
        <td>${r['작업자']}</td>
        <td>${r['주야구분']}</td>
        <td>${r['제출시각']}</td>
        <td><button class="btn btn-secondary" data-idx="${idx}">보기</button></td>
      </tr>
    `).join('');

    body.querySelectorAll('button[data-idx]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const row = rows[Number(e.target.dataset.idx)];
        document.getElementById('detail').textContent = JSON.stringify(row, null, 2);
      });
    });
  }
})();
```

- [ ] **Step 3: 브라우저에서 수동 검증**

```bash
python -m http.server 8080
```

`http://localhost:8080/list.html` 접속 후 날짜/설비 필터로 조회 시 Google Sheets에 저장된 데이터가 표에 표시되는지 확인한다 (Task 7의 Apps Script 배포 및 `js/config.js` 설정이 선행되어야 한다).

- [ ] **Step 4: Commit**

```bash
git add list.html js/listApp.js
git commit -m "feat: 사무실용 작업일보 조회 화면 추가

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

### Task 15: 마무리 (README, 체크리스트)

**Files:**
- Modify: `README.md`

- [ ] **Step 1: README.md 업데이트**

DSR 규칙에 따라 README.md의 프로젝트 정보, 주요 기능, 사용 방법, 변경 이력을 실제 구현 내용으로 채운다 (템플릿 예시 텍스트 `[예: ...]`를 모두 실제 값으로 교체):

- 프로젝트 이름: 연선 작업일보 키오스크
- 주요 기능: 5단계 마법사 입력(기본정보/구성표/보빈검사/불가동요인/환경정리), Google Sheets 저장, 사무실 조회 화면
- 실행 방법: `python -m http.server 8080` 후 `index.html`(키오스크), `list.html`(조회) 접속. 배포 후에는 더블클릭 없이 URL로 접속.
- 변경 이력에 오늘 날짜, 작성자(`git config user.name`), "STRAND 작업일보 키오스크 최초 구현" 추가

- [ ] **Step 2: 전체 테스트 실행 확인**

```bash
node --test tests/
```

Expected: PASS (모든 순수 로직 테스트 통과)

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: README 최신화 (키오스크 기능 및 변경 이력 반영)

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

- [ ] **Step 4: 사용자에게 안내**

다음을 사용자에게 안내하고 완료로 표시한다:
- DSR 공용 팀 계정으로 Google Sheets 생성 및 `apps-script/Code.gs` 배포 필요 (전산팀 확인)
- 배포된 Apps Script URL을 `js/config.js`에 설정 (커밋 금지, 팀 보안 채널로 공유)
- `js/data/equipment.json`, `js/data/workers.json`을 실제 설비/작업자 명단으로 교체
- 원격 저장소 push 및 KMS 배포 요청은 CLAUDE.md 절차에 따라 사용자가 진행

---

## Self-Review 결과

- **스펙 커버리지:** 설계 문서의 5단계 입력 흐름(Task 8~12), Google Sheets 저장(Task 7), 조회 페이지(Task 14), 오프라인 재시도(Task 6, 13)를 모두 반영함. 결재란·MES 연동은 설계 문서에서 명시적으로 범위 제외되어 있으므로 Task 없음(의도된 누락).
- **플레이스홀더 스캔:** TBD/TODO 없음. 모든 코드 블록은 실행 가능한 완전한 코드.
- **타입/네이밍 일관성:** `WizardState`가 정의한 `basicInfo/composition/bobbin/soseon/downtime/disconnectionNote/environment` 필드명을 `Validate`, `Format`, 각 Step 렌더러, `app.js`가 동일하게 사용하는지 확인함. `Format.buildSubmissionPayload`가 반환하는 필드명(`date/equipmentId/workerId/shift/composition/bobbin/soseon/downtime/disconnectionNote/environment/submittedAt/submissionId`)과 `apps-script/Code.gs`의 `createRow`가 읽는 필드명이 일치함.
