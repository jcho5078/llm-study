// 레슨 9 관찰 실습: npm run lab 9
import { z } from "zod";
import { chat, type ChatMessage } from "../../lib/llm.js";
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { box } from "../../tutor/ui.js";
import { checks } from "./check.js";
import { CATEGORIES, GOLD, InquirySchema, type Inquiry } from "./data.js";
import * as ex from "./exercise.js";

const SCHEMA = z.toJSONSchema(InquirySchema);
/** 비교 기준으로 쓰는, 일부러 대충 쓴 프롬프트 */
const naive = (text: string): ChatMessage[] => [{ role: "user", content: `이 문의의 category, orderId, urgent를 JSON으로 알려줘: ${text}` }];

export const labs: Lab[] = [
  {
    name: "free",
    what: "대충 부탁하면 어떤 모양으로 답하는지 세 번 보기",
    defaultInput: "내일 선물해야 하는데 B2210이 아직 안 왔어요. 빨리 확인해 주세요!",
    run: async (text) => {
      const messages = naive(text);
      box("모델에게 보낸 글", messages[0]!.content);
      for (let i = 1; i <= 3; i++) box(`답 ${i} (temperature 0.8)`, (await chat(messages, { temperature: 0.8 })).message.content);
    },
  },
  {
    name: "schema",
    what: "같은 부탁에 JSON 스키마를 강제하면 어떻게 달라지는지 보기",
    defaultInput: "내일 선물해야 하는데 B2210이 아직 안 왔어요. 빨리 확인해 주세요!",
    run: async (text) => {
      const messages = naive(text);
      box("모델에게 보낸 글", messages[0]!.content);
      box("함께 보낸 스키마 (format)", JSON.stringify(SCHEMA, null, 2));
      for (let i = 1; i <= 3; i++) box(`답 ${i} (temperature 0.8)`, (await chat(messages, { temperature: 0.8, format: SCHEMA })).message.content);
      console.log(`고를 수 있는 category: ${CATEGORIES.join(", ")}. 모양이 맞는 것과 내용이 맞는 것은 다릅니다.\n`);
    },
  },
  {
    name: "eval",
    what: "대충 쓴 프롬프트와 내 프롬프트를 정답 세트로 비교하기, 3분쯤 걸림 (과제를 마친 뒤)",
    defaultInput: "",
    run: async () => {
      if (!(await exercisePassed(9, checks))) return;
      const answers = GOLD.map((g) => g.answer);
      const variants = [
        { name: "대충 쓴 프롬프트", build: naive, format: undefined, maxAttempts: 1 },
        { name: "대충 쓴 프롬프트 + 스키마", build: naive, format: SCHEMA, maxAttempts: 1 },
        { name: "내 프롬프트 + 스키마 + 재시도", build: ex.buildMessages, format: SCHEMA, maxAttempts: 2 },
      ];
      const table: Record<string, Record<string, string>> = {};
      for (const v of variants) {
        const predictions: (Inquiry | null)[] = [];
        const wrong: string[] = [];
        for (const { text, answer } of GOLD) {
          const { result } = await ex.askWithRetry(v.build(text), async (m) => (await chat(m, { format: v.format, maxTokens: 150 })).message.content, v.maxAttempts);
          predictions.push(result.ok ? result.value : null);
          if (!result.ok) wrong.push(`${text}\n   검증 실패: ${result.error.replace(/\s+/g, " ")}`);
          else if (JSON.stringify(result.value) !== JSON.stringify(answer)) wrong.push(`${text}\n   모델 ${JSON.stringify(result.value)}\n   정답 ${JSON.stringify(answer)}`);
        }
        const a = ex.accuracy(predictions, answers);
        const percent = (n: number) => `${Math.round(n * 100)}%`;
        table[v.name] = { "모양 통과": percent(predictions.filter(Boolean).length / GOLD.length), category: percent(a.category), orderId: percent(a.orderId), urgent: percent(a.urgent) };
        box(`${v.name}: 틀린 문의 ${wrong.length}개`, wrong.join("\n") || "(없음)");
      }
      console.table(table);
      console.log();
    },
  },
];
