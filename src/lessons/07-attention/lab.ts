// 레슨 7 관찰 실습: npm run lab 7
import { CHAT_MODEL, OLLAMA_URL } from "../../lib/config.js";
import { continueText } from "../../lib/llm.js";
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { box } from "../../tutor/ui.js";
import { checks } from "./check.js";
import * as ex from "./exercise.js";

// 손으로 만든 장난감 임베딩. 실제 모델은 이런 숫자를 학습으로 얻고, 차원도 수천 개입니다.
const FEATURES = ["과일", "탈것", "꾸밈"];
const WORDS: Record<string, number[]> = {
  배: [1, 1, 0],
  먹은: [2, 0, 1],
  맛있는: [2, 0, 1],
  탄: [0, 2, 1],
  빠른: [0, 2, 1],
  그: [0, 0, 1],
};

export const labs: Lab[] = [
  {
    name: "context",
    what: "멀리 떨어진 앞 단어가 이어질 글을 바꾸는지 보기 ( / 로 두 글을 나눠 입력)",
    defaultInput: "나는 시장에서 사과를 샀다. 집에 와서 그것을 / 나는 서점에서 소설책을 샀다. 집에 와서 그것을",
    run: async (input) => {
      for (const text of input.split(" / ")) {
        box("모델에게 주는 글", text);
        box("이어 쓴 글 (10토큰, 항상 1위 선택)", (await continueText(text, { steps: 10 })).text);
      }
    },
  },
  {
    name: "trace",
    what: `내 셀프 어텐션의 계산 과정 보기. 쓸 수 있는 단어: ${Object.keys(WORDS).join(", ")} (과제를 마친 뒤)`,
    defaultInput: "먹은 배",
    run: async (input) => {
      if (!(await exercisePassed(7, checks))) return;
      const words = input.split(/\s+/);
      const X = words.map((w) => {
        const v = WORDS[w];
        if (!v) throw new Error(`"${w}"은(는) 장난감 단어 목록에 없습니다. 쓸 수 있는 단어: ${Object.keys(WORDS).join(", ")}`);
        return v;
      });
      const identity = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      const table = (rows: number[][], columns: string[]) =>
        console.table(Object.fromEntries(rows.map((row, i) => [`${i + 1}. ${words[i]}`, Object.fromEntries(row.map((v, j) => [columns[j]!, Number(v.toFixed(2))]))])));
      const columns = words.map((w, i) => `${i + 1}. ${w}`);

      console.log("입력 X: 단어마다의 장난감 임베딩\n");
      table(X, FEATURES);
      console.log("\n점수: 각 줄의 단어가 각 칸의 단어와 맞는 정도 (Wq, Wk, Wv는 계산을 보기 쉽게 단위행렬)\n");
      const scores = ex.attentionScores(X, X);
      table(scores, columns);
      console.log("\n미래를 가린 점수\n");
      table(ex.maskFuture(scores), columns);
      const { weights, output } = ex.selfAttention(X, identity, identity, identity);
      console.log("\n가중치: 각 줄의 단어가 어디를 얼마나 참고하는지 (한 줄의 합은 1)\n");
      table(weights, columns);
      console.log("\n출력: 참고한 내용을 섞은 새 벡터. 입력 X와 비교해 보세요\n");
      table(output, FEATURES);
      console.log();
    },
  },
  {
    name: "model",
    what: "실제 모델의 구조 정보 읽기",
    defaultInput: CHAT_MODEL,
    run: async (model) => {
      const res = await fetch(`${OLLAMA_URL}/api/show`, { method: "POST", body: JSON.stringify({ model }) });
      if (!res.ok) throw new Error(`${model} 정보를 읽을 수 없습니다. ollama list 로 이름을 확인하세요.`);
      const { model_info: info, details } = (await res.json()) as { model_info: Record<string, unknown>; details: { quantization_level: string } };
      const arch = String(info["general.architecture"]);
      const get = (key: string) => Number(info[`${arch}.${key}`]);
      const heads = get("attention.head_count");
      console.table({
        "파라미터 수": Number(info["general.parameter_count"]).toLocaleString(),
        "층 수 (block_count)": get("block_count"),
        "임베딩 차원 (embedding_length)": get("embedding_length"),
        "어텐션 헤드 수 (head_count)": heads,
        "K, V 헤드 수 (head_count_kv)": get("attention.head_count_kv"),
        "헤드 하나의 차원": get("embedding_length") / heads,
        "피드포워드 차원 (feed_forward_length)": get("feed_forward_length"),
        "최대 컨텍스트 (context_length)": get("context_length").toLocaleString(),
        "양자화 (quantization)": details.quantization_level,
      });
    },
  },
];
