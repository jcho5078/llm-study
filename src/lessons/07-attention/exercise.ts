// 레슨 7 과제: 셀프 어텐션 한 층 계산하기
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 7
//
// 셀프 어텐션은 각 토큰이 "앞의 어떤 토큰을 얼마나 참고할지" 정해서, 그 정보를 섞어 오는 계산입니다.
//   Q (query, 질문): 나는 어떤 정보를 찾는가
//   K (key, 이름표): 나는 어떤 정보를 가졌는가
//   V (value, 내용): 참고할 때 가져갈 실제 정보
// 행렬은 number[][]이고, 한 줄(행)이 토큰 하나입니다.

import { softmax } from "../03-sampling/exercise.js"; // 레슨 3
import { dot } from "../04-embeddings/exercise.js"; // 레슨 4

export type Matrix = number[][];

/**
 * 1. 행렬 곱
 *
 * 결과[i][j] = A의 i번째 행과 B의 j번째 열의 내적
 *
 * 예) matmul([[1, 2]], [[3], [4]]) → [[11]]
 */
export function matmul(A: Matrix, B: Matrix): Matrix {
  throw new Error("TODO");
}

/**
 * 2. 어텐션 점수: 질문과 이름표가 얼마나 맞는지
 *
 * 결과[i][j] = dot(Q[i], K[j]) / √d      (d는 K 한 줄의 길이)
 *
 * √d로 나누지 않으면 벡터가 길 때 점수가 커져서 softmax가 한 곳에 쏠립니다.
 */
export function attentionScores(Q: Matrix, K: Matrix): Matrix {
  throw new Error("TODO");
}

/**
 * 3. 미래 가리기 (causal mask)
 *
 * i번째 토큰은 자기보다 뒤(j > i)를 볼 수 없습니다. 그 칸을 -Infinity로 바꾼 새 행렬을 돌려줍니다.
 */
export function maskFuture(scores: Matrix): Matrix {
  throw new Error("TODO");
}

/**
 * 4. 셀프 어텐션 전체
 *
 *   Q = X·Wq,  K = X·Wk,  V = X·Wv
 *   weights = 줄마다 softmax(미래를 가린 점수)
 *   output  = weights·V
 */
export function selfAttention(X: Matrix, Wq: Matrix, Wk: Matrix, Wv: Matrix): { weights: Matrix; output: Matrix } {
  throw new Error("TODO");
}
