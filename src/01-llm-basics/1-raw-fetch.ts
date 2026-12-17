// 1-1. LLM 호출의 정체: 그냥 HTTP 요청입니다.   실행: npm run 1-1
//
// 라이브러리 없이 fetch만으로 호출해서, 무엇이 오가는지 눈으로 확인합니다.
import { CHAT_MODEL, OLLAMA_URL } from "../lib/config.js";

const question = process.argv.slice(2).join(" ") || "대한민국의 수도는 어디야? 한 문장으로 답해줘.";

const res = await fetch(`${OLLAMA_URL}/api/chat`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: CHAT_MODEL,
    messages: [{ role: "user", content: question }],
    stream: false,
  }),
});
if (!res.ok) throw new Error(`Ollama 오류 ${res.status}: ${await res.text()}`);

const data = (await res.json()) as {
  message: { role: string; content: string };
  done_reason: string;
  prompt_eval_count?: number; // 입력 토큰 수
  eval_count: number; // 출력 토큰 수
  eval_duration: number; // 출력 생성 시간(나노초)
};

console.log("질문:", question);
console.log("답변:", data.message.content);
console.log("\n--- 통계 ---");
console.log("입력 토큰:", data.prompt_eval_count);
console.log("출력 토큰:", data.eval_count);
console.log("종료 이유:", data.done_reason); // stop = 스스로 끝냄, length = 길이 제한에 걸림
console.log("생성 속도:", (data.eval_count / (data.eval_duration / 1e9)).toFixed(1), "토큰/초");

// [실습]
// 1. npm run 1-1 -- "안녕" 으로 실행해 보세요. 두 글자인데 입력 토큰은 왜 더 많을까요?
// 2. 같은 뜻의 한국어 문장과 영어 문장의 입력 토큰 수를 비교해 보세요.
// 3. body에 options: { num_predict: 10 } 을 추가하면 종료 이유가 어떻게 바뀌나요?
