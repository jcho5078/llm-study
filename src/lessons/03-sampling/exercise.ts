// 레슨 3 과제: 샘플링 직접 만들기
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 3
//
// 모델이 마지막에 내놓는 것은 확률이 아니라 후보마다의 점수(로짓, logit)입니다.
// 점수를 확률로 바꾸고, 확률의 모양을 다듬고, 하나를 뽑는 과정을 만듭니다.

/**
 * 1. softmax: 점수를 확률로 바꾸기
 *
 *   확률[i] = e^점수[i] / (모든 e^점수의 합)
 *
 * 결과는 모두 0 이상이고 합은 1입니다.
 * 점수가 1000처럼 크면 e^1000이 Infinity가 되어 계산이 깨집니다.
 * 모든 점수에서 최댓값을 먼저 빼면 결과는 같고 안전합니다. (왜 같을까요?)
 *
 * 예) softmax([0, 0]) → [0.5, 0.5]
 */
export function softmax(logits: number[]): number[] {
  throw new Error("TODO");
}

/**
 * 2. temperature: 점수를 temperature로 나누기
 *
 * 예) applyTemperature([1, 2], 0.5) → [2, 4]
 * temperature가 0인 경우는 여기서 다루지 않습니다. (5번에서 처리)
 */
export function applyTemperature(logits: number[], temperature: number): number[] {
  throw new Error("TODO");
}

/**
 * 3. top-k: 확률이 큰 k개만 남기기
 *
 * 나머지는 0으로 만들고, 남은 확률의 합이 다시 1이 되게 나눕니다.
 * 자리(인덱스)는 그대로 둡니다.
 *
 * 예) topK([0.5, 0.1, 0.3, 0.1], 2) → [0.625, 0, 0.375, 0]
 */
export function topK(probs: number[], k: number): number[] {
  throw new Error("TODO");
}

/**
 * 4. top-p: 확률이 큰 것부터 더해서 합이 p 이상이 될 때까지만 남기기
 *
 * p를 넘기는 순간의 후보까지 포함합니다. 그래서 적어도 하나는 남습니다.
 * 나머지는 0으로 만들고 합이 1이 되게 나눕니다. 자리는 그대로 둡니다.
 *
 * 예) topP([0.2, 0.5, 0.3], 0.7) → [0, 0.625, 0.375]
 */
export function topP(probs: number[], p: number): number[] {
  throw new Error("TODO");
}

export interface SamplingOptions {
  temperature: number;
  topK?: number;
  topP?: number;
}

/**
 * 5. 모두 합치기: 점수에서 후보 하나의 인덱스 고르기
 *
 *   temperature가 0이면 점수가 가장 큰 인덱스를 바로 돌려줍니다. (탐욕 선택)
 *   아니면 applyTemperature → softmax → topK(있으면) → topP(있으면) → 누적 확률로 뽑기
 *
 * r은 0 이상 1 미만의 난수입니다. 뽑는 방법은 레슨 1의 sample과 같습니다.
 * 확률이 0인 후보가 뽑히지 않게 하세요.
 */
export function sampleIndex(logits: number[], options: SamplingOptions, r: number): number {
  throw new Error("TODO");
}
