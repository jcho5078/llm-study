// 레슨 12 과제: 도구를 쓰는 에이전트 만들기
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 12
// 먼저 tools.ts를 읽어 어떤 도구가 있는지 확인하세요.
//
// 모델은 도구를 직접 실행하지 못합니다. "이 도구를 이 인자로 불러 달라"는 글을 쓸 뿐이고,
// 실행하고 결과를 돌려주는 것은 우리 프로그램입니다.

import type { ChatMessage, ToolCall } from "../../lib/llm.js";
import type { Tool } from "./tools.js";

/** 위험한 도구를 실행해도 되는지 정하는 함수 */
export type Approve = (tool: Tool, args: Record<string, unknown>) => boolean | Promise<boolean>;

/**
 * 1. 도구 호출 하나를 안전하게 실행하기
 *
 * 어떤 경우에도 예외를 던지지 않고 문자열을 돌려줍니다. 실패도 모델이 읽고 고칠 수 있게 글로 알려줍니다.
 *   - 없는 도구: "오류: "로 시작하고, 쓸 수 있는 도구 이름을 모두 알려준다
 *   - 인자가 tool.parameters(zod)와 맞지 않음: "오류: "로 시작하고, 무엇이 틀렸는지 알려준다
 *   - tool.dangerous가 true인데 approve가 false를 돌려줌: 실행하지 않고 "거부됨: "으로 시작하는 글
 *   - 실행 중 예외: "오류: "로 시작하고, 예외의 message를 알려준다
 *   - 성공: 도구의 결과 그대로
 * 위험하지 않은 도구에는 approve를 부르지 않습니다.
 */
export async function runTool(tools: Tool[], call: ToolCall, approve: Approve): Promise<string> {
  throw new Error("TODO");
}

export interface AgentResult {
  /** 마지막 답. maxSteps 안에 끝나지 않으면 null */
  answer: string | null;
  /** 도구 호출과 결과까지 모두 담긴 대화 기록 */
  messages: ChatMessage[];
}

/**
 * 2. 에이전트 루프
 *
 * 아래를 최대 maxSteps번 반복합니다.
 *   1) ask(messages)로 모델의 메시지를 받아 기록에 붙인다
 *   2) tool_calls가 없으면(또는 비어 있으면) 그 content가 최종 답이다. 끝낸다
 *   3) 있으면 호출마다 순서대로 runTool을 실행하고,
 *      { role: "tool", tool_name: 도구 이름, content: 결과 }를 기록에 붙인다
 *
 * 처음에 받은 messages 배열은 바꾸지 마세요.
 */
export async function runAgent(options: {
  messages: ChatMessage[];
  tools: Tool[];
  ask: (messages: ChatMessage[]) => Promise<ChatMessage>;
  approve: Approve;
  maxSteps: number;
}): Promise<AgentResult> {
  throw new Error("TODO");
}

/**
 * 3. 승인 규칙: 미리 허락한 주소로 보내는 메일만 허용하기
 *
 * 돌려준 Approve 함수는
 *   - send_email이고 args.to가 allowed에 정확히 있으면 true
 *   - 그 밖의 위험한 도구는 모두 false (모르는 것은 막는다)
 */
export function allowRecipients(allowed: string[]): Approve {
  throw new Error("TODO");
}
