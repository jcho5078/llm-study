// 레슨 2 과제: BPE 토크나이저 만들기
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 2
//
// BPE(Byte Pair Encoding)란?
//   글을 가장 작은 조각으로 쪼갠 뒤, "가장 자주 붙어 나오는 두 조각"을 하나로 합치는 일을 반복합니다.
//   자주 나오는 글자 묶음일수록 토큰 하나가 됩니다.
//   (실제 LLM은 바이트에서 시작하지만, 여기서는 보기 쉽게 글자에서 시작합니다.)

/** 합칠 두 조각. 예) ["공", "원"] */
export type Pair = [string, string];

/** Map의 키로 쓰기 위해 쌍을 문자열로 바꿉니다. 되돌릴 때는 fromKey를 쓰세요. (제공) */
export const toKey = (pair: Pair): string => JSON.stringify(pair);
export const fromKey = (key: string): Pair => JSON.parse(key) as Pair;

/**
 * 1. 이웃한 토큰 쌍의 횟수 세기
 *
 * 예) countPairs(["a", "b", "a", "b"])
 *   → { toKey(["a","b"]): 2, toKey(["b","a"]): 1 }
 */
export function countPairs(tokens: string[]): Map<string, number> {
  throw new Error("TODO");
}

/**
 * 2. 쌍 하나를 모두 합치기
 *
 * 왼쪽부터 읽으면서 pair와 같은 이웃을 만나면 하나로 합칩니다.
 * 이미 합친 토큰은 다시 쓰지 않습니다.
 *
 * 예) mergePair(["a", "b", "c", "a", "b"], ["a", "b"]) → ["ab", "c", "ab"]
 *     mergePair(["a", "a", "a"], ["a", "a"])           → ["aa", "a"]
 */
export function mergePair(tokens: string[], pair: Pair): string[] {
  throw new Error("TODO");
}

/**
 * 3. 학습: 합치기 규칙 목록 만들기
 *
 * text를 글자로 쪼갠 뒤 아래를 최대 maxMerges번 반복하고, 합친 쌍을 순서대로 돌려줍니다.
 *   가장 많이 나온 쌍 찾기 → 합치기 → 규칙 목록에 추가
 * 가장 많은 쌍도 1번뿐이면 멈춥니다. 횟수가 같으면 먼저 센 쌍을 고릅니다.
 *
 * 예) train("ababc", 10) → [["a", "b"]]
 */
export function train(text: string, maxMerges: number): Pair[] {
  throw new Error("TODO");
}

/**
 * 4. 토큰화: 배운 규칙으로 새 글 자르기
 *
 * text를 글자로 쪼갠 뒤, merges의 규칙을 배운 순서대로 적용합니다.
 *
 * 예) encode("abcab", [["a", "b"], ["ab", "c"]]) → ["abc", "ab"]
 */
export function encode(text: string, merges: Pair[]): string[] {
  throw new Error("TODO");
}
