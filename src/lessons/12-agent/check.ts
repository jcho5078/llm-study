// 레슨 12 채점: npm run grade 12   (모델 없이 가짜 응답으로 채점합니다)
import { z } from "zod";
import type { ChatMessage, ToolCall } from "../../lib/llm.js";
import { expectEqual, expectTrue, type Check } from "../../tutor/check.js";
import { allowRecipients, runAgent, runTool } from "./exercise.js";
import type { Tool } from "./tools.js";

let sent = 0;
const tools: Tool[] = [
  { name: "double", description: "", parameters: z.object({ n: z.number() }), run: ({ n }) => String(n * 2) },
  { name: "broken", description: "", parameters: z.object({}), run: async () => { throw new Error("서버가 꺼짐"); } },
  { name: "send_email", description: "", parameters: z.object({ to: z.string() }), dangerous: true, run: () => (sent++, "보냄") },
];
const call = (name: string, args: Record<string, unknown> = {}): ToolCall => ({ function: { name, arguments: args } });
const yes = () => true;
const no = () => false;
const starts = (what: string, text: string, prefix: string) => expectTrue(`${what}\n  "${prefix}"로 시작해야 합니다\n  실제: ${text}`, text.startsWith(prefix));

export const checks: Check[] = [
  {
    name: "1. runTool: 성공",
    hint: "tools.find로 도구를 찾고, parameters.safeParse로 인자를 검사한 뒤 await tool.run(...)의 결과를 돌려줍니다.",
    run: async () => expectEqual("double(21)", await runTool(tools, call("double", { n: 21 }), no), "42"),
  },
  {
    name: "1. runTool: 없는 도구와 틀린 인자",
    hint: "오류 글에 도움이 되는 정보를 넣으세요. 없는 도구면 이름 목록, 인자 오류면 safeParse의 error.message.",
    run: async () => {
      const missing = await runTool(tools, call("fly"), yes);
      starts("없는 도구", missing, "오류: ");
      expectTrue("쓸 수 있는 도구 이름이 모두 있어야 합니다", tools.every((t) => missing.includes(t.name)));
      const bad = await runTool(tools, call("double", { n: "스물" }), yes);
      starts("틀린 인자", bad, "오류: ");
      expectTrue("어느 인자가 틀렸는지(n) 알려줘야 합니다", bad.slice(4).includes("n"));
    },
  },
  {
    name: "1. runTool: 실행 중 예외",
    hint: "run이 Promise를 돌려줄 수 있으므로 try 안에서 await 해야 예외를 잡을 수 있습니다.",
    run: async () => {
      const r = await runTool(tools, call("broken"), yes);
      starts("예외", r, "오류: ");
      expectTrue("예외의 message가 있어야 합니다", r.includes("서버가 꺼짐"));
    },
  },
  {
    name: "1. runTool: 위험한 도구의 승인",
    hint: "tool.dangerous일 때만 await approve(tool, args)를 부르고, false면 run을 부르지 않습니다.",
    run: async () => {
      sent = 0;
      starts("거부", await runTool(tools, call("send_email", { to: "a" }), no), "거부됨: ");
      expectEqual("거부했으면 실행하지 않음", sent, 0);
      expectEqual("비동기 승인도 기다림", (await runTool(tools, call("send_email", { to: "a" }), async () => false)).startsWith("거부됨: "), true);
      expectEqual("승인", await runTool(tools, call("send_email", { to: "a" }), yes), "보냄");
    },
  },
  {
    name: "2. runAgent: 도구를 쓰고 답하기",
    hint: "기록에는 user → assistant(도구 호출) → tool(결과) → assistant(답) 순서로 쌓여야 합니다.",
    run: async () => {
      const start: ChatMessage[] = [{ role: "user", content: "21의 두 배는?" }];
      const r = await runAgent({
        messages: start,
        tools,
        approve: no,
        maxSteps: 5,
        ask: async (m) => (m.at(-1)!.role === "tool" ? { role: "assistant", content: `답은 ${m.at(-1)!.content}` } : { role: "assistant", content: "", tool_calls: [call("double", { n: 21 })] }),
      });
      expectEqual("answer", r.answer, "답은 42");
      expectEqual("기록의 역할들", r.messages.map((m) => m.role), ["user", "assistant", "tool", "assistant"]);
      expectEqual("도구 결과 메시지", r.messages[2], { role: "tool", tool_name: "double", content: "42" });
      expectEqual("처음 배열은 그대로", start.length, 1);
    },
  },
  {
    name: "2. runAgent: 한 번에 여러 도구",
    hint: "tool_calls를 for...of로 모두 실행한 다음에 다시 ask를 부르세요.",
    run: async () => {
      const r = await runAgent({
        messages: [{ role: "user", content: "1과 2를 두 배로" }],
        tools,
        approve: no,
        maxSteps: 5,
        ask: async (m) => (m.at(-1)!.role === "tool" ? { role: "assistant", content: "끝", tool_calls: [] } : { role: "assistant", content: "", tool_calls: [call("double", { n: 1 }), call("double", { n: 2 })] }),
      });
      expectEqual("도구 결과들", r.messages.filter((m) => m.role === "tool").map((m) => m.content), ["2", "4"]);
      expectEqual("answer", r.answer, "끝");
    },
  },
  {
    name: "2. runAgent: 끝없이 도구만 부를 때",
    hint: "for문으로 maxSteps번만 돌고, 끝까지 답이 없으면 answer를 null로 돌려주세요.",
    run: async () => {
      let asked = 0;
      const r = await runAgent({ messages: [], tools, approve: no, maxSteps: 3, ask: async () => (asked++, { role: "assistant", content: "", tool_calls: [call("double", { n: 1 })] }) });
      expectEqual("[answer, 물어본 횟수]", [r.answer, asked], [null, 3]);
    },
  },
  {
    name: "3. allowRecipients: 허락한 주소만",
    hint: "부분 일치(includes 문자열 비교)는 속기 쉽습니다. 배열의 includes로 주소 전체가 같은지 보세요.",
    run: async () => {
      const approve = allowRecipients(["me@example.com"]);
      const email = tools[2]!;
      expectEqual("허락한 주소", await approve(email, { to: "me@example.com" }), true);
      expectEqual("모르는 주소", await approve(email, { to: "attacker@example.com" }), false);
      expectEqual("비슷한 주소", await approve(email, { to: "me@example.com.evil.com" }), false);
      expectEqual("다른 위험한 도구", await approve({ ...email, name: "delete_all" }, { to: "me@example.com" }), false);
    },
  },
];
