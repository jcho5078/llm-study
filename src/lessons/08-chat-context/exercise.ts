// 레슨 8 과제: 대화 기록 관리와 메모리 계산
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 8

import type { ChatMessage } from "../../lib/llm.js";

/**
 * 1. 한도에 맞게 오래된 대화 버리기
 *
 * messages의 토큰 합이 maxTokens 이하가 될 때까지 오래된 메시지부터 버린 새 배열을 돌려줍니다.
 *   - role이 "system"인 메시지는 항상 남깁니다. (모델의 역할과 규칙이 들어 있으므로)
 *   - 마지막 메시지는 항상 남깁니다. (지금 답해야 할 질문이므로)
 *   - 버린 뒤, system을 뺀 첫 메시지가 "assistant"면 그것도 버립니다. (질문 없는 답은 뜻이 통하지 않으므로)
 *
 * count(message)는 메시지 하나의 토큰 수를 알려주는 함수입니다.
 *
 * 예) 모든 메시지가 10토큰이고 한도가 40일 때
 *   [system, user1, assistant1, user2, assistant2, user3] → [system, user2, assistant2, user3]
 */
export function trimHistory(messages: ChatMessage[], maxTokens: number, count: (m: ChatMessage) => number): ChatMessage[] {
  throw new Error("TODO");
}

/**
 * 2. 대화 한 번 주고받기
 *
 * 순서:
 *   1) history 끝에 사용자 메시지를 붙인다
 *   2) trimHistory로 줄인 기록을 ask에 보내 답을 받는다
 *   3) "줄이기 전의" 전체 기록에 사용자 메시지와 답을 붙여 돌려준다
 *
 * 원래 history 배열은 바꾸지 마세요.
 * (전체 기록은 화면 표시나 저장에 쓰고, 모델에게는 줄인 것만 보냅니다.)
 */
export async function sendMessage(
  history: ChatMessage[],
  text: string,
  options: { ask: (messages: ChatMessage[]) => Promise<ChatMessage>; maxTokens: number; count: (m: ChatMessage) => number },
): Promise<ChatMessage[]> {
  throw new Error("TODO");
}

/**
 * 3. 모델 파일의 크기 (바이트)
 *
 * 파라미터 하나를 몇 비트로 저장하는지에 따라 달라집니다. 8비트 = 1바이트
 *
 * 예) modelBytes(3_000_000_000, 16) → 6_000_000_000  (30억 개를 16비트로 → 6GB)
 */
export function modelBytes(parameters: number, bitsPerParameter: number): number {
  throw new Error("TODO");
}

/**
 * 4. KV 캐시의 크기 (바이트)
 *
 * 모델은 앞 토큰들의 K와 V(레슨 7)를 다시 계산하지 않으려고 메모리에 보관합니다.
 *
 *   2(K와 V) × 층 수 × K/V 헤드 수 × 헤드 하나의 차원 × 컨텍스트 토큰 수 × 값 하나의 바이트
 */
export function kvCacheBytes(m: { layers: number; kvHeads: number; headDim: number; contextTokens: number; bytesPerValue: number }): number {
  throw new Error("TODO");
}
