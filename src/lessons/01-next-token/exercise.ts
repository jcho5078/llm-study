// 레슨 1 과제: 가장 단순한 언어 모델(바이그램 모델) 만들기
//
// 아래 네 함수의 `throw new Error("TODO")`를 지우고 직접 구현하세요.
// 순서대로 하는 것을 권합니다. 채점: npm run grade 1
//
// 바이그램 모델이란?
//   "바로 앞 글자 하나"만 보고 다음 글자를 예측하는 모델입니다.
//   학습 데이터에서 "A 다음에 B가 몇 번 나왔는지"를 세어 두었다가,
//   그 횟수를 확률로 바꿔서 다음 글자를 뽑습니다.

/** counts.get("나")?.get("는") === 3 이면 "학습 데이터에서 '나' 다음에 '는'이 3번 나왔다"는 뜻 */
export type Counts = Map<string, Map<string, number>>;

/** probs.get("는") === 0.5 이면 "다음 글자가 '는'일 확률은 50%"라는 뜻 */
export type Probs = Map<string, number>;

/**
 * 1. 글자 쌍(바이그램) 세기
 *
 * text의 이웃한 두 글자 (앞, 뒤)를 모두 세어 Counts로 돌려줍니다.
 * 공백과 줄바꿈도 하나의 글자로 셉니다.
 *
 * 예) "나는 나비"
 *   '나'→'는' 1번, '는'→' ' 1번, ' '→'나' 1번, '나'→'비' 1번
 *   결과: { 나: { 는: 1, 비: 1 }, 는: { " ": 1 }, " ": { 나: 1 } }
 *   (마지막 글자 '비' 뒤에는 아무것도 없으므로 '비'로 시작하는 쌍은 없습니다.)
 *
 * 힌트: 문자열을 글자 배열로 바꿀 때는 [...text]를 쓰세요.
 */
export function countBigrams(text: string): Counts {
  throw new Error("TODO");
}

/**
 * 2. 횟수를 확률로 바꾸기
 *
 * prev 다음에 오는 글자들의 횟수를, 합이 1이 되는 확률로 바꿉니다.
 * prev가 학습 데이터에 없었으면 빈 Map을 돌려줍니다.
 *
 * 예) counts에 { 나: { 는: 1, 비: 3 } }가 있으면
 *   nextProbs(counts, "나") → { 는: 0.25, 비: 0.75 }
 */
export function nextProbs(counts: Counts, prev: string): Probs {
  throw new Error("TODO");
}

/**
 * 3. 확률에 따라 하나 뽑기
 *
 * r은 0 이상 1 미만의 난수입니다. (Math.random()의 결과)
 * probs에 들어 있는 순서대로 확률을 누적해서, r이 처음으로 누적값보다 작아지는 글자를 고릅니다.
 *
 * 예) probs = { 가: 0.2, 나: 0.5, 다: 0.3 }
 *     누적:      0.2     0.7     1.0
 *   r = 0.1  → "가"   (0.1 < 0.2)
 *   r = 0.5  → "나"   (0.2 ≤ 0.5 < 0.7)
 *   r = 0.95 → "다"
 *
 * 이렇게 하면 확률이 큰 글자일수록 자주 뽑힙니다. 왜 그런지 그림으로 그려 보세요.
 * (소수 오차로 끝까지 못 고르는 경우를 대비해, 마지막 글자를 기본값으로 돌려주세요.)
 */
export function sample(probs: Probs, r: number): string {
  throw new Error("TODO");
}

/**
 * 4. 글 생성하기
 *
 * start 글자로 시작해서, "마지막 글자 → nextProbs → sample → 이어 붙이기"를 반복합니다.
 * 결과 문자열이 length 글자가 되면 멈춥니다. (start도 길이에 포함)
 * 마지막 글자 다음에 올 글자가 없으면(확률이 비어 있으면) 그 자리에서 멈춥니다.
 *
 * random은 난수를 만드는 함수입니다. 채점할 때는 일정한 값을 넣어 결과를 확인합니다.
 *
 * 예) counts = countBigrams("abab"),  generate(counts, "a", 5) → "ababa"
 */
export function generate(counts: Counts, start: string, length: number, random: () => number = Math.random): string {
  throw new Error("TODO");
}
