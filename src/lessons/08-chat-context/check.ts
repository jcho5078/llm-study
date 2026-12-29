// 레슨 8 채점: npm run grade 8
import type { ChatMessage } from "../../lib/llm.js";
import { expectEqual, type Check } from "../../tutor/check.js";
import { kvCacheBytes, modelBytes, sendMessage, trimHistory } from "./exercise.js";

const m = (role: ChatMessage["role"], content: string): ChatMessage => ({ role, content });
const talk = [m("system", "규칙"), m("user", "질문1"), m("assistant", "답1"), m("user", "질문2"), m("assistant", "답2"), m("user", "질문3")];
const ten = () => 10;
const names = (list: ChatMessage[]) => list.map((x) => x.content);

export const checks: Check[] = [
  {
    name: "1. trimHistory: 한도 안이면 그대로",
    hint: "먼저 토큰 합을 구하고, 한도 이하면 아무것도 버리지 않습니다.",
    run: () => expectEqual("한도 60", names(trimHistory(talk, 60, ten)), names(talk)),
  },
  {
    name: "1. trimHistory: 오래된 것부터 버리기",
    hint: "system과 나머지를 filter로 나눈 뒤, 나머지의 앞에서부터 버리면 쉽습니다. system의 토큰도 합에 넣으세요.",
    run: () => {
      expectEqual("한도 40", names(trimHistory(talk, 40, ten)), ["규칙", "질문2", "답2", "질문3"]);
      const lengths = [m("user", "아주아주 긴 옛날 질문"), m("assistant", "답"), m("user", "새 질문")];
      expectEqual("메시지마다 토큰 수가 다를 때", names(trimHistory(lengths, 8, (x) => x.content.length)), ["새 질문"]);
    },
  },
  {
    name: "1. trimHistory: 답으로 시작하지 않기",
    hint: "한도에 맞춘 뒤에 첫 메시지의 role이 assistant인지 한 번 더 확인하세요.",
    run: () => expectEqual("한도 30 (답2로 시작하면 안 됨)", names(trimHistory(talk, 30, ten)), ["규칙", "질문3"]),
  },
  {
    name: "1. trimHistory: 마지막 질문은 항상 남기기",
    hint: "버릴 수 있는 메시지가 1개보다 많을 때만 버리세요.",
    run: () => {
      expectEqual("한도 5", names(trimHistory(talk, 5, ten)), ["규칙", "질문3"]);
      expectEqual("원래 배열은 그대로", talk.length, 6);
    },
  },
  {
    name: "2. sendMessage: 줄여서 보내고 전체를 돌려주기",
    hint: "[...history, 사용자 메시지]를 변수에 담고, 그것을 줄인 것은 ask에, 그대로인 것은 결과에 쓰세요.",
    run: async () => {
      const history = talk.slice(0, 5);
      let sent: string[] = [];
      const result = await sendMessage(history, "질문3", {
        maxTokens: 40,
        count: ten,
        ask: async (messages) => {
          sent = names(messages);
          return m("assistant", "답3");
        },
      });
      expectEqual("모델에게 보낸 것", sent, ["규칙", "질문2", "답2", "질문3"]);
      expectEqual("돌려준 전체 기록", names(result), ["규칙", "질문1", "답1", "질문2", "답2", "질문3", "답3"]);
      expectEqual("원래 history의 길이", history.length, 5);
    },
  },
  {
    name: "3. modelBytes",
    hint: "파라미터 수 × 비트 ÷ 8",
    run: () => {
      expectEqual("30억 개, 16비트", modelBytes(3_000_000_000, 16), 6_000_000_000);
      expectEqual("30억 개, 4비트", modelBytes(3_000_000_000, 4), 1_500_000_000);
    },
  },
  {
    name: "4. kvCacheBytes",
    hint: "설명의 여섯 값을 모두 곱합니다. 맨 앞의 2를 빠뜨리지 마세요.",
    run: () => expectEqual("층 2, 헤드 2, 차원 4, 토큰 10, 2바이트", kvCacheBytes({ layers: 2, kvHeads: 2, headDim: 4, contextTokens: 10, bytesPerValue: 2 }), 640),
  },
];
