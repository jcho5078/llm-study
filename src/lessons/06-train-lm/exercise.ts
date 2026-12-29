// 레슨 6 과제: 바이그램 모델을 "세지 않고 학습"시키기
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 6
//
// 모델의 파라미터는 표 W 하나입니다. (글자 종류가 V개면 V × V개의 숫자)
//   W[앞 글자 번호]는 "다음 글자 후보마다의 점수(로짓)" 한 줄입니다.
//   확률 = softmax(W[앞 글자 번호])
// 처음에는 모두 0이라 아무것도 모릅니다. 레슨 5의 경사하강법으로 W를 고쳐 갑니다.

import { softmax } from "../03-sampling/exercise.js"; // 레슨 3에서 직접 만든 함수를 다시 씁니다.
import { zeros, type IndexPair } from "./data.js";

/**
 * 1. 교차 엔트로피: 정답에 준 확률이 낮을수록 큰 벌점
 *
 *   -ln(정답의 확률)     (자연로그: Math.log)
 *
 * 예) crossEntropy([0.5, 0.5], 0)  → 0.693...
 *     crossEntropy([0.99, 0.01], 0) → 0.010...  (정답을 확신했으므로 벌점이 작음)
 */
export function crossEntropy(probs: number[], target: number): number {
  throw new Error("TODO");
}

/**
 * 2. 모든 쌍의 평균 손실
 *
 * 쌍 [앞, 다음]마다 softmax(W[앞])을 구하고, 정답 "다음"에 대한 교차 엔트로피를 평균 냅니다.
 */
export function averageLoss(W: number[][], pairs: IndexPair[]): number {
  throw new Error("TODO");
}

/**
 * 3. 기울기 표 구하기 (W와 같은 크기)
 *
 * softmax와 교차 엔트로피를 함께 미분하면 놀랄 만큼 단순해집니다.
 *
 *   쌍 하나에서 W[앞][j]의 기울기 = 확률[j] - (j가 정답이면 1, 아니면 0)
 *
 * 모든 쌍의 기울기를 같은 자리에 더하고, 쌍의 수로 나눕니다.
 *
 * 예) W가 모두 0인 2 × 2 표이고 쌍이 [0, 1] 하나면 → [[0.5, -0.5], [0, 0]]
 */
export function gradients(W: number[][], pairs: IndexPair[]): number[][] {
  throw new Error("TODO");
}

/**
 * 4. 학습 한 단계: 모든 칸을 기울기의 반대 방향으로 고친 새 표 돌려주기
 *
 * 원래 W는 바꾸지 마세요.
 */
export function trainStep(W: number[][], pairs: IndexPair[], learningRate: number): number[][] {
  throw new Error("TODO");
}

/**
 * 5. 학습 반복: 0으로 채운 표에서 시작해 steps번 고치기
 *
 * vocabSize는 글자 종류의 수입니다. zeros(행, 열)를 쓰세요.
 * 한 단계가 끝날 때마다 onStep(단계 번호(1부터), 지금 W)을 부릅니다. (있을 때만)
 */
export function trainModel(
  pairs: IndexPair[],
  vocabSize: number,
  options: { learningRate: number; steps: number; onStep?: (step: number, W: number[][]) => void },
): number[][] {
  throw new Error("TODO");
}
