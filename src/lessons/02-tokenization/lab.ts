// 레슨 2 관찰 실습: npm run lab 2
import { chatWithProbs, countTokens, showToken } from "../../lib/llm.js";
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { box } from "../../tutor/ui.js";
import { CORPUS } from "../01-next-token/corpus.js";
import { checks } from "./check.js";
import * as ex from "./exercise.js";

const measure = async (text: string) => ({ 글: text, 글자: [...text].length, "UTF-8 바이트": Buffer.byteLength(text), 토큰: await countTokens(text) });

export const labs: Lab[] = [
  {
    name: "count",
    what: "글의 글자, 바이트, 토큰 수 비교하기 ( / 로 여러 글을 나눠 입력)",
    defaultInput: "안녕하세요 / hello / 오늘 날씨가 정말 좋네요 / The weather is really nice today",
    run: async (input) => {
      const rows = [];
      for (const text of input.split(" / ")) rows.push(await measure(text));
      console.table(rows);
    },
  },
  {
    name: "pieces",
    what: "모델이 글을 따라 쓰게 해서 토큰 조각 보기",
    defaultInput: "대한민국의 수도는 서울입니다",
    run: async (text) => {
      const prompt = `다음 글을 그대로 따라 써. 다른 말은 하지 마.\n\n${text}`;
      box("모델에게 보낸 질문", prompt);
      const { text: reply, steps } = await chatWithProbs(prompt, { steps: 100, topK: 1 });
      box("모델이 따라 쓴 글", reply);
      console.log(`조각 ${steps.length}개 (*는 한 글자가 여러 토큰으로 쪼개진 것)\n`);
      console.log("  " + steps.map((s) => showToken(s.chosen) + (s.split ? "*" : "")).join("  ") + "\n");
      console.log("참고: 모델이 '쓸 때' 고른 조각이라서, 같은 글을 '읽을 때' 나뉘는 모양과 조금 다를 수 있습니다.\n");
    },
  },
  {
    name: "cost",
    what: "글 하나를 매일 1만 번 보낼 때의 입력 비용 계산하기",
    defaultInput: "아래 문의를 읽고 배송, 환불, 제품, 기타 중 하나로 분류해 줘.",
    run: async (text) => {
      const PRICE = 1; // 달러 / 100만 토큰. 계산 연습용 가상의 단가입니다.
      const tokens = await countTokens(text);
      const daily = tokens * 10_000;
      box("보내는 글", text);
      console.log(`  입력 토큰                ${tokens}개 (qwen2.5 기준. 다른 회사 모델은 토큰 수가 다릅니다)`);
      console.log(`  하루 1만 번              ${daily.toLocaleString()} 토큰`);
      console.log(`  가상의 단가              100만 토큰에 $${PRICE}`);
      console.log(`  한 달(30일) 입력 비용    $${((daily * 30 * PRICE) / 1_000_000).toFixed(2)}\n`);
    },
  },
  {
    name: "mine",
    what: "내가 만든 BPE로 글 자르기 (과제를 마친 뒤)",
    defaultInput: "나는 공원에서 친구와 김밥을 먹었다.",
    run: async (text) => {
      if (!(await exercisePassed(2, checks))) return;
      const merges = ex.train(CORPUS, 100);
      console.log(`학습 데이터: 레슨 1의 일기 ${[...CORPUS].length}글자\n`);
      console.log("처음 배운 규칙 15개\n");
      console.log("  " + merges.slice(0, 15).map(([a, b]) => `${JSON.stringify(a)}+${JSON.stringify(b)}`).join("   ") + "\n");
      for (const n of [0, 20, 50, 100]) {
        const tokens = ex.encode(text, merges.slice(0, n));
        box(`규칙 ${Math.min(n, merges.length)}개 → 토큰 ${tokens.length}개`, tokens.map((t) => JSON.stringify(t)).join(" "));
      }
      console.log(`참고: 같은 글이 qwen2.5에서는 ${await countTokens(text)}토큰입니다.\n`);
    },
  },
];
