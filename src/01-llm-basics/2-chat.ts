// 1-2. 스트리밍 채팅과 "기억"의 정체   실행: npm run 1-2
//
// 모델은 이전 대화를 기억하지 못합니다.
// 매번 전체 대화(history)를 다시 보내기 때문에 기억하는 것처럼 보일 뿐입니다.
import * as readline from "node:readline/promises";
import { Ollama, type Message } from "ollama";
import { CHAT_MODEL, OLLAMA_URL } from "../lib/config.js";

const ollama = new Ollama({ host: OLLAMA_URL });
const history: Message[] = [
  { role: "system", content: "너는 친절한 프로그래밍 튜터야. 한국어로 짧고 정확하게 답해." },
];

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
console.log("대화를 시작하세요. (/history: 보내는 내용 보기, /exit: 종료)");
rl.setPrompt("\n나> ");
rl.prompt();

for await (const line of rl) {
  const input = line.trim();
  if (input === "/exit") break;
  if (input === "/history") {
    console.log(JSON.stringify(history, null, 2));
  } else if (input) {
    history.push({ role: "user", content: input });

    const stream = await ollama.chat({ model: CHAT_MODEL, messages: history, stream: true });
    let answer = "";
    let inputTokens = 0;
    process.stdout.write("AI> ");
    for await (const chunk of stream) {
      process.stdout.write(chunk.message.content);
      answer += chunk.message.content;
      if (chunk.done) inputTokens = chunk.prompt_eval_count ?? 0;
    }
    console.log(`\n(입력 토큰: ${inputTokens})`);

    history.push({ role: "assistant", content: answer });
  }
  rl.prompt();
}
rl.close();

// [실습]
// 1. 이름을 알려준 뒤 "내 이름이 뭐야?"라고 물어보세요.
// 2. 마지막 history.push(assistant)와 messages를 바꿔서 마지막 질문만 보내면 어떻게 되나요?
//    힌트: messages: history.slice(-1)
// 3. 대화가 길어질수록 입력 토큰은 어떻게 변하나요? 계속 커지면 무엇이 문제일까요?
