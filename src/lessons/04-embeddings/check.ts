// 레슨 4 채점: npm run grade 4
import { expectClose, expectEqual, type Check } from "../../tutor/check.js";
import { cosineSimilarity, dot, norm, search } from "./exercise.js";

export const checks: Check[] = [
  {
    name: "1. dot: 내적",
    hint: "reduce로 a[i] * b[i]를 더해 가세요.",
    run: () => {
      expectClose("dot([1,2,3], [4,5,6])", dot([1, 2, 3], [4, 5, 6]), 32);
      expectClose("dot([1,0], [0,1])", dot([1, 0], [0, 1]), 0);
    },
  },
  {
    name: "2. norm: 벡터의 길이",
    hint: "Math.sqrt(dot(a, a))",
    run: () => expectClose("norm([3, 4])", norm([3, 4]), 5),
  },
  {
    name: "3. cosineSimilarity: 방향 비교",
    hint: "내적을 두 길이의 곱으로 나눕니다.",
    run: () => {
      expectClose("같은 방향, 다른 길이", cosineSimilarity([1, 2], [10, 20]), 1);
      expectClose("직각", cosineSimilarity([1, 0], [0, 3]), 0);
      expectClose("반대 방향", cosineSimilarity([1, 1], [-2, -2]), -1);
    },
  },
  {
    name: "3. cosineSimilarity: 길이가 0인 벡터",
    hint: "0으로 나누면 NaN이 됩니다. 나누기 전에 확인하세요.",
    run: () => expectEqual("cosineSimilarity([0,0], [1,1])", cosineSimilarity([0, 0], [1, 1]), 0),
  },
  {
    name: "4. search: 비슷한 순서로 k개",
    hint: "map으로 점수를 붙이고, 점수 내림차순으로 정렬한 뒤 앞에서 k개를 자르세요.",
    run: () => {
      const docs = [
        { text: "위", vector: [0, 1] },
        { text: "오른쪽", vector: [1, 0] },
        { text: "대각선", vector: [1, 1] },
      ];
      const hits = search([1, 0.1], docs, 2);
      expectEqual("결과의 글", hits.map((h) => h.text), ["오른쪽", "대각선"]);
      expectClose("첫 결과의 점수", hits[0]!.score, 0.9950371902, 1e-6);
      expectEqual("docs의 순서는 그대로", docs.map((d) => d.text), ["위", "오른쪽", "대각선"]);
    },
  },
];
