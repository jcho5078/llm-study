// 레슨 9 과제: 모델의 답을 믿을 수 있는 데이터로 바꾸기
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 9
// 먼저 data.ts를 읽어 우리가 원하는 결과의 모양(InquirySchema)을 확인하세요.

import type { ChatMessage } from "../../lib/llm.js";
import { CATEGORIES, InquirySchema, type Inquiry } from "./data.js";

/**
 * 1. 프롬프트 쓰기
 *
 * 문의 text를 분류해 달라는 메시지 목록을 만듭니다. 정답은 하나가 아닙니다. 직접 실험하며 다듬으세요.
 *   - 첫 메시지는 system: 할 일, 각 필드(category, orderId, urgent)의 뜻, 고를 수 있는 값
 *   - 마지막 메시지는 user: 문의 내용을 그대로
 *   - 원하면 그 사이에 예시(user와 assistant 짝)를 넣을 수 있습니다. 단, GOLD의 문의를 예시로 쓰면 안 됩니다.
 */
export function buildMessages(text: string): ChatMessage[] {
  throw new Error("TODO");
}

export type ParseResult = { ok: true; value: Inquiry } | { ok: false; error: string };

/**
 * 2. 모델의 답 검증하기
 *
 * raw(모델이 쓴 글)를 JSON으로 읽고 InquirySchema로 검사합니다. 예외를 던지지 않습니다.
 *   - 성공: { ok: true, value }
 *   - 실패: { ok: false, error: 무엇이 잘못됐는지 }
 * 모델은 JSON을 ```json 과 ``` 으로 감싸기도 합니다. 그 경우도 읽을 수 있어야 합니다.
 */
export function parseInquiry(raw: string): ParseResult {
  throw new Error("TODO");
}

/**
 * 3. 실패하면 이유를 알려주고 다시 시키기
 *
 * ask(messages)로 답을 받아 parseInquiry로 검사합니다. 실패하면 대화 끝에
 *   assistant: 모델이 방금 한 답
 *   user: 무엇이 잘못됐는지(error 포함)와 다시 답하라는 요청
 * 을 붙여 다시 묻습니다. 최대 maxAttempts번 묻고, 끝까지 실패하면 마지막 실패 결과를 돌려줍니다.
 */
export async function askWithRetry(
  messages: ChatMessage[],
  ask: (messages: ChatMessage[]) => Promise<string>,
  maxAttempts: number,
): Promise<{ result: ParseResult; attempts: number }> {
  throw new Error("TODO");
}

/**
 * 4. 필드별 정확도
 *
 * predictions[i]와 answers[i]를 비교해, 필드마다 맞은 비율(0~1)을 구합니다.
 * 예측이 null(검증 실패)이면 모든 필드가 틀린 것입니다.
 *
 * 예) 2개 중 category는 2개, orderId는 1개, urgent는 0개 맞음 → { category: 1, orderId: 0.5, urgent: 0 }
 */
export function accuracy(predictions: (Inquiry | null)[], answers: Inquiry[]): Record<keyof Inquiry, number> {
  throw new Error("TODO");
}
