// 레슨 7 채점: npm run grade 7
import { expectAllClose, expectEqual, type Check } from "../../tutor/check.js";
import { softmax } from "../03-sampling/exercise.js";
import { dot } from "../04-embeddings/exercise.js";
import { attentionScores, maskFuture, matmul, selfAttention } from "./exercise.js";

const I = [[1, 0], [0, 1]];

export const checks: Check[] = [
  {
    name: "준비: 레슨 3의 softmax",
    hint: "레슨 3 과제를 먼저 마쳐야 합니다. -Infinity가 섞여도 그 자리의 확률은 0이어야 합니다.",
    run: () => expectAllClose("softmax([0, 0, -Infinity])", softmax([0, 0, -Infinity]), [0.5, 0.5, 0]),
  },
  {
    name: "준비: 레슨 4의 dot",
    hint: "레슨 4 과제를 먼저 마쳐야 합니다: npm run grade 4",
    run: () => expectEqual("dot([1,2], [3,4])", dot([1, 2], [3, 4]), 11),
  },
  {
    name: "1. matmul: 행렬 곱",
    hint: "B의 j번째 열은 B.map((row) => row[j]!)로 꺼냅니다.",
    run: () => {
      expectEqual("[[1,2]] · [[3],[4]]", matmul([[1, 2]], [[3], [4]]), [[11]]);
      expectEqual("2×2 · 2×2", matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]]), [[19, 22], [43, 50]]);
      expectEqual("3×2 · 2×1", matmul([[1, 0], [0, 1], [1, 1]], [[2], [3]]), [[2], [3], [5]]);
    },
  },
  {
    name: "2. attentionScores: 맞는 정도",
    hint: "모든 (i, j)에 대해 내적을 구하고 Math.sqrt(K[0].length)로 나눕니다.",
    run: () => {
      const s = attentionScores([[1, 0, 0, 0], [0, 2, 0, 0]], [[4, 0, 0, 0], [0, 4, 0, 0]]);
      expectAllClose("첫 줄", s[0]!, [2, 0]);
      expectAllClose("둘째 줄", s[1]!, [0, 4]);
    },
  },
  {
    name: "3. maskFuture: 미래 가리기",
    hint: "j > i 인 칸만 -Infinity입니다. 자기 자신(j === i)은 볼 수 있습니다.",
    run: () => {
      const scores = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
      const masked = maskFuture(scores);
      const text = (m: number[][]) => m.map((row) => row.join(" ")).join(" / ");
      expectEqual("가린 결과", text(masked), "1 -Infinity -Infinity / 4 5 -Infinity / 7 8 9");
      expectEqual("원래 점수는 그대로", text(scores), "1 2 3 / 4 5 6 / 7 8 9");
    },
  },
  {
    name: "4. selfAttention: 가중치",
    hint: "점수 → maskFuture → 줄마다 softmax 순서입니다. 첫 토큰은 자기만 볼 수 있어 [1, 0]이 됩니다.",
    run: () => {
      const { weights } = selfAttention([[1, 0], [1, 0]], I, I, I);
      expectAllClose("첫 토큰", weights[0]!, [1, 0]);
      expectAllClose("둘째 토큰 (둘이 똑같으므로 반반)", weights[1]!, [0.5, 0.5]);
    },
  },
  {
    name: "4. selfAttention: 출력",
    hint: "출력은 weights와 V의 행렬 곱입니다. X가 아니라 V를 섞는지 확인하세요.",
    run: () => {
      const { output } = selfAttention([[1, 0], [1, 0]], I, I, [[2, 3], [0, 0]]);
      expectAllClose("둘째 토큰의 출력", output[1]!, [2, 3]);
      const r = selfAttention([[1, 0], [0, 1]], I, I, I);
      const e = Math.exp(1 / Math.SQRT2);
      expectAllClose("서로 다른 두 토큰의 출력", r.output[1]!, [1 / (1 + e), e / (1 + e)]);
    },
  },
  {
    name: "4. selfAttention: Wq와 Wk의 역할",
    hint: "점수에는 Q = X·Wq와 K = X·Wk를 써야 합니다. 두 행렬을 바꿔 넣지 않았는지 보세요.",
    run: () => {
      const { weights } = selfAttention([[1, 0], [0, 1]], [[0, 0], [20, 0]], I, I);
      expectAllClose("둘째 토큰이 첫 토큰을 찾는 경우", weights[1]!, [1, 0], 1e-4);
    },
  },
];
