// 레슨 4 과제: 벡터 계산과 의미 검색 만들기
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 4
//
// 벡터는 그냥 숫자 배열(number[])입니다. 임베딩 모델은 글을 숫자 약 천 개짜리 벡터로 바꿉니다.

/**
 * 1. 내적: 같은 자리끼리 곱해서 모두 더하기
 *
 * 예) dot([1, 2, 3], [4, 5, 6]) → 1*4 + 2*5 + 3*6 = 32
 */
export function dot(a: number[], b: number[]): number {
  throw new Error("TODO");
}

/**
 * 2. 벡터의 길이: 각 숫자를 제곱해서 더한 뒤 제곱근 (피타고라스 정리와 같습니다)
 *
 * 예) norm([3, 4]) → 5
 * 힌트: 자기 자신과의 내적을 떠올려 보세요.
 */
export function norm(a: number[]): number {
  throw new Error("TODO");
}

/**
 * 3. 코사인 유사도: 두 벡터의 방향이 얼마나 비슷한지 (-1 ~ 1)
 *
 *   내적 / (a의 길이 × b의 길이)
 *
 * 길이가 0인 벡터가 있으면 0을 돌려줍니다.
 * 예) cosineSimilarity([1, 0], [5, 0]) → 1   (길이는 달라도 방향이 같음)
 *     cosineSimilarity([1, 0], [0, 1]) → 0   (직각)
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  throw new Error("TODO");
}

export interface Doc {
  text: string;
  vector: number[];
}

export interface Hit {
  text: string;
  score: number;
}

/**
 * 4. 의미 검색: 질문 벡터와 가장 비슷한 문서 k개를 점수가 높은 순서로
 *
 * docs 배열 자체의 순서는 바꾸지 마세요.
 */
export function search(query: number[], docs: Doc[], k: number): Hit[] {
  throw new Error("TODO");
}
