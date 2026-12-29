// 레슨 9 채점: npm run grade 9
import type { ChatMessage } from "../../lib/llm.js";
import { expectAllClose, expectEqual, expectTrue, type Check } from "../../tutor/check.js";
import { CATEGORIES, GOLD, type Inquiry } from "./data.js";
import { accuracy, askWithRetry, buildMessages, parseInquiry } from "./exercise.js";

const good: Inquiry = { category: "배송", orderId: "A1", urgent: false };
const goodText = JSON.stringify(good);

export const checks: Check[] = [
  {
    name: "1. buildMessages: 필요한 내용이 들어 있는지",
    hint: "system에 필드 이름 세 개와 카테고리 네 개를 모두 적으세요. CATEGORIES.join(\", \")을 쓰면 목록이 바뀌어도 안전합니다.",
    run: () => {
      const text = "아직 채점기만 아는 문의입니다.";
      const messages = buildMessages(text);
      expectEqual("첫 메시지의 역할", messages[0]?.role, "system");
      expectEqual("마지막 메시지의 역할", messages.at(-1)?.role, "user");
      expectTrue("마지막 메시지에 문의 내용이 있어야 합니다", messages.at(-1)!.content.includes(text));
      for (const word of ["category", "orderId", "urgent", ...CATEGORIES]) expectTrue(`system 메시지에 "${word}"에 대한 설명이 없습니다`, messages[0]!.content.includes(word));
    },
  },
  {
    name: "1. buildMessages: 정답 세트를 예시로 쓰지 않기",
    hint: "평가할 문제를 미리 보여주면 점수가 부풀려집니다. 예시는 새로 지어내세요.",
    run: () => {
      const all = buildMessages("질문").map((m) => m.content).join("\n");
      expectTrue("GOLD의 문의가 프롬프트에 들어 있습니다", !GOLD.some((g) => all.includes(g.text)));
    },
  },
  {
    name: "2. parseInquiry: 올바른 JSON",
    hint: "JSON.parse 한 결과를 InquirySchema.safeParse에 넣으세요. success이면 data를 씁니다.",
    run: () => {
      expectEqual("그냥 JSON", parseInquiry(goodText), { ok: true, value: good });
      expectEqual("```json 으로 감싼 JSON", parseInquiry("```json\n" + goodText + "\n```"), { ok: true, value: good });
    },
  },
  {
    name: "2. parseInquiry: 잘못된 답",
    hint: "JSON.parse는 예외를 던지므로 try/catch가 필요합니다. 모양이 틀린 경우는 safeParse의 error.message를 쓰세요.",
    run: () => {
      for (const [label, raw] of [["JSON이 아님", "배송 문의입니다."], ["없는 카테고리", '{"category":"칭찬","orderId":null,"urgent":false}'], ["빠진 필드", '{"category":"배송"}']] as const) {
        const r = parseInquiry(raw);
        expectEqual(`${label}: ok`, r.ok, false);
        expectTrue(`${label}: error에 이유가 있어야 합니다`, !r.ok && r.error.length > 0);
      }
    },
  },
  {
    name: "3. askWithRetry: 한 번에 성공",
    hint: "성공하면 바로 돌려줍니다. attempts는 물어본 횟수입니다.",
    run: async () => expectEqual("결과", await askWithRetry([{ role: "user", content: "문의" }], async () => goodText, 3), { result: { ok: true, value: good }, attempts: 1 }),
  },
  {
    name: "3. askWithRetry: 이유를 알려주고 다시 묻기",
    hint: "다시 물을 때 [...지금까지의 메시지, assistant의 답, user의 지적]을 보내세요. 지적에는 error 내용이 들어가야 합니다.",
    run: async () => {
      const calls: ChatMessage[][] = [];
      const original: ChatMessage[] = [{ role: "user", content: "문의" }];
      const r = await askWithRetry(original, async (m) => (calls.push([...m]), calls.length === 1 ? '{"category":"배송"}' : goodText), 3);
      expectEqual("attempts", r.attempts, 2);
      expectEqual("두 번째에 보낸 역할들", calls[1]!.map((m) => m.role), ["user", "assistant", "user"]);
      expectEqual("모델의 이전 답", calls[1]![1]!.content, '{"category":"배송"}');
      expectTrue("지적에 검증 오류가 들어 있어야 합니다 (빠진 필드 이름 orderId)", calls[1]![2]!.content.includes("orderId"));
      expectEqual("원래 배열은 그대로", original.length, 1);
    },
  },
  {
    name: "3. askWithRetry: 끝까지 실패",
    hint: "maxAttempts번 물었으면 멈추고 마지막 결과를 돌려줍니다. 한 번 더 묻고 있지 않은지 세어 보세요.",
    run: async () => {
      let n = 0;
      const r = await askWithRetry([{ role: "user", content: "문의" }], async () => (n++, "모르겠어요"), 3);
      expectEqual("물어본 횟수", n, 3);
      expectEqual("[ok, attempts]", [r.result.ok, r.attempts], [false, 3]);
    },
  },
  {
    name: "4. accuracy: 필드별 정확도",
    hint: "필드마다 (맞은 개수 / 전체 개수)를 구합니다. 예측이 null이면 predictions[i]?.[field]는 undefined입니다. orderId의 정답 null과 헷갈리지 않게 하세요.",
    run: () => {
      const answers: Inquiry[] = [good, { category: "기타", orderId: null, urgent: true }];
      const a = accuracy([good, { category: "기타", orderId: "X", urgent: false }], answers);
      expectAllClose("[category, orderId, urgent]", [a.category, a.orderId, a.urgent], [1, 0.5, 0.5]);
      const b = accuracy([null, null], answers);
      expectAllClose("모두 실패", [b.category, b.orderId, b.urgent], [0, 0, 0]);
    },
  },
];
