// 레슨 6 채점: npm run grade 6
import { expectAllClose, expectClose, expectEqual, expectTrue, type Check } from "../../tutor/check.js";
import { softmax } from "../03-sampling/exercise.js";
import { prepare, zeros } from "./data.js";
import { averageLoss, crossEntropy, gradients, trainModel, trainStep } from "./exercise.js";

const { vocab, pairs } = prepare([..."나는나비나비나비"]); // 나→는 1번, 는→나 1번, 나→비 3번, 비→나 2번

export const checks: Check[] = [
  {
    name: "준비: 레슨 3의 softmax",
    hint: "레슨 3 과제를 먼저 마쳐야 합니다: npm run grade 3",
    run: () => expectAllClose("softmax([0, 0])", softmax([0, 0]), [0.5, 0.5]),
  },
  {
    name: "1. crossEntropy",
    hint: "-Math.log(probs[target])",
    run: () => {
      expectClose("정답 확률 0.5", crossEntropy([0.5, 0.5], 0), Math.LN2, 1e-9);
      expectClose("정답 확률 0.01", crossEntropy([0.99, 0.01], 1), 4.605170186, 1e-6);
    },
  },
  {
    name: "2. averageLoss: 아무것도 모르는 모델",
    hint: "W가 모두 0이면 모든 후보의 확률이 1/V이므로, 손실은 ln(V)가 되어야 합니다.",
    run: () => expectClose("0으로 채운 W의 손실", averageLoss(zeros(3, 3), pairs), Math.log(3), 1e-9),
  },
  {
    name: "3. gradients: 쌍 하나",
    hint: "zeros로 같은 크기의 표를 만들고, W[앞]에 해당하는 줄에만 확률을 더하고 정답 칸에서 1을 뺍니다.",
    run: () => {
      const g = gradients(zeros(2, 2), [[0, 1]]);
      expectAllClose("첫 줄", g[0]!, [0.5, -0.5]);
      expectAllClose("둘째 줄 (나온 적 없는 글자)", g[1]!, [0, 0]);
    },
  },
  {
    name: "3. gradients: 직접 잰 기울기와 비교",
    hint: "쌍의 수로 나눴는지, 같은 앞 글자가 여러 번 나올 때 더하고 있는지(덮어쓰지 않는지) 확인하세요.",
    run: () => {
      const W = [[0.1, -0.2, 0.3], [0.5, 0, -0.5], [0, 0.2, 0.1]];
      const g = gradients(W, pairs);
      const h = 1e-4;
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) {
          const moved = (d: number) => W.map((row, r) => row.map((v, c) => (r === i && c === j ? v + d : v)));
          expectClose(`W[${i}][${j}]의 기울기`, g[i]![j]!, (averageLoss(moved(h), pairs) - averageLoss(moved(-h), pairs)) / (2 * h), 1e-5);
        }
    },
  },
  {
    name: "4. trainStep: 한 단계",
    hint: "map을 두 번 써서 v - learningRate * g[i][j]인 새 표를 만드세요.",
    run: () => {
      const W = zeros(2, 2);
      const next = trainStep(W, [[0, 1]], 1);
      expectAllClose("고친 첫 줄", next[0]!, [-0.5, 0.5]);
      expectAllClose("원래 W는 그대로", W[0]!, [0, 0]);
    },
  },
  {
    name: "5. trainModel: 센 결과와 같아지기",
    hint: "W = trainStep(W, ...)로 매번 새 표를 받아 이어 가세요.",
    run: () => {
      const seen: number[] = [];
      const W = trainModel(pairs, vocab.length, { learningRate: 5, steps: 500, onStep: (s) => seen.push(s) });
      expectEqual("onStep을 부른 횟수", seen.length, 500);
      expectEqual("첫 단계 번호", seen[0], 1);
      const probs = softmax(W[vocab.indexOf("나")]!);
      expectClose("'나' 다음 '비'의 확률 (3/4)", probs[vocab.indexOf("비")]!, 0.75, 0.02);
      expectTrue("손실이 처음(ln 3)보다 줄어야 합니다", averageLoss(W, pairs) < Math.log(3) - 0.3);
    },
  },
];
