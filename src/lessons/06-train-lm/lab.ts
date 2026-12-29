// 레슨 6 관찰 실습: npm run lab 6
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { bars, box } from "../../tutor/ui.js";
import { CORPUS } from "../01-next-token/corpus.js";
import { sampleIndex, softmax } from "../03-sampling/exercise.js";
import { checks } from "./check.js";
import { prepare } from "./data.js";
import * as ex from "./exercise.js";

const matmul = (A: number[][], B: number[][]) => A.map((row) => B[0]!.map((_, j) => row.reduce((sum, v, k) => sum + v * B[k]![j]!, 0)));
const transpose = (A: number[][]) => A[0]!.map((_, j) => A.map((row) => row[j]!));
const update = (A: number[][], G: number[][], rate: number) => A.map((row, i) => row.map((v, j) => v - rate * G[i]![j]!));

export const labs: Lab[] = [
  {
    name: "penalty",
    what: "정답에 준 확률에 따라 벌점(손실)이 얼마나 커지는지 보기",
    defaultInput: "",
    run: async () => {
      console.log("정답에 준 확률      벌점 -ln(확률)");
      for (const p of [1, 0.9, 0.5, 0.25, 0.1, 0.01, 0.001]) {
        const penalty = Math.abs(Math.log(p));
        console.log(`${(p * 100).toFixed(1).padStart(10)}%  ${penalty.toFixed(3).padStart(8)}  ${"█".repeat(Math.round(penalty * 4)) || "▏"}`);
      }
      console.log();
    },
  },
  {
    name: "curve",
    what: "내 모델을 학습시키며 손실 곡선 보기: 학습률을 입력 (과제를 마친 뒤)",
    defaultInput: "20",
    run: async (input) => {
      if (!(await exercisePassed(6, checks))) return;
      const learningRate = Number(input);
      if (!(learningRate > 0)) throw new Error("학습률은 0보다 큰 숫자로 입력하세요.");
      const { vocab, pairs } = prepare([...CORPUS]);
      console.log(`글자 ${vocab.length}종류 → 파라미터 ${(vocab.length ** 2).toLocaleString()}개, 학습할 쌍 ${pairs.length}개, 학습률 ${learningRate}\n`);
      console.log(`아무것도 모를 때의 손실: ln(${vocab.length}) = ${Math.log(vocab.length).toFixed(3)}\n`);
      const show = (step: number, W: number[][]) => {
        const l = ex.averageLoss(W, pairs);
        console.log(`${String(step).padStart(4)}단계  손실 ${l.toFixed(3)}  ${"█".repeat(Math.max(0, Math.round(l * 8)))}`);
      };
      ex.trainModel(pairs, vocab.length, { learningRate, steps: 300, onStep: (s, W) => [1, 5, 10, 20, 50, 100, 200, 300].includes(s) && show(s, W) });
      const totals = new Map<number, number>();
      const counts = new Map<string, number>();
      for (const [a, b] of pairs) {
        totals.set(a, (totals.get(a) ?? 0) + 1);
        counts.set(`${a},${b}`, (counts.get(`${a},${b}`) ?? 0) + 1);
      }
      const best = pairs.reduce((sum, [a, b]) => sum + Math.log(totals.get(a)! / counts.get(`${a},${b}`)!), 0) / pairs.length;
      console.log(`\n참고: 레슨 1처럼 직접 센 모델의 손실은 ${best.toFixed(3)}입니다. 바이그램 모델은 이보다 더 줄일 수 없습니다.\n`);
    },
  },
  {
    name: "write",
    what: "학습시킨 모델의 확률을 보고 글 만들기: 시작 글자를 입력 (과제를 마친 뒤)",
    defaultInput: "공",
    run: async (input) => {
      if (!(await exercisePassed(6, checks))) return;
      const { vocab, pairs } = prepare([...CORPUS]);
      const start = vocab.indexOf([...input][0]!);
      if (start < 0) throw new Error("학습 데이터(레슨 1의 corpus.ts)에 없는 글자입니다. 다른 글자로 해 보세요.");
      for (const steps of [0, 20, 1000]) {
        const W = ex.trainModel(pairs, vocab.length, { learningRate: 20, steps });
        const top = softmax(W[start]!).map((prob, i) => ({ label: JSON.stringify(vocab[i]), prob })).sort((a, b) => b.prob - a.prob);
        console.log(`${steps}단계 학습한 모델: ${JSON.stringify(vocab[start])} 다음 글자 상위 4개\n`);
        bars(top.slice(0, 4));
        let id = start;
        let text = vocab[id]!;
        for (let i = 0; i < 39; i++) text += vocab[(id = sampleIndex(W[id]!, { temperature: 1 }, Math.random()))]!;
        box("만든 글 40자", text);
      }
    },
  },
  {
    name: "embed",
    what: "학습하는 동안 단어의 벡터가 모이는 모습 보기 (과제를 마친 뒤)",
    defaultInput: "",
    run: async () => {
      if (!(await exercisePassed(6, checks))) return;
      const sentences = ["고양이 잔다", "고양이 달린다", "강아지 잔다", "강아지 달린다", "사과 달다", "사과 맛있다", "포도 달다", "포도 맛있다"];
      const { vocab } = prepare(sentences.flatMap((s) => s.split(" ")));
      const pairs = sentences.map((s) => s.split(" ").map((w) => vocab.indexOf(w)) as [number, number]);
      box("학습 데이터 (문장마다 앞 단어로 뒤 단어 맞히기)", sentences.join("\n"));

      // 단어마다 숫자 2개짜리 벡터 E를 두고, W = E × U로 점수를 만듭니다. E와 U를 함께 학습합니다.
      let seed = 7;
      const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.6;
      let E = vocab.map(() => [random(), random()]);
      let U = [vocab.map(random), vocab.map(random)];
      const show = (label: string) => {
        console.log(label);
        for (const word of ["고양이", "강아지", "사과", "포도"]) console.log(`  ${word.padEnd(4, "　")} [${E[vocab.indexOf(word)]!.map((v) => v.toFixed(2).padStart(6)).join(", ")}]`);
        console.log();
      };
      show("학습 전의 벡터 (무작위)");
      for (let step = 0; step < 2000; step++) {
        const G = ex.gradients(matmul(E, U), pairs); // 내가 만든 gradients
        const gradE = matmul(G, transpose(U));
        const gradU = matmul(transpose(E), G);
        E = update(E, gradE, 0.5);
        U = update(U, gradU, 0.5);
      }
      show("2000단계 학습한 뒤의 벡터");
      console.log("어느 단어끼리 가까워졌나요? 비슷하다고 알려준 적이 있는지 데이터를 다시 보세요.\n");
    },
  },
];
