# LLM 학습 프로젝트

학습 순서는 [CURRICULUM.md](CURRICULUM.md)를 보세요.

## 필요한 것

- Node.js 18 이상 (프로젝트 안에 Node 22가 따로 설치됩니다)
- [Ollama](https://ollama.com/download)
- Docker Desktop (3단계부터, Chroma 실행용)
- 다른 PC에서 시작할 때: `git clone` 후 아래 순서대로 진행하세요.

## 시작하기

### 1. 패키지 설치

```powershell
npm install
```

Node 22가 이 프로젝트의 `node_modules`에만 설치됩니다. 시스템 Node는 바뀌지 않습니다.
그래서 스크립트는 반드시 `npm run ...`으로 실행하세요.
설치할 때 나오는 `EBADENGINE` 경고는 시스템 Node가 18이라서 생기며, 무시해도 됩니다.

### 2. Ollama 설치와 모델 받기

https://ollama.com/download 에서 설치합니다.
(`winget`이 있다면 `winget install Ollama.Ollama`도 됩니다.)

새 터미널을 열고 모델을 받습니다. (합계 약 3GB)

```powershell
ollama pull qwen2.5:3b   # 대화용
ollama pull bge-m3       # 임베딩용 (3단계부터 사용, 한국어 지원)
```

### 3. Chroma 서버 실행 (3단계부터 필요)

Docker Desktop을 켠 상태에서 실행합니다. 데이터는 `data/chroma`에 저장됩니다.

```powershell
npm run chroma        # 켜기
npm run chroma:stop   # 끄기
```

- 포트는 **8001**입니다. 기본값 8000은 이 PC의 DynamoDB Local이 쓰고 있습니다.
- npm판 Chroma 실행기(`npx chroma run`)는 Windows x64를 지원하지 않아 Docker를 씁니다.

### 4. 점검

```powershell
npm run check
```

## 실습

각 단계의 학습 문서를 먼저 읽고 실행하세요.

| 단계 | 학습 문서 | 실행 |
|---|---|---|
| 1 | [docs/01-llm-basics.md](docs/01-llm-basics.md) | `npm run 1-1` ~ `npm run 1-3` (`npm run 1-1 -- "질문"`) |
| 2 | [docs/02-prompting.md](docs/02-prompting.md) | `npm run 2-1` ~ `npm run 2-4` |

다른 모델을 쓰려면 환경변수를 지정합니다.

```powershell
$env:CHAT_MODEL = "gemma3:4b"
```
