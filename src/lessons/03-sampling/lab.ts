// 레슨 3 관찰 실습: npm run lab 3
import { chat, continueText, showToken } from "../../lib/llm.js";
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { bars, box } from "../../tutor/ui.js";
import { checks } from "./check.js";
import * as ex from "./exercise.js";

export const labs: Lab[] = [
  {
    name: "draw",
    what: "같은 글의 다음 토큰을 temperature별로 20번씩 뽑아 보기",
    defaultInput: "대한민국의 수도는",
    run: async (text) => {
      box("모델에게 주는 글", text);
      for (const temperature of [0, 0.5, 1, 2]) {
        const seen = new Map<string, number>();
        for (let i = 0; i < 20; i++) {
          // top_k, top_p를 끄고 temperature의 영향만 봅니다.
          const { steps } = await continueText(text, { temperature, topK: 1, extra: { top_k: 0, top_p: 1, seed: i + 1 } });
          const token = showToken(steps[0]!.chosen);
          seen.set(token, (seen.get(token) ?? 0) + 1);
        }
        const sorted = [...seen].sort((a, b) => b[1] - a[1]);
        console.log(`temperature ${temperature}: 서로 다른 토큰 ${seen.size}종류`);
        console.log("  " + sorted.map(([t, n]) => `${t} ${n}번`).join("  ") + "\n");
      }
    },
  },
  {
    name: "task",
    what: "같은 질문을 temperature 0과 1.2로 네 번씩 해 보기",
    defaultInput: "새로 여는 동네 빵집 이름을 하나만 지어 줘. 이름만 답해.",
    run: async (question) => {
      box("질문", question);
      for (const temperature of [0, 1.2]) {
        const answers: string[] = [];
        for (let i = 0; i < 4; i++) answers.push((await chat([{ role: "user", content: question }], { temperature, maxTokens: 80 })).message.content);
        box(`temperature ${temperature}`, answers.map((a, i) => `${i + 1}) ${a}`).join("\n"));
      }
    },
  },
  {
    name: "mine",
    what: "내 샘플러로 실제 후보에서 1000번 뽑기: temperature, top-k, top-p 순서로 입력 (과제를 마친 뒤)",
    defaultInput: "0.7 5 0.9",
    run: async (input) => {
      if (!(await exercisePassed(3, checks))) return;
      const [temperature, k, p] = input.split(/[\s,]+/).map(Number);
      if (temperature === undefined || Number.isNaN(temperature)) throw new Error('숫자로 입력하세요. 예: npm run lab 3 mine "0.7 5 0.9"');
      const text = "대한민국의 수도는";
      const { candidates } = (await continueText(text, { topK: 20 })).steps[0]!;
      // 로그 확률은 로짓과 상수만큼만 차이 나므로, softmax에 넣으면 같은 결과가 나옵니다.
      const logits = candidates.map((c) => Math.log(c.prob));
      const show = (probs: number[]) => bars(probs.map((prob, i) => ({ label: showToken(candidates[i]!.token), prob })).slice(0, 10));

      box("글", text);
      console.log("원래 확률 (상위 20개만 가지고 다시 계산, 10개 표시)\n");
      show(ex.softmax(logits));
      const counts = candidates.map(() => 0);
      for (let i = 0; i < 1000; i++) counts[ex.sampleIndex(logits, { temperature, topK: k, topP: p }, Math.random())]!++;
      console.log(`내 sampleIndex로 1000번 뽑은 비율 (temperature ${temperature}, top-k ${k ?? "없음"}, top-p ${p ?? "없음"})\n`);
      show(counts.map((c) => c / 1000));
    },
  },
];
