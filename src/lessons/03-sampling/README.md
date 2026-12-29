# 레슨 3. 샘플링

> 복습용 노트입니다. 처음 배울 때는 Claude Code에서 "레슨 3 시작"이라고 말하세요.

## 핵심 용어

| 용어 | 뜻 |
|---|---|
| 로짓 (logit) | 모델이 후보마다 매기는 점수. 아직 확률이 아니다 |
| softmax | 점수를 합이 1인 확률로 바꾸는 계산 |
| temperature | 점수를 나누는 값. 낮으면 1위로 몰리고 높으면 고르게 퍼진다 |
| top-k | 확률 상위 k개만 후보로 남기기 |
| top-p | 누적 확률이 p가 될 때까지만 후보로 남기기 |
| 탐욕 선택 (greedy) | 항상 1위를 고르기. temperature 0 |

## 과제: 샘플러

| 함수 | 하는 일 |
|---|---|
| `softmax(logits)` | 점수를 확률로 (레슨 6, 7에서 다시 사용) |
| `applyTemperature(logits, t)` | 점수를 temperature로 나누기 |
| `topK(probs, k)`, `topP(probs, p)` | 후보 줄이기 |
| `sampleIndex(logits, options, r)` | 전부 합쳐 하나 고르기 |

## 통과 체크리스트

- [ ] temperature가 확률을 어떻게 바꾸는지 설명할 수 있다.
- [ ] top-k와 top-p의 차이를 예로 설명할 수 있다.
- [ ] 작업에 맞는 설정을 고르고 이유를 말할 수 있다.
- [ ] `npm run grade 3` 통과
- [ ] Claude와 퀴즈 80점 이상
