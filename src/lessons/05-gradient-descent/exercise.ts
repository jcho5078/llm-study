// 레슨 5 과제: 숫자를 학습으로 맞추기
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 5
//
// 모델: 예측 = w * x   (w가 모델의 유일한 파라미터)
// 데이터를 보고 알맞은 w를 "조금씩 고쳐 가며" 찾습니다. LLM도 파라미터가 수십억 개일 뿐 같은 방법으로 학습합니다.

/** x를 넣었을 때 y가 나와야 한다는 예제 하나 */
export interface Example {
  x: number;
  y: number;
}

/**
 * 1. 손실: 지금 w가 얼마나 틀렸는지 (평균 제곱 오차)
 *
 *   각 예제의 (예측 - 정답)²을 모두 구해 평균 냅니다.
 *
 * 예) loss(1, [{ x: 1, y: 2 }, { x: 2, y: 4 }]) → (1² + 2²) / 2 = 2.5
 */
export function loss(w: number, data: Example[]): number {
  throw new Error("TODO");
}

/**
 * 2. 기울기를 직접 재 보기 (수치 미분)
 *
 * w를 아주 조금(h) 움직였을 때 f가 얼마나 변하는지 잽니다.
 *
 *   (f(w + h) - f(w - h)) / (2 * h)
 *
 * 예) f(w) = w²이면 w = 3에서의 기울기는 약 6
 */
export function numericalGradient(f: (w: number) => number, w: number, h = 1e-4): number {
  throw new Error("TODO");
}

/**
 * 3. 기울기를 공식으로 구하기
 *
 * (w*x - y)²을 w로 미분하면 2 * (w*x - y) * x 입니다. 모든 예제에서 구해 평균 냅니다.
 * 2번과 거의 같은 값이 나와야 합니다. 공식을 쓰면 훨씬 빠릅니다.
 */
export function gradient(w: number, data: Example[]): number {
  throw new Error("TODO");
}

/**
 * 4. 경사하강법: 기울기의 반대 방향으로 조금씩 움직이기
 *
 *   새 w = w - 학습률 * 기울기
 *
 * 시작값을 포함해 매 단계의 w를 배열로 돌려줍니다. (길이는 steps + 1)
 */
export function train(data: Example[], options: { start: number; learningRate: number; steps: number }): number[] {
  throw new Error("TODO");
}

/**
 * 5. 파라미터 두 개: 예측 = w * x + b
 *
 * w와 b를 0에서 시작해 함께 학습시킵니다. 기울기는 각각 아래의 평균입니다.
 *   w의 기울기: 2 * (예측 - y) * x
 *   b의 기울기: 2 * (예측 - y)
 * 주의: 두 기울기를 모두 구한 다음에 w와 b를 고칩니다.
 */
export function trainLine(data: Example[], options: { learningRate: number; steps: number }): { w: number; b: number } {
  throw new Error("TODO");
}
