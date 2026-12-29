// 레슨 2 채점: npm run grade 2
import { expectEqual, type Check } from "../../tutor/check.js";
import { countPairs, encode, mergePair, toKey, train } from "./exercise.js";

export const checks: Check[] = [
  {
    name: "1. countPairs: 이웃한 쌍 세기",
    hint: "레슨 1의 countBigrams와 비슷합니다. 글자 대신 토큰 배열을 돌고, 키는 toKey([앞, 뒤])로 만듭니다.",
    run: () => {
      expectEqual('countPairs(["a","b","a","b"])', countPairs(["a", "b", "a", "b"]), { [toKey(["a", "b"])]: 2, [toKey(["b", "a"])]: 1 });
      expectEqual('countPairs(["a"])', countPairs(["a"]), {});
    },
  },
  {
    name: "1. countPairs: 여러 글자 토큰 구분하기",
    hint: '["ab","c"]와 ["a","bc"]는 다른 쌍입니다. 그냥 이어 붙인 문자열을 키로 쓰면 섞입니다. toKey를 쓰세요.',
    run: () => expectEqual('countPairs(["ab","c","a","bc"]).size', countPairs(["ab", "c", "a", "bc"]).size, 3),
  },
  {
    name: "2. mergePair: 쌍 합치기",
    hint: "while로 인덱스를 직접 움직이세요. 합쳤으면 2칸, 아니면 1칸 갑니다.",
    run: () => {
      expectEqual("a,b,c,a,b에서 (a,b) 합치기", mergePair(["a", "b", "c", "a", "b"], ["a", "b"]), ["ab", "c", "ab"]);
      expectEqual("a,b,c에서 (b,c) 합치기", mergePair(["a", "b", "c"], ["b", "c"]), ["a", "bc"]);
    },
  },
  {
    name: "2. mergePair: 겹치는 쌍",
    hint: "합치는 데 쓴 토큰을 다음 비교에 다시 쓰면 안 됩니다. 합친 뒤에는 2칸을 건너뛰세요.",
    run: () => {
      expectEqual("a,a,a에서 (a,a) 합치기", mergePair(["a", "a", "a"], ["a", "a"]), ["aa", "a"]);
      expectEqual("a,a,a,a에서 (a,a) 합치기", mergePair(["a", "a", "a", "a"], ["a", "a"]), ["aa", "aa"]);
    },
  },
  {
    name: "3. train: 규칙 학습",
    hint: "매번 countPairs를 새로 세야 합니다. 합치고 나면 이웃이 달라지기 때문입니다. 최댓값을 찾을 때 >를 쓰면 먼저 센 쌍이 남습니다.",
    run: () => {
      expectEqual('train("ababc", 10)', train("ababc", 10), [["a", "b"]]);
      expectEqual('train("aaabdaaabac", 10)', train("aaabdaaabac", 10), [["a", "a"], ["aa", "a"], ["aaa", "b"]]);
    },
  },
  {
    name: "3. train: 멈추는 조건",
    hint: "maxMerges번을 채웠거나, 가장 많은 쌍의 횟수가 1이거나, 쌍이 없으면 멈춥니다.",
    run: () => {
      expectEqual('train("aaabdaaabac", 1)', train("aaabdaaabac", 1), [["a", "a"]]);
      expectEqual('train("abc", 10)', train("abc", 10), []);
      expectEqual('train("", 10)', train("", 10), []);
    },
  },
  {
    name: "4. encode: 배운 순서대로 적용",
    hint: "글자 배열에서 시작해 merges를 처음부터 하나씩 mergePair로 적용합니다. 새로 세거나 학습하지 않습니다.",
    run: () => {
      expectEqual('encode("abcab", ...)', encode("abcab", [["a", "b"], ["ab", "c"]]), ["abc", "ab"]);
      expectEqual("처음 보는 글자는 그대로", encode("xyz", [["a", "b"]]), ["x", "y", "z"]);
    },
  },
  {
    name: "4. encode: 이어 붙이면 원래 글",
    hint: "토큰을 모두 이어 붙이면 원래 글과 같아야 합니다. 빠지거나 겹친 토큰이 없는지 보세요.",
    run: () => {
      const text = "공원에는 사람이 많았다. 공원에서 만났다.";
      expectEqual("encode 결과를 이어 붙인 글", encode(text, train(text, 20)).join(""), text);
    },
  },
];
