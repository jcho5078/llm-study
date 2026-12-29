// 레슨 13 과제: LoRA 계산과 학습 데이터 준비
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 13
//
// LoRA는 큰 표 W를 고치지 않고 얼려 둔 채, 작은 표 두 개 A와 B만 학습하는 방법입니다.
//   새 W = W + (alpha / rank) × B·A
//   W는 rows × cols,  B는 rows × rank,  A는 rank × cols

import { matmul, type Matrix } from "../07-attention/exercise.js"; // 레슨 7에서 직접 만든 행렬 곱

/**
 * 1. LoRA로 학습할 파라미터 수
 *
 * A와 B의 칸 수를 더합니다.
 * 예) loraParameters(1000, 1000, 8) → 16_000   (W 전체는 1_000_000)
 */
export function loraParameters(rows: number, cols: number, rank: number): number {
  throw new Error("TODO");
}

/**
 * 2. 학습한 A와 B를 W에 합치기
 *
 * W + (alpha / rank) × B·A 를 새 행렬로 돌려줍니다. rank는 A의 행 수입니다.
 */
export function mergeLora(W: Matrix, A: Matrix, B: Matrix, alpha: number): Matrix {
  throw new Error("TODO");
}

/**
 * 3. 학습할 글 만들기 (qwen의 채팅 템플릿, 레슨 1의 3절)
 *
 * prompt:     "<|im_start|>user\n질문<|im_end|>\n<|im_start|>assistant\n"
 * completion: "답<|im_end|>"
 * 답 끝에 <|im_end|>를 붙여야 모델이 "여기서 멈추기"를 배웁니다.
 */
export function toTrainingText(question: string, answer: string): { prompt: string; completion: string } {
  throw new Error("TODO");
}

/**
 * 4. 답 부분만 학습시키기
 *
 * 토큰 번호 목록 ids에서 앞의 promptLength개(질문 부분)를 -100으로 바꾼 새 배열을 돌려줍니다.
 * 학습 라이브러리는 -100인 자리의 손실을 계산하지 않습니다.
 *
 * 예) maskPrompt([5, 6, 7, 8], 2) → [-100, -100, 7, 8]
 */
export function maskPrompt(ids: number[], promptLength: number): number[] {
  throw new Error("TODO");
}
