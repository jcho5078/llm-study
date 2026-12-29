// 레슨 5 관찰 실습: npm run lab 5
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { checks } from "./check.js";
import * as ex from "./exercise.js";

const DATA: ex.Example[] = [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 6 }];
// 이 데이터에서 손실을 w에 대해 정리하면 이런 포물선이 됩니다. (직접 전개해서 확인해 보세요)
const parabola = (w: number) => (14 / 3) * (w - 2) ** 2;

const number = (text: string) => {
  const n = Number(text);
  if (Number.isNaN(n)) throw new Error("숫자 하나를 입력하세요.");
  return n;
};

export const labs: Lab[] = [
  {
    name: "guess",
    what: "w를 직접 정해 보고 얼마나 틀렸는지 보기",
    defaultInput: "1.5",
    run: async (input) => {
      const w = number(input);
      console.log(`모델: 예측 = ${w} * x\n`);
      console.table(DATA.map(({ x, y }) => ({ x, "정답 y": y, 예측: w * x, 오차: w * x - y })));
      console.log(`손실(오차 제곱의 평균): ${parabola(w).toFixed(4)}   0에 가까울수록 잘 맞습니다.\n`);
    },
  },
  {
    name: "curve",
    what: "w를 바꿔 가며 손실이 그리는 곡선 보기",
    defaultInput: "",
    run: async () => {
      console.log("   w     손실");
      for (let w = -1; w <= 5.001; w += 0.5) {
        const l = parabola(w);
        console.log(`${w.toFixed(1).padStart(5)}  ${l.toFixed(2).padStart(6)}  ${"█".repeat(Math.round(l)) || "▏"}`);
      }
      console.log();
    },
  },
  {
    name: "descend",
    what: "내 경사하강법에 학습률을 넣어 w가 움직이는 과정 보기 (과제를 마친 뒤)",
    defaultInput: "0.05",
    run: async (input) => {
      if (!(await exercisePassed(5, checks))) return;
      const learningRate = number(input);
      const history = ex.train(DATA, { start: 0, learningRate, steps: 20 });
      console.log(`정답은 w = 2, 시작은 w = 0, 학습률 ${learningRate}\n`);
      console.log("단계          w           손실");
      history.forEach((w, i) => {
        if (i <= 10 || i % 5 === 0) console.log(`${String(i).padStart(3)}  ${w.toFixed(4).padStart(12)}  ${ex.loss(w, DATA).toFixed(4).padStart(14)}`);
      });
      console.log("\n학습률을 0.001, 0.2, 0.25로 바꿔 비교해 보세요.\n");
    },
  },
  {
    name: "line",
    what: "잡음이 섞인 데이터에서 w와 b를 함께 학습하기 (과제를 마친 뒤)",
    defaultInput: "0.05",
    run: async (input) => {
      if (!(await exercisePassed(5, checks))) return;
      const learningRate = number(input);
      const noise = [0.4, -0.3, 0.2, -0.5, 0.3, -0.1];
      const data = noise.map((n, x) => ({ x, y: 3 * x + 1 + n }));
      console.log("데이터: y = 3x + 1 에 작은 잡음을 더한 점 6개\n");
      console.table(data);
      for (const steps of [1, 10, 100, 1000]) {
        const { w, b } = ex.trainLine(data, { learningRate, steps });
        console.log(`  ${String(steps).padStart(4)}단계 뒤:  w = ${w.toFixed(3)}   b = ${b.toFixed(3)}`);
      }
      console.log();
    },
  },
];
