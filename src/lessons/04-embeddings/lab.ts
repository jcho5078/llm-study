// 레슨 4 관찰 실습: npm run lab 4
import { EMBED_MODEL } from "../../lib/config.js";
import { embed } from "../../lib/llm.js";
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { box } from "../../tutor/ui.js";
import { checks } from "./check.js";
import * as ex from "./exercise.js";
import { FAQ } from "./faq.js";

export const labs: Lab[] = [
  {
    name: "vector",
    what: "글이 어떤 숫자들로 바뀌는지 보기 ( / 로 여러 글을 나눠 입력)",
    defaultInput: "강아지 / 개 / 자동차",
    run: async (input) => {
      const texts = input.split(" / ");
      const vectors = await embed(texts);
      console.log(`임베딩 모델 ${EMBED_MODEL}: 어떤 글이든 숫자 ${vectors[0]!.length}개로 바뀝니다. 앞의 8개만 표시합니다.\n`);
      texts.forEach((t, i) => box(t, vectors[i]!.slice(0, 8).map((x) => x.toFixed(3).padStart(6)).join("  ") + "  ..."));
    },
  },
  {
    name: "similar",
    what: "내 코사인 유사도로 글끼리 비교하기 (과제를 마친 뒤)",
    defaultInput: "강아지가 뛰어논다 / 개가 달린다 / 주가가 올랐다 / The dog is running",
    run: async (input) => {
      if (!(await exercisePassed(4, checks))) return;
      const texts = input.split(" / ");
      const vectors = await embed(texts);
      texts.forEach((t, i) => console.log(`  [${i + 1}] ${t}`));
      console.log("\n서로의 코사인 유사도\n");
      console.log("       " + texts.map((_, i) => `[${i + 1}]`.padStart(7)).join(""));
      vectors.forEach((a, i) => console.log(`  ${`[${i + 1}]`.padEnd(5)}` + vectors.map((b) => ex.cosineSimilarity(a, b).toFixed(2).padStart(7)).join("")));
      console.log();
    },
  },
  {
    name: "search",
    what: "내 의미 검색과 단어 검색 비교하기 (과제를 마친 뒤)",
    defaultInput: "물건이 깨져서 왔어요",
    run: async (question) => {
      if (!(await exercisePassed(4, checks))) return;
      const [query, ...vectors] = await embed([question, ...FAQ]);
      const hits = ex.search(query!, FAQ.map((text, i) => ({ text, vector: vectors[i]! })), 3);
      const words = question.split(/\s+/);
      const matched = FAQ.filter((text) => words.some((w) => text.includes(w)));
      box("질문", question);
      box("단어 검색: 질문의 단어가 그대로 들어 있는 도움말", matched.join("\n") || "(없음)");
      box("의미 검색: 코사인 유사도 상위 3개", hits.map((h) => `${h.score.toFixed(3)}  ${h.text}`).join("\n"));
    },
  },
];
