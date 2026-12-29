// 레슨 11 과제: 검색과 답변을 숫자로 평가하고, 하이브리드 검색으로 개선하기
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 11

import type { Chunk } from "../10-rag/exercise.js";

/**
 * 1. Recall@k: 답이 든 조각 중 상위 k개 안에서 찾은 비율
 *
 * found는 검색 결과의 id 목록(1위부터), relevant는 정답 id 목록입니다.
 *
 * 예) recallAtK(["a", "b", "c"], ["b", "d"], 2) → 0.5   (b는 찾았고 d는 못 찾음)
 */
export function recallAtK(found: string[], relevant: string[], k: number): number {
  throw new Error("TODO");
}

/**
 * 2. 역순위: 정답이 처음 나온 순위의 역수 (1위면 1, 2위면 1/2, 없으면 0)
 *
 * 여러 질문의 역순위를 평균 낸 것이 MRR입니다.
 */
export function reciprocalRank(found: string[], relevant: string[]): number {
  throw new Error("TODO");
}

/** 글을 두 글자씩 잘라 겹치지 않는 목록으로 만듭니다. "E-4012" → e4, 40, 01, 12 (제공) */
export function bigrams(text: string): Set<string> {
  const chars = [...text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")];
  return new Set(chars.slice(0, -1).map((c, i) => c + chars[i + 1]!));
}

/**
 * 3. 단어 검색: 드문 말이 겹칠수록 높은 점수
 *
 * 조각의 점수 = 질문과 조각에 모두 있는 두 글자 묶음마다 ln(N / df)의 합
 *   N은 조각의 수, df는 그 묶음이 들어 있는 조각의 수입니다.
 *   모든 조각에 있는 말은 ln(1) = 0점, 한 조각에만 있는 말은 가장 높은 점수를 받습니다.
 * 점수가 0보다 큰 조각의 id를 점수가 높은 순서로 돌려줍니다.
 */
export function keywordSearch(question: string, chunks: Chunk[]): string[] {
  throw new Error("TODO");
}

/**
 * 4. 순위 합치기 (RRF, Reciprocal Rank Fusion)
 *
 * 여러 검색 결과를 하나로 합칩니다. 점수의 단위가 서로 달라도 순위만 쓰므로 합칠 수 있습니다.
 *   id의 점수 = 각 목록에서 1 / (k + 순위)의 합   (순위는 1부터, 목록에 없으면 0)
 * 점수가 높은 순서로 id를 돌려줍니다.
 */
export function fuseRankings(rankings: string[][], k = 60): string[] {
  throw new Error("TODO");
}

/**
 * 5. 규칙으로 답 채점하기
 *
 * mustInclude의 말이 답에 모두 들어 있으면 true.
 * 공백과 쉼표는 무시하고 비교합니다. ("12,000원"과 "12000 원"은 같음)
 */
export function passesRule(answer: string, mustInclude: string[]): boolean {
  throw new Error("TODO");
}
