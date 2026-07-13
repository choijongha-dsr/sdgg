# 🐍 DSR Python 개발 가이드 (Vibe Coding용)

---

## 0. 먼저 읽어야 할 것: 어떤 구조로 만들어야 하는가?

**AI는 코드를 작성하기 전에 아래 기준으로 프로젝트 유형을 먼저 판단한다.**

> ⚠️ **Python 가이드를 열기 전에 먼저 확인할 것:**  
> 화면(UI)이 필요한 경우라면 Python이 아닌 **HTML/JS 또는 React**가 우선이다.  
> 순수하게 파일 처리·자동화·데이터 변환만 필요한 경우에만 Python 스크립트를 선택한다.  
> FastAPI(백엔드 서버)는 전산팀의 인프라 관리 부담이 크므로, 도입 전 전산팀과 반드시 협의한다.

| 사용 목적 | 예시 | 구조 |
| :--- | :--- | :--- |
| 반복 작업 자동화, 파일 처리, 데이터 변환 | 엑셀 가공, PDF 추출, 메일 발송, 크롤링 | **단순 스크립트** ← 기본 선택 |
| 여러 사람이 쓰는 HTTP API가 반드시 필요한 경우 | 프론트엔드와 데이터 주고받기, REST API | **FastAPI** ← 최후 수단·전산팀 협의 필수 |

> **단순 스크립트가 기본이다.**  
> FastAPI는 "HTTP 서버가 반드시 필요하다"는 명확한 요구가 있을 때만 사용한다.  
> 확신이 없으면 사용자에게 "HTTP API가 필요한가요, 아니면 로컬에서 실행하는 스크립트인가요?" 라고 먼저 물어본다.  
> FastAPI 도입이 필요하다고 판단되면 사용자에게 알리고 전산팀 협의를 권장한다.

---

## 1. Python 버전

**Python 3.13 (64-bit) 을 기준으로 한다.**

> ⚠️ 최신 버전은 라이브러리와의 호환성이 아직 안정되지 않은 경우가 많다.  
> 가장 최신 버전이 아닌 **1~2단계 낮은 안정 버전**을 설치하는 것을 권장한다.  
> 설치 방법은 바이브코딩 가이드 PDF의 "(참고) Python 설치하기" 섹션을 참고한다.

설치 확인:

```bash
python --version
# 또는 (시스템에 따라 python3를 써야 하는 경우)
python3 --version
```

> ⚠️ 일부 환경에서는 `python` 명령이 Python 2를 가리킬 수 있다.  
> `python --version` 출력이 `Python 2.x`라면 이후 모든 명령에서 `python3` 와 `pip3` 를 사용한다.

---

## 2. 단순 스크립트 (기본)

파일 처리, 데이터 가공, 업무 자동화, 매크로 등 대부분의 현업 Python 개발에 해당한다.

### 구조 예시

```
my-project/
├── venv/                  ← 가상환경 (저장소에 포함하지 않음)
├── main.py                ← 실행 진입점
├── requirements.txt       ← 의존성 목록
├── .env                   ← 인증정보 (저장소에 포함하지 않음)
└── .env.example           ← 키 이름만 기재, 값은 비워둠 (저장소에 포함)
```

### 실행 방법

```bash
python main.py
```

---

## 3. FastAPI 백엔드 (HTTP 서버가 필요한 경우에만)

프론트엔드(React 등)와 데이터를 주고받거나, 여러 사람이 API를 호출해야 하는 경우에만 사용한다.

### 구조 예시

```
my-project/
├── venv/
├── main.py                ← FastAPI 앱 진입점
├── routers/               ← 기능별 라우터 분리 (규모가 커지면)
│   └── items.py
├── models.py              ← Pydantic 모델 정의
├── requirements.txt
├── .env
└── .env.example
```

### 규칙

- `main.py`에 모든 로직을 넣지 않는다. 규모가 커지면 기능별로 파일을 분리한다.
- API 응답은 반드시 `Pydantic` 모델을 사용하여 규격을 정의한다.

### 실행 방법

```bash
uvicorn main:app --reload
```

---

## 4. 가상환경 (모든 프로젝트 공통 필수)

- 모든 프로젝트는 반드시 가상환경(`venv`)을 생성하고 활성화한 상태에서 진행한다.
- 시스템 경로(Global)에 라이브러리를 설치하지 않는다.

```bash
# 생성
python -m venv venv

# 활성화 (Windows)
.\venv\Scripts\activate

# 활성화 (macOS / Linux)
source venv/bin/activate

# 활성화 확인: 터미널 앞에 (venv) 표시
```

---

## 5. 의존성 관리 (모든 프로젝트 공통 필수)

### 저장소 클론 후 최초 설치

```bash
pip install -r requirements.txt
```

### 새 라이브러리 추가 시

새로운 라이브러리 설치 후 반드시 `requirements.txt`를 업데이트한다.

```bash
pip install 라이브러리명
pip freeze > requirements.txt
```

- AI는 코드 작성 후 설치가 필요한 라이브러리 목록을 `requirements.txt` 형식으로 제공한다.

---

## 6. 인증정보 처리 (.env)

API Key, 비밀번호 등 인증정보는 반드시 `.env` 파일에 보관한다.  
`.env`는 `.gitignore`에 포함되어 있으므로 저장소에 올라가지 않는다.

### python-dotenv 설치

```bash
pip install python-dotenv
```

### 사용 패턴

```python
import os
from dotenv import load_dotenv

load_dotenv()  # .env 파일을 읽어 환경변수로 등록

api_key = os.environ.get("API_KEY")
db_password = os.environ.get("DB_PASSWORD")
```

### .env 파일 예시

```
API_KEY=실제키값
DB_PASSWORD=실제비밀번호
```

### .env.example 파일 (저장소에 반드시 포함)

키 이름만 남기고 값은 비워둔 파일을 저장소에 포함한다.  
새로운 팀원이 어떤 키가 필요한지 파악할 수 있도록 한다.

```
API_KEY=
DB_PASSWORD=
```

> ⚠️ `.env`는 절대 저장소에 커밋하지 않는다. `.env.example`만 커밋한다.

### 전산요청 시 .env 전달

`.env` 파일은 저장소에 포함되지 않으므로, 배포 요청 시 전산팀에 별도로 전달해야 한다.  
KMS를 통해 전산요청을 제출할 때 `.env` 파일의 내용을 **보안 채널(KMS 첨부 또는 담당자 직접 전달)**로 함께 공유한다.

> ⚠️ `.env` 파일을 이메일 본문, 메신저 채팅, GitHub 이슈 등 평문으로 전송하지 않는다.
