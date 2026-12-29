// 레슨 3 채점: npm run grade 3
import { expectAllClose, expectEqual, type Check } from "../../tutor/check.js";
import { applyTemperature, sampleIndex, softmax, topK, topP } from "./exercise.js";

export const checks: Check[] = [
  {
    name: "1. softmax: 점수를 확률로",
    hint: "각 점수에 Math.exp를 씌우고, 그 합으로 나눕니다.",
    run: () => {
      expectAllClose("softmax([0, 0])", softmax([0, 0]), [0.5, 0.5]);
      expectAllClose("softmax([1, 2, 3])", softmax([1, 2, 3]), [0.09003057, 0.24472847, 0.66524096]);
    },
  },
  {
    name: "1. softmax: 아주 큰 점수",
    hint: "Math.max(...logits)를 먼저 구해 모든 점수에서 빼세요. 분자와 분모에 같은 수를 곱한 셈이라 결과는 같습니다.",
    run: () => expectAllClose("softmax([1000, 1001])", softmax([1000, 1001]), [0.26894142, 0.73105858]),
  },
  {
    name: "2. applyTemperature",
    hint: "각 점수를 temperature로 나눈 새 배열을 돌려줍니다.",
    run: () => expectAllClose("applyTemperature([1, 2], 0.5)", applyTemperature([1, 2], 0.5), [2, 4]),
  },
  {
    name: "3. topK: 큰 k개만 남기기",
    hint: "확률이 아니라 인덱스를 확률 순으로 정렬해 앞 k개를 고르세요. 그러면 원래 자리를 지키기 쉽습니다.",
    run: () => {
      expectAllClose("topK([0.5, 0.1, 0.3, 0.1], 2)", topK([0.5, 0.1, 0.3, 0.1], 2), [0.625, 0, 0.375, 0]);
      expectAllClose("k가 후보 수보다 크면 그대로", topK([0.4, 0.6], 10), [0.4, 0.6]);
    },
  },
  {
    name: "4. topP: 합이 p가 될 때까지 남기기",
    hint: "큰 것부터 '남긴다 → 누적값에 더한다 → p 이상이면 멈춘다' 순서로 하세요.",
    run: () => {
      expectAllClose("topP([0.2, 0.5, 0.3], 0.7)", topP([0.2, 0.5, 0.3], 0.7), [0, 0.625, 0.375]);
      expectAllClose("1위가 이미 p를 넘으면 1위만", topP([0.05, 0.9, 0.05], 0.5), [0, 1, 0]);
    },
  },
  {
    name: "5. sampleIndex: temperature 0",
    hint: "0으로 나누기 전에 따로 처리하세요. r과 상관없이 점수가 가장 큰 인덱스입니다.",
    run: () => {
      for (const r of [0, 0.5, 0.99]) expectEqual(`r = ${r}`, sampleIndex([1, 5, 3], { temperature: 0 }, r), 1);
    },
  },
  {
    name: "5. sampleIndex: 누적 확률로 뽑기",
    hint: "softmax([0, 0])은 [0.5, 0.5]입니다. r < 누적값이 되는 첫 인덱스를 고르세요.",
    run: () => {
      expectEqual("r = 0.4", sampleIndex([0, 0], { temperature: 1 }, 0.4), 0);
      expectEqual("r = 0.6", sampleIndex([0, 0], { temperature: 1 }, 0.6), 1);
    },
  },
  {
    name: "5. sampleIndex: top-k, top-p 적용",
    hint: "topK와 topP는 확률에 적용합니다. 옵션이 undefined일 때만 건너뛰세요.",
    run: () => {
      for (const r of [0, 0.5, 0.999]) {
        expectEqual(`topK 1, r = ${r}`, sampleIndex([1, 5, 3], { temperature: 1, topK: 1 }, r), 1);
        expectEqual(`topP 0.1, r = ${r}`, sampleIndex([1, 5, 3], { temperature: 1, topP: 0.1 }, r), 1);
      }
    },
  },
];
