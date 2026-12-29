// 레슨 8 관찰 실습: npm run lab 8
import { createInterface } from "node:readline/promises";
import { CHAT_MODEL, OLLAMA_URL } from "../../lib/config.js";
import { chat, type ChatMessage } from "../../lib/llm.js";
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { box } from "../../tutor/ui.js";
import { checks } from "./check.js";
import * as ex from "./exercise.js";

const show = (messages: ChatMessage[]) => messages.map((m) => `${m.role}: ${m.content}`).join("\n");
// 토큰 수를 매번 모델에게 묻지 않고 어림합니다. 실무에서는 토크나이저 라이브러리를 씁니다.
const roughTokens = (m: ChatMessage) => Math.ceil(m.content.length * 0.8) + 4;

export const labs: Lab[] = [
  {
    name: "memory",
    what: "대화 기록을 보낼 때와 안 보낼 때 비교하기",
    defaultInput: "내 이름은 민수이고 고양이를 키워.",
    run: async (fact) => {
      const question: ChatMessage = { role: "user", content: "나에 대해 아는 것을 한 문장으로 말해 줘." };
      const first: ChatMessage = { role: "user", content: fact };
      const reply = (await chat([first], { maxTokens: 60 })).message;
      for (const [label, messages] of [["(A) 새 질문만 보냄", [question]], ["(B) 앞의 대화까지 모두 보냄", [first, reply, question]]] as const) {
        const answer = await chat([...messages], { maxTokens: 100 });
        box(`${label} (입력 ${answer.promptTokens}토큰)`, show([...messages]));
        box("답", answer.message.content);
      }
    },
  },
  {
    name: "limit",
    what: "컨텍스트가 넘칠 때 앞부분이 사라지는지 보기: 컨텍스트 길이를 입력",
    defaultInput: "512",
    run: async (input) => {
      const numCtx = Number(input);
      if (!(numCtx >= 256)) throw new Error("256 이상의 숫자를 입력하세요.");
      const messages: ChatMessage[] = [
        { role: "user", content: "비밀 번호는 7391이야. 나중에 물어볼게." },
        { role: "assistant", content: "네, 기억하겠습니다." },
      ];
      for (let i = 1; i <= 12; i++) {
        messages.push({ role: "user", content: `메모 ${i}: 오늘은 날씨가 맑아서 공원을 걸었고, 돌아오는 길에 빵집에 들러 식빵과 우유를 샀다.` }, { role: "assistant", content: `메모 ${i}을 적어 두었습니다.` });
      }
      messages.push({ role: "user", content: "처음에 말한 비밀 번호가 뭐였지? 숫자만 답해. 모르면 모른다고 해." });
      box("보낸 대화", show(messages));
      for (const n of [numCtx, 4096]) {
        const { message, promptTokens } = await chat(messages, { numCtx: n, maxTokens: 60 });
        box(`컨텍스트 ${n}토큰일 때의 답 (모델이 실제로 읽은 입력 ${promptTokens}토큰)`, message.content);
      }
    },
  },
  {
    name: "chat",
    what: "내 sendMessage로 대화하기: 보낼 토큰 한도를 입력 (과제를 마친 뒤)",
    defaultInput: "200",
    run: async (input) => {
      if (!(await exercisePassed(8, checks))) return;
      const maxTokens = Number(input);
      if (!(maxTokens > 0)) throw new Error("한도를 숫자로 입력하세요.");
      let history: ChatMessage[] = [{ role: "system", content: "너는 친절한 도우미다. 두 문장 이내로 답한다." }];
      console.log(`한도 약 ${maxTokens}토큰. 처음에 이름을 알려주고, 길게 대화한 뒤 이름을 물어보세요. 끝내려면 빈 줄.\n`);
      const rl = createInterface({ input: process.stdin, output: process.stdout });
      rl.setPrompt("나> ");
      rl.prompt();
      for await (const line of rl) {
        if (!line.trim()) break;
        history = await ex.sendMessage(history, line, {
          maxTokens,
          count: roughTokens,
          ask: async (messages) => {
            console.log(`   (전체 ${history.length + 1}개 메시지 중 ${messages.length}개를 보냄)`);
            return (await chat(messages, { maxTokens: 150 })).message;
          },
        });
        console.log(`모델> ${history.at(-1)!.content}\n`);
        rl.prompt();
      }
      rl.close();
    },
  },
  {
    name: "size",
    what: "양자화와 컨텍스트 길이에 따른 메모리 계산하기 (과제를 마친 뒤)",
    defaultInput: CHAT_MODEL,
    run: async (model) => {
      if (!(await exercisePassed(8, checks))) return;
      const res = await fetch(`${OLLAMA_URL}/api/show`, { method: "POST", body: JSON.stringify({ model }) });
      if (!res.ok) throw new Error(`${model} 정보를 읽을 수 없습니다. ollama list 로 이름을 확인하세요.`);
      const { model_info: info, details } = (await res.json()) as { model_info: Record<string, unknown>; details: { quantization_level: string } };
      const get = (key: string) => Number(info[`${String(info["general.architecture"])}.${key}`]);
      const parameters = Number(info["general.parameter_count"]);
      const gb = (bytes: number) => `${(bytes / 1e9).toFixed(2)} GB`;

      console.log(`${model}: 파라미터 ${parameters.toLocaleString()}개\n`);
      console.table(Object.fromEntries([32, 16, 8, 4].map((bits) => [`${bits}비트`, { "계산한 크기": gb(ex.modelBytes(parameters, bits)) }])));
      const { models } = (await (await fetch(`${OLLAMA_URL}/api/tags`)).json()) as { models: { name: string; size: number }[] };
      const file = models.find((x) => x.name === model || x.name === `${model}:latest`);
      if (file) console.log(`실제 파일: ${gb(file.size)} (${details.quantization_level}) → 파라미터 하나에 평균 ${((file.size * 8) / parameters).toFixed(2)}비트\n`);

      const headDim = get("embedding_length") / get("attention.head_count");
      console.log("KV 캐시 (값 하나 2바이트)\n");
      console.table(
        Object.fromEntries(
          [2048, 8192, 32768].map((contextTokens) => [
            `${contextTokens.toLocaleString()}토큰`,
            { "계산한 크기": gb(ex.kvCacheBytes({ layers: get("block_count"), kvHeads: get("attention.head_count_kv"), headDim, contextTokens, bytesPerValue: 2 })) },
          ]),
        ),
      );
      console.log();
    },
  },
];
