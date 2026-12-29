// 레슨 11 관찰 실습: npm run lab 11
import { chat, embed } from "../../lib/llm.js";
import { exercisePassed, type Check } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { box } from "../../tutor/ui.js";
import { checks as vectorChecks } from "../04-embeddings/check.js";
import { search } from "../04-embeddings/exercise.js";
import { checks as ragChecks } from "../10-rag/check.js";
import { loadDocs } from "../10-rag/docs.js";
import { buildPrompt, splitSections, type Chunk } from "../10-rag/exercise.js";
import { checks } from "./check.js";
import * as ex from "./exercise.js";
import { GOLD } from "./gold.js";

/** 레슨 4, 10, 11의 과제를 모두 쓰는 실습입니다. */
async function ready(): Promise<boolean> {
  for (const [n, list] of [[4, vectorChecks], [10, ragChecks], [11, checks]] as [number, Check[]][]) if (!(await exercisePassed(n, list))) return false;
  return true;
}

/** 조각이 18개뿐이라 Chroma 없이 레슨 4의 search로 전부 비교합니다. */
async function buildSearchers() {
  const chunks = loadDocs().flatMap(splitSections);
  const vectors = await embed(chunks.map((c) => c.text));
  const docs = chunks.map((c, i) => ({ text: c.text, vector: vectors[i]! }));
  const idOf = new Map(chunks.map((c) => [c.text, c.id]));
  const byVector = async (q: string) => search((await embed([q]))[0]!, docs, docs.length).map((h) => idOf.get(h.text)!);
  const byKeyword = async (q: string) => ex.keywordSearch(q, chunks);
  const hybrid = async (q: string) => ex.fuseRankings([await byVector(q), await byKeyword(q)]);
  const byId = new Map(chunks.map((c) => [c.id, c]));
  return { methods: { "의미 검색": byVector, "단어 검색": byKeyword, 하이브리드: hybrid }, byId };
}

export const labs: Lab[] = [
  {
    name: "one",
    what: "질문 하나를 세 가지 검색으로 찾아 비교하기 (과제를 마친 뒤)",
    defaultInput: "P2107 어떻게 해결해요?",
    run: async (question) => {
      if (!(await ready())) return;
      const { methods } = await buildSearchers();
      box("질문", question);
      for (const [name, find] of Object.entries(methods)) box(`${name} 상위 3개`, (await find(question)).slice(0, 3).map((id, i) => `${i + 1}위  ${id}`).join("\n") || "(없음)");
    },
  },
  {
    name: "retrieval",
    what: "정답 세트로 세 가지 검색의 점수 재기 (과제를 마친 뒤)",
    defaultInput: "",
    run: async () => {
      if (!(await ready())) return;
      const { methods } = await buildSearchers();
      const ranks: Record<string, Record<string, string>> = Object.fromEntries(GOLD.map((g) => [g.question, {}]));
      const summary: Record<string, Record<string, string>> = {};
      for (const [name, find] of Object.entries(methods)) {
        let r1 = 0, r3 = 0, mrr = 0;
        for (const g of GOLD) {
          const found = await find(g.question);
          const rank = found.findIndex((id) => g.relevant.includes(id)) + 1;
          ranks[g.question]![name] = rank ? `${rank}위` : "못 찾음";
          r1 += ex.recallAtK(found, g.relevant, 1);
          r3 += ex.recallAtK(found, g.relevant, 3);
          mrr += ex.reciprocalRank(found, g.relevant);
        }
        summary[name] = { "Recall@1": (r1 / GOLD.length).toFixed(2), "Recall@3": (r3 / GOLD.length).toFixed(2), MRR: (mrr / GOLD.length).toFixed(2) };
      }
      console.log("질문마다 정답 조각이 나온 순위\n");
      for (const g of GOLD) console.log(`  ${g.question}\n      ${Object.entries(ranks[g.question]!).map(([n, r]) => `${n} ${r}`).join("   ")}`);
      console.log(`\n전체 점수 (질문 ${GOLD.length}개, 1에 가까울수록 좋음)\n`);
      console.table(summary);
      console.log();
    },
  },
  {
    name: "answer",
    what: "답변을 규칙과 LLM 심판으로 각각 채점하기: 질문 수를 입력, 질문마다 10초 이상 걸림 (과제를 마친 뒤)",
    defaultInput: "4",
    run: async (input) => {
      if (!(await ready())) return;
      const n = Number(input);
      if (!(n >= 1)) throw new Error("질문 수를 숫자로 입력하세요.");
      const { methods, byId } = await buildSearchers();
      let rulePassed = 0, judgePassed = 0, agreed = 0;
      const questions = GOLD.slice(0, n);
      for (const g of questions) {
        const found = (await methods.하이브리드(g.question)).slice(0, 3).map((id) => byId.get(id)!) as Chunk[];
        const answer = (await chat([{ role: "user", content: buildPrompt(g.question, found) }], { maxTokens: 200 })).message.content;
        const reference = g.relevant.map((id) => byId.get(id)!.text).join("\n");
        const judgePrompt = `아래 [답]이 [근거]의 내용과 맞고 [질문]에 제대로 답하는지 판정해라.\n이유를 한 문장으로 쓰고, 마지막 줄에 "판정: 통과" 또는 "판정: 실패"라고만 써라.\n\n[질문]\n${g.question}\n\n[근거]\n${reference}\n\n[답]\n${answer}`;
        const verdict = (await chat([{ role: "user", content: judgePrompt }], { maxTokens: 200 })).message.content;
        const rule = ex.passesRule(answer, g.mustInclude);
        const judge = /판정:\s*통과/.test(verdict);
        rulePassed += +rule;
        judgePassed += +judge;
        agreed += +(rule === judge);
        box(`질문: ${g.question}`, `답\n  ${answer.replace(/\n/g, "\n  ")}\n\n규칙 채점: ${rule ? "통과" : "실패"} (필요한 말: ${g.mustInclude.join(", ")})\n\nLLM 심판\n  ${verdict.replace(/\n/g, "\n  ")}`);
      }
      console.log(`규칙 통과 ${rulePassed}/${questions.length}   심판 통과 ${judgePassed}/${questions.length}   둘의 의견이 같음 ${agreed}/${questions.length}\n`);
    },
  },
];
