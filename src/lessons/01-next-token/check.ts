// 레슨 1 채점: npm run grade 1
import { expectClose, expectEqual, type Check } from "../../tutor/check.js";
import { countBigrams, generate, nextProbs, sample } from "./exercise.js";

export const checks: Check[] = [
  {
    name: "1. countBigrams: 예시 \"나는 나비\"",
    hint: "글자 배열을 i = 0부터 길이-2까지 돌면서 (chars[i], chars[i+1]) 쌍을 셉니다. 안쪽 Map이 없으면 먼저 만들어 넣으세요.",
    run: () => {
      expectEqual('countBigrams("나는 나비")', countBigrams("나는 나비"), {
        나: { 는: 1, 비: 1 },
        는: { " ": 1 },
        " ": { 나: 1 },
      });
    },
  },
  {
    name: "1. countBigrams: 같은 쌍이 여러 번 나올 때",
    hint: "이미 센 쌍이면 횟수에 1을 더합니다. (없으면 0으로 보고 1을 더하기)",
    run: () => {
      expectEqual('countBigrams("aaa")', countBigrams("aaa"), { a: { a: 2 } });
      expectEqual('countBigrams("a")', countBigrams("a"), {});
    },
  },
  {
    name: "2. nextProbs: 횟수를 확률로",
    hint: "prev의 안쪽 Map에서 횟수의 합을 구한 뒤, 각 횟수를 합으로 나눕니다.",
    run: () => {
      const probs = nextProbs(countBigrams("나는나비나비나비"), "나");
      expectClose('nextProbs(..., "나").get("는")', probs.get("는")!, 0.25);
      expectClose('nextProbs(..., "나").get("비")', probs.get("비")!, 0.75);
      expectEqual("확률의 개수", probs.size, 2);
    },
  },
  {
    name: "2. nextProbs: 처음 보는 글자",
    hint: "counts.get(prev)가 undefined이면 new Map()을 돌려주세요.",
    run: () => {
      expectEqual('nextProbs(..., "없는글자")', nextProbs(countBigrams("나는"), "없"), new Map());
    },
  },
  {
    name: "3. sample: 누적 확률로 고르기",
    hint: "누적값을 0에서 시작해 확률을 하나씩 더하고, r < 누적값 이 되는 순간의 글자를 돌려줍니다.",
    run: () => {
      const probs = new Map([
        ["가", 0.2],
        ["나", 0.5],
        ["다", 0.3],
      ]);
      for (const [r, want] of [[0, "가"], [0.19, "가"], [0.2, "나"], [0.69, "나"], [0.7, "다"], [0.999, "다"]] as const) {
        expectEqual(`sample(probs, ${r})`, sample(probs, r), want);
      }
    },
  },
  {
    name: "4. generate: 길이와 이어 붙이기",
    hint: "결과 문자열의 마지막 글자로 nextProbs → sample(probs, random()) → 이어 붙이기를 반복합니다.",
    run: () => {
      expectEqual('generate(countBigrams("abab"), "a", 5)', generate(countBigrams("abab"), "a", 5), "ababa");
      expectEqual('generate(countBigrams("abab"), "a", 1)', generate(countBigrams("abab"), "a", 1), "a");
    },
  },
  {
    name: "4. generate: 다음 글자가 없으면 멈추기",
    hint: "nextProbs의 결과가 비어 있으면(size === 0) 반복을 멈춥니다.",
    run: () => {
      expectEqual('generate(countBigrams("abc"), "a", 10)', generate(countBigrams("abc"), "a", 10), "abc");
    },
  },
  {
    name: "4. generate: random 함수 사용",
    hint: "Math.random()을 직접 부르지 말고, 인자로 받은 random()을 sample에 넘기세요.",
    run: () => {
      const counts = countBigrams("abacad");
      expectEqual("random이 항상 0이면 첫 후보만 선택", generate(counts, "a", 5, () => 0), "ababa");
      expectEqual("random이 항상 0.99이면 마지막 후보만 선택", generate(counts, "a", 3, () => 0.99), "ad");
    },
  },
];
