# 레슨 13. 파인튜닝 (선택)

> 복습용 노트입니다. 처음 배울 때는 Claude Code에서 "레슨 13 시작"이라고 말하세요.
> 준비물: `ollama pull qwen2.5:0.5b-base` (약 400MB), Google 계정(Colab)

## 핵심 용어

| 용어 | 뜻 |
|---|---|
| base 모델 | 글 이어 쓰기만 배운 모델 |
| 인스트럭션 튜닝 | 질문과 답의 예로 다시 학습시켜 지시를 따르게 하는 것 |
| 파인튜닝 | 이미 학습된 모델을 내 데이터로 조금 더 학습시키는 것 |
| LoRA | 원래 파라미터는 얼리고 작은 표 두 개만 학습하는 방법 |
| rank | 작은 표의 크기. 클수록 많이 배울 수 있지만 파라미터도 는다 |
| 검증 손실 | 학습에 쓰지 않은 데이터의 손실. 과적합을 알아챈다 |

## 과제

| 함수 | 하는 일 |
|---|---|
| `loraParameters(rows, cols, rank)` | 학습할 파라미터 수 |
| `mergeLora(W, A, B, alpha)` | 학습 결과를 원래 표에 합치기 |
| `toTrainingText(question, answer)` | 템플릿으로 학습할 글 만들기 |
| `maskPrompt(ids, promptLength)` | 답 부분만 학습시키기 |

## Colab 실습

1. https://colab.research.google.com 에서 `colab.ipynb`를 업로드합니다.
2. 메뉴의 런타임 → 런타임 유형 변경 → GPU를 고릅니다.
3. 셀을 위에서부터 하나씩 실행합니다. 오류가 나면 내용을 Claude에게 보여주세요.

## 통과 체크리스트

- [ ] 프롬프트, RAG, 파인튜닝 중 무엇을 쓸지 고르고 이유를 말할 수 있다.
- [ ] LoRA가 파라미터를 줄이는 방법을 설명할 수 있다.
- [ ] Colab에서 학습 전후의 답을 비교했다.
- [ ] `npm run grade 13` 통과
- [ ] Claude와 퀴즈 80점 이상
