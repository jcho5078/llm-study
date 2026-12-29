// 레슨 13 관찰 실습: npm run lab 13
import { CHAT_MODEL, OLLAMA_URL } from "../../lib/config.js";
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { box } from "../../tutor/ui.js";
import { checks } from "./check.js";
import * as ex from "./exercise.js";

const BASE_MODEL = process.env.BASE_MODEL ?? "qwen2.5:0.5b-base";

export const labs: Lab[] = [
  {
    name: "base",
    what: `인스트럭션 튜닝을 하지 않은 base 모델과 채팅 모델 비교하기 (먼저: ollama pull ${BASE_MODEL})`,
    defaultInput: "대한민국의 수도는 어디야?",
    run: async (question) => {
      box("두 모델에게 준 글 (템플릿 없이 그대로)", question);
      for (const [label, model] of [["base 모델: 글을 이어 쓰기만 배움", BASE_MODEL], ["채팅 모델: 질문에 답하기까지 배움", CHAT_MODEL]] as const) {
        const res = await fetch(`${OLLAMA_URL}/api/generate`, {
          method: "POST",
          body: JSON.stringify({ model, prompt: question, raw: true, stream: false, options: { num_predict: 80, temperature: 0 } }),
        });
        if (res.status === 404) throw new Error(`모델이 없습니다. 먼저 받으세요: ollama pull ${model}`);
        if (!res.ok) throw new Error(`Ollama 오류 ${res.status}: ${await res.text()}`);
        box(`${label} (${model}, 최대 80토큰)`, ((await res.json()) as { response: string }).response);
      }
      console.log("주의: 두 모델은 크기도 다릅니다. 차이가 모두 튜닝 때문이라고 볼 수는 없습니다.\n");
    },
  },
  {
    name: "size",
    what: "LoRA로 학습할 파라미터가 얼마나 줄어드는지 계산하기: rank를 입력 (과제를 마친 뒤)",
    defaultInput: "16",
    run: async (input) => {
      if (!(await exercisePassed(13, checks))) return;
      const rank = Number(input);
      if (!(rank >= 1)) throw new Error("rank를 1 이상의 숫자로 입력하세요.");
      // qwen2.5:3b의 모양 (레슨 7의 npm run lab 7 model 로 확인한 값)
      const layers = 36, dim = 2048, ff = 11008, kv = 256;
      const shapes: [string, number, number][] = [["Wq", dim, dim], ["Wk", kv, dim], ["Wv", kv, dim], ["Wo", dim, dim], ["피드포워드 1", ff, dim], ["피드포워드 2", ff, dim], ["피드포워드 3", dim, ff]];
      let full = 0, lora = 0;
      console.table(
        Object.fromEntries(
          shapes.map(([name, rows, cols]) => {
            const l = ex.loraParameters(rows, cols, rank);
            full += rows * cols * layers;
            lora += l * layers;
            return [name, { "원래 크기": `${rows} × ${cols}`, "원래 파라미터": (rows * cols).toLocaleString(), LoRA: l.toLocaleString() }];
          }),
        ),
      );
      console.log(`\n${layers}층 전체: 원래 ${full.toLocaleString()}개 → LoRA(rank ${rank}) ${lora.toLocaleString()}개 (${((lora / full) * 100).toFixed(2)}%)\n`);
    },
  },
];
