// Ollama에서 "다음 토큰 후보와 확률"을 받아오는 도우미
import { CHAT_MODEL, OLLAMA_URL } from "./config.js";

export interface Candidate {
  token: string;
  prob: number; // 0~1
}

export interface Step {
  chosen: string;
  candidates: Candidate[];
}

interface RawLogprob {
  token: string;
  logprob: number;
  bytes?: number[];
  top_logprobs?: RawLogprob[];
}

function decode(t: RawLogprob): string {
  return t.bytes ? Buffer.from(t.bytes).toString("utf8") : t.token;
}

function toStep(t: RawLogprob): Step {
  return {
    chosen: decode(t),
    // logprob은 확률의 로그값입니다. exp()를 하면 확률(0~1)이 됩니다.
    candidates: (t.top_logprobs ?? []).map((c) => ({ token: decode(c), prob: Math.exp(c.logprob) })),
  };
}

/** 토큰을 눈에 보이게: 앞뒤 공백과 줄바꿈이 드러나도록 따옴표로 감쌉니다. */
export function showToken(token: string): string {
  if (token.includes("�")) return "(글자 조각)";
  return JSON.stringify(token);
}

interface Options {
  steps?: number; // 몇 토큰을 생성할지
  topK?: number; // 후보를 몇 개 받아올지
  temperature?: number;
}

/**
 * 글을 "그대로" 이어 쓰게 합니다. (raw 모드: 채팅 템플릿을 붙이지 않음)
 * 반환값의 steps[i]는 i번째로 생성한 토큰과, 그 자리의 후보 확률입니다.
 */
export async function continueText(prompt: string, { steps = 1, topK = 5, temperature = 0 }: Options = {}) {
  const res = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: "POST",
    body: JSON.stringify({
      model: CHAT_MODEL,
      prompt,
      raw: true,
      stream: false,
      logprobs: true,
      top_logprobs: topK,
      options: { num_predict: steps, temperature },
    }),
  });
  if (!res.ok) throw new Error(`Ollama 오류 ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { response: string; logprobs?: RawLogprob[] };
  return { text: data.response, steps: (data.logprobs ?? []).map(toStep) };
}

/** 채팅 API로 질문하고, 답의 각 토큰과 후보 확률을 받아옵니다. */
export async function chatWithProbs(question: string, { steps = 10, topK = 5 }: Options = {}) {
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages: [{ role: "user", content: question }],
      stream: false,
      logprobs: true,
      top_logprobs: topK,
      options: { num_predict: steps, temperature: 0 },
    }),
  });
  if (!res.ok) throw new Error(`Ollama 오류 ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { message: { content: string }; logprobs?: RawLogprob[] };
  return { text: data.message.content, steps: (data.logprobs ?? []).map(toStep) };
}

/** 후보 목록을 bars()에 넣을 수 있는 모양으로 */
export function toBars(candidates: Candidate[]) {
  return candidates.map((c) => ({ label: showToken(c.token), prob: c.prob }));
}
