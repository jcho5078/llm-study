// 레슨 10 관찰 실습: npm run lab 10
import { chat, embed } from "../../lib/llm.js";
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { box } from "../../tutor/ui.js";
import { checks } from "./check.js";
import { loadDocs } from "./docs.js";
import * as ex from "./exercise.js";
import { openStore } from "./store.js";

const COLLECTION = "lesson10";

async function openIndexed() {
  const store = await openStore(COLLECTION);
  if ((await store.count()) === 0) throw new Error("저장된 조각이 없습니다. 먼저 실행하세요: npm run lab 10 index");
  return store;
}

export const labs: Lab[] = [
  {
    name: "norag",
    what: "모델이 모르는 회사 규정을 자료 없이 물어보기",
    defaultInput: "누리상사에서 쓰지 않은 연차는 며칠까지 이월할 수 있어?",
    run: async (question) => {
      box("모델에게 보낸 질문", question);
      box("답", (await chat([{ role: "user", content: question }])).message.content);
      console.log("맞는지 src/lessons/10-rag/docs/vacation.md 에서 확인해 보세요.\n");
    },
  },
  {
    name: "chunks",
    what: "두 가지 방법으로 자른 조각 비교하기: 고정 길이를 입력 (과제를 마친 뒤)",
    defaultInput: "80",
    run: async (input) => {
      if (!(await exercisePassed(10, checks))) return;
      const size = Number(input);
      if (!(size >= 20)) throw new Error("20 이상의 숫자를 입력하세요.");
      const doc = loadDocs().find((d) => d.file === "vacation.md")!;
      ex.splitFixed(doc.text, size, Math.floor(size / 5)).forEach((t, i) => box(`고정 길이 ${size}자, 조각 ${i + 1}`, t));
      ex.splitSections(doc).forEach((c) => box(`소제목 단위, ${c.id}`, c.text));
    },
  },
  {
    name: "index",
    what: "규정 문서를 조각내 Chroma에 저장하기 (과제를 마친 뒤)",
    defaultInput: "",
    run: async () => {
      if (!(await exercisePassed(10, checks))) return;
      const chunks = loadDocs().flatMap(ex.splitSections);
      const store = await openStore(COLLECTION, true);
      await ex.indexChunks(store, embed, chunks);
      box(`저장한 조각 ${await store.count()}개`, chunks.map((c) => c.id).join("\n"));
    },
  },
  {
    name: "search",
    what: "질문과 비슷한 조각 3개 찾기 (index를 한 뒤)",
    defaultInput: "안 쓴 휴가는 내년에 쓸 수 있나요?",
    run: async (question) => {
      if (!(await exercisePassed(10, checks))) return;
      const chunks = await ex.retrieve(await openIndexed(), embed, question, 3);
      box("질문", question);
      chunks.forEach((c, i) => box(`${i + 1}위  ${c.id}`, c.text));
    },
  },
  {
    name: "ask",
    what: "찾은 조각을 근거로 답하기 (index를 한 뒤)",
    defaultInput: "누리상사에서 쓰지 않은 연차는 며칠까지 이월할 수 있어?",
    run: async (question) => {
      if (!(await exercisePassed(10, checks))) return;
      const chunks = await ex.retrieve(await openIndexed(), embed, question, 3);
      const prompt = ex.buildPrompt(question, chunks);
      box("모델에게 보낸 글", prompt);
      const answer = (await chat([{ role: "user", content: prompt }])).message.content;
      box("답", answer);
      box("출처", ex.citedSources(answer, chunks).join("\n") || "(표시된 출처 없음)");
    },
  },
];
