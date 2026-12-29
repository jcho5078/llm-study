// 레슨 5 채점: npm run grade 5
import { expectAllClose, expectClose, expectEqual, type Check } from "../../tutor/check.js";
import { gradient, loss, numericalGradient, train, trainLine } from "./exercise.js";

const data = [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 6 }]; // y = 2x

export const checks: Check[] = [
  {
    name: "1. loss: 평균 제곱 오차",
    hint: "예제마다 오차 = w * x - y 를 구해 제곱하고, 합을 예제 수로 나눕니다.",
    run: () => {
      expectClose("w = 1일 때 (예제 2개)", loss(1, data.slice(0, 2)), 2.5);
      expectClose("w = 2이면 완벽하므로", loss(2, data), 0);
    },
  },
  {
    name: "2. numericalGradient: 기울기 재 보기",
    hint: "f를 두 번 부릅니다: w + h와 w - h에서. 차이를 2h로 나누세요.",
    run: () => {
      expectClose("f(w) = w², w = 3", numericalGradient((w) => w * w, 3), 6, 1e-4);
      expectClose("f(w) = 5 (평평함)", numericalGradient(() => 5, 1), 0, 1e-4);
    },
  },
  {
    name: "3. gradient: 공식으로 구하기",
    hint: "예제마다 2 * (w * x - y) * x 를 구해 평균 냅니다. 제곱은 이미 미분에서 사라졌습니다.",
    run: () => {
      expectClose("w = 1", gradient(1, data), -28 / 3, 1e-9);
      expectClose("w = 2 (정답)", gradient(2, data), 0);
      expectClose("수치 미분과 비교 (w = 5)", gradient(5, data), numericalGradient((w) => loss(w, data), 5), 1e-3);
    },
  },
  {
    name: "4. train: 한 걸음",
    hint: "history = [start]로 시작해, 마지막 값에서 학습률 * 기울기를 뺀 값을 추가하세요.",
    run: () => expectAllClose("start 0, 학습률 0.1, 1단계", train(data, { start: 0, learningRate: 0.1, steps: 1 }), [0, 28 / 15]),
  },
  {
    name: "4. train: 정답에 도착",
    hint: "부호를 확인하세요. 기울기를 더하면 손실이 커지는 쪽으로 갑니다.",
    run: () => {
      const history = train(data, { start: -5, learningRate: 0.05, steps: 100 });
      expectEqual("기록의 길이", history.length, 101);
      expectClose("마지막 w", history.at(-1)!, 2, 1e-6);
    },
  },
  {
    name: "5. trainLine: 파라미터 두 개",
    hint: "한 단계 안에서 w를 먼저 고치고 그 w로 b의 기울기를 구하면 안 됩니다. 기울기 두 개를 먼저 계산하세요.",
    run: () => {
      const one = trainLine([{ x: 1, y: 1 }], { learningRate: 0.1, steps: 1 });
      expectAllClose("한 단계 뒤의 [w, b]", [one.w, one.b], [0.2, 0.2]);
      const two = trainLine([{ x: 1, y: 1 }], { learningRate: 0.1, steps: 2 });
      expectAllClose("두 단계 뒤의 [w, b]", [two.w, two.b], [0.32, 0.32]);
      const line = trainLine([0, 1, 2, 3].map((x) => ({ x, y: 3 * x + 1 })), { learningRate: 0.05, steps: 2000 });
      expectAllClose("y = 3x + 1을 학습한 [w, b]", [line.w, line.b], [3, 1], 1e-3);
    },
  },
];
