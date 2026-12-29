// Ollama를 부르는 도우미: 이어 쓰기, 채팅, 토큰 수, 임베딩
import { CHAT_MODEL, EMBED_MODEL, OLLAMA_URL } from "./config.js";

export interface Candidate {
  token: string;
  prob: number; // 0~1
}

export interface Step {
  chosen: string;
  /** 여러 토큰으로 쪼개진 글자를 하나로 합친 것이면 true */
  split: boolean;
  candidates: Candidate[];
}

interface RawLogprob {
  token: string;
  logprob: number;
  bytes?: number[];
  top_logprobs?: RawLogprob[];
}

async function post<T>(path: string, body: { model: string } & Record<string, unknown>): Promise<T> {
  const res = await fetch(`${OLLAMA_URL}${path}`, { method: "POST", body: JSON.stringify(body) }).catch(() => {
    throw new Error(`Ollama(${OLLAMA_URL})에 연결할 수 없습니다. Ollama가 켜져 있는지 확인하세요: npm run check`);
  });
  if (res.status === 404) throw new Error(`모델이 없습니다. 먼저 받으세요: ollama pull ${body.model}`);
  if (!res.ok) throw new Error(`Ollama 오류 ${res.status}: ${await res.text()}`);
  return (await res.json()) as T;
}

function decode(t: RawLogprob): string {
  return t.bytes ? Buffer.from(t.bytes).toString("utf8") : t.token;
}

function toStep(t: RawLogprob): Step {
  return {
    chosen: t.token,
    // 고른 글자는 온전한데 후보는 깨져 있으면, 여러 토큰이 모여 완성된 글자입니다.
    split: !t.token.includes("�") && !!t.top_logprobs?.[0]?.token.includes("�"),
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
  topK?: number; // 후보를 몇 개 받아올지 (최대 20)
  temperature?: number;
  /** Ollama의 다른 생성 설정 (top_k, top_p 등) */
  extra?: Record<string, number>;
}

/**
 * 글을 "그대로" 이어 쓰게 합니다. (raw 모드: 채팅 템플릿을 붙이지 않음)
 * 반환값의 steps[i]는 i번째로 생성한 토큰과, 그 자리의 후보 확률입니다.
 */
export async function continueText(prompt: string, { steps = 1, topK = 5, temperature = 0, extra = {} }: Options = {}) {
  const request = (n: number) =>
    post<{ response: string; logprobs?: RawLogprob[] }>("/api/generate", {
      model: CHAT_MODEL,
      prompt,
      raw: true,
      stream: false,
      logprobs: true,
      top_logprobs: topK,
      options: { num_predict: n, temperature, ...extra },
    });
  const data = await request(steps);
  if (data.logprobs?.length) return { text: data.response, steps: data.logprobs.map(toStep) };

  // 한글 한 글자가 여러 토큰으로 쪼개지면, 글자가 완성될 때까지 아무것도 오지 않습니다. 조금 더 생성해서 받습니다.
  const more = (await request(steps + 3)).logprobs?.map(toStep).slice(0, steps) ?? [];
  if (more.length === 0) throw new Error("모델이 이 글 뒤에 아무것도 쓰지 않고 끝냈습니다. 글을 조금 바꿔 보세요.");
  return { text: more.map((s) => s.chosen).join(""), steps: more };
}

/** 채팅 API로 질문하고, 답의 각 토큰과 후보 확률을 받아옵니다. */
export async function chatWithProbs(question: string, { steps = 10, topK = 5 }: Options = {}) {
  const data = await post<{ message: { content: string }; logprobs?: RawLogprob[] }>("/api/chat", {
    model: CHAT_MODEL,
    messages: [{ role: "user", content: question }],
    stream: false,
    logprobs: true,
    top_logprobs: topK,
    options: { num_predict: steps, temperature: 0 },
  });
  return { text: data.message.content, steps: (data.logprobs ?? []).map(toStep) };
}

export interface ToolCall {
  function: { name: string; arguments: Record<string, unknown> };
}

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  /** assistant가 도구를 부르겠다고 할 때 */
  tool_calls?: ToolCall[];
  /** role이 "tool"일 때: 어느 도구의 결과인지 */
  tool_name?: string;
}

export interface ChatOptions {
  temperature?: number;
  maxTokens?: number;
  /** 컨텍스트 길이. 생략하면 Ollama의 기본값 */
  numCtx?: number;
  /** 출력 형식을 강제할 JSON 스키마 */
  format?: unknown;
  /** 모델에게 알려줄 도구 목록 */
  tools?: unknown[];
}

/** 대화 기록을 보내고 답 하나를 받습니다. */
export async function chat(messages: ChatMessage[], { temperature = 0, maxTokens = 400, numCtx, format, tools }: ChatOptions = {}) {
  const data = await post<{ message: ChatMessage; prompt_eval_count?: number; eval_count?: number }>("/api/chat", {
    model: CHAT_MODEL,
    messages,
    stream: false,
    format,
    tools,
    options: { temperature, num_predict: maxTokens, num_ctx: numCtx },
  });
  return { message: data.message, promptTokens: data.prompt_eval_count ?? 0, outputTokens: data.eval_count ?? 0 };
}

/** 글이 모델의 토큰으로 몇 개인지 셉니다. (Ollama가 알려주는 입력 토큰 수) */
export async function countTokens(text: string): Promise<number> {
  const data = await post<{ prompt_eval_count?: number }>("/api/generate", {
    model: CHAT_MODEL,
    prompt: text,
    raw: true,
    stream: false,
    options: { num_predict: 1 },
  });
  return data.prompt_eval_count ?? 0;
}

/** 글들을 임베딩 벡터로 바꿉니다. */
export async function embed(texts: string[]): Promise<number[][]> {
  const data = await post<{ embeddings: number[][] }>("/api/embed", { model: EMBED_MODEL, input: texts });
  return data.embeddings;
}

/** 후보 목록을 bars()에 넣을 수 있는 모양으로 */
export function toBars(candidates: Candidate[]) {
  return candidates.map((c) => ({ label: showToken(c.token), prob: c.prob }));
}
