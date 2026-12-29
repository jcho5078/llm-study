# LLM 학습 프로젝트

LLM의 원리를 직접 구현하며 배우고, 그 위에서 LLM 활용 프로그램을 만드는 학습 프로젝트입니다.
레슨 목록과 진행 방식은 [CURRICULUM.md](CURRICULUM.md)를 보세요.

## 바로 시작하기

```powershell
npm run progress    # 진도와 다음 할 일
npm run lab 1       # 관찰 실습 목록
npm run grade 1     # 과제 채점
```

개념 설명, 질문과 답, 퀴즈는 Claude Code에서 합니다. 이 폴더에서 Claude Code를 열고 "레슨 1 시작"이라고 말하세요.

레슨마다 필요한 시간과 준비물(예: 레슨 4의 `bge-m3`, 레슨 10의 Chroma)은 [CURRICULUM.md](CURRICULUM.md)의 표에 있습니다.

## 처음 설치하기 (새 PC)

### 필요한 것

- Node.js 18 이상 (프로젝트 안에 Node 22가 따로 설치됩니다)
- [Ollama](https://ollama.com/download)
- Docker Desktop (10레슨부터, ChromaDB 실행용)

### 1. 받기와 패키지 설치

```powershell
git clone https://github.com/jcho5078/llm-study.git
cd llm-study
npm install
```

Node 22가 이 프로젝트의 `node_modules`에만 설치됩니다. 시스템 Node는 바뀌지 않습니다.
그래서 스크립트는 반드시 `npm run ...`으로 실행하세요.
설치할 때 나오는 `EBADENGINE` 경고는 시스템 Node가 20 미만이라서 생기며, 무시해도 됩니다.

### 2. Ollama 설치와 모델 받기

https://ollama.com/download 에서 설치합니다. (`winget`이 있다면 `winget install Ollama.Ollama`도 됩니다.)
새 터미널에서 모델을 받습니다.

```powershell
ollama pull qwen2.5:3b   # 대화용 (약 2GB)
ollama pull bge-m3       # 임베딩용 (4레슨부터, 약 1.2GB)
```

실습은 Ollama의 토큰 확률 출력 기능을 씁니다. Ollama가 오래된 버전이면 최신으로 업데이트하세요.

### 3. ChromaDB 실행 (10레슨부터)

Docker Desktop을 켠 상태에서 실행합니다. 데이터는 `data/chroma`에 저장됩니다.

```powershell
npm run chroma        # 켜기
npm run chroma:stop   # 끄기
```

- 포트는 **8001**입니다. 기본값 8000은 원래 PC의 DynamoDB Local이 쓰고 있습니다.
- npm판 Chroma 실행기(`npx chroma run`)는 Windows x64를 지원하지 않아 Docker를 씁니다.

### 4. 점검

```powershell
npm run check
```

## 폴더 구조

```
src/
  lessons/NN-이름/   레슨 하나 = 강의 안내(guide.md, Claude용) + 관찰 실습(lab.ts) + 과제(exercise.ts) + 채점(check.ts) + 복습 노트(README.md)
  tutor/             실습 도구 (실습 실행, 채점, 진도, 화면 출력)
  lib/               Ollama 호출 등 공용 코드
notes/               학습 기록: 수업에서 한 답, 퀴즈 결과, 진도(progress.json)
```

다른 모델을 쓰려면 환경변수를 지정합니다. (수업의 수치와 설명은 `qwen2.5:3b` 기준입니다.)

```powershell
$env:CHAT_MODEL = "gemma3:4b"
```
