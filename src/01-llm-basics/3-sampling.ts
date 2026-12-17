// 1-3. temperature: 다음 토큰을 고르는 방식   실행: npm run 1-3
//
// LLM은 다음에 올 토큰의 "확률 분포"를 계산하고, 그중 하나를 뽑습니다.
// temperature는 그 분포를 뾰족하게(낮음) 또는 평평하게(높음) 만듭니다.
import { Ollama } from "ollama";
import { CHAT_MODEL, OLLAMA_URL } from "../lib/config.js";

// (A) 원리: 점수(logit)를 확률로 바꾸는 softmax를 직접 구현
function softmax(logits: number[], temperature: number): number[] {
  const scaled = logits.map((x) => x / temperature);
  const max = Math.max(...scaled); // 오버플로 방지
  const exps = scaled.map((x) => Math.exp(x - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((x) => x / sum);
}

const words = ["맑다", "흐리다", "춥다", "보라색이다"];
const logits = [3.0, 2.0, 1.0, -1.0]; // 예시로 지어낸 점수
console.log('"오늘 날씨가 ___" 다음 단어의 확률');
for (const t of [0.2, 1.0, 2.0]) {
  const probs = softmax(logits, t);
  console.log(`  T=${t.toFixed(1)}  ` + words.map((w, i) => `${w} ${(probs[i]! * 100).toFixed(1)}%`).join("  "));
}

// (B) 실제 모델에서 확인
const ollama = new Ollama({ host: OLLAMA_URL });
const prompt = "새로 여는 동네 카페 이름을 하나만 지어줘. 이름만 출력해.";
for (const temperature of [0, 1.5]) {
  console.log(`\ntemperature=${temperature}`);
  for (let i = 0; i < 3; i++) {
    const r = await ollama.generate({
      model: CHAT_MODEL,
      prompt,
      options: { temperature, num_predict: 30 },
    });
    console.log(`  ${i + 1}) ${(r.response ?? "").trim()}`);
  }
}

// [실습]
// 1. 데이터 추출, 분류, 글쓰기에는 각각 어떤 temperature가 어울릴까요?
// 2. options에 seed: 42 를 넣고 temperature 1.5로 여러 번 실행하면 결과가 어떻게 되나요?
// 3. softmax에 temperature 0을 넣으면 왜 문제가 될까요? T=0은 실제로 무엇을 뜻할까요?
