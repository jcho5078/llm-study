// 2-2. 프로그램이 쓸 수 있는 출력: JSON   실행: npm run 2-2
//
// 같은 요청을 세 가지 방법으로 보내고, JSON.parse가 성공하는지 확인합니다.
//   1) 프롬프트로 "JSON으로 답해"라고 부탁만 하기
//   2) format: "json"     → 문법상 올바른 JSON만 생성하도록 강제
//   3) format: JSON Schema → 정해 둔 필드와 값만 생성하도록 강제
import { CHAT_MODEL } from "../lib/config.js";
import { EMAILS } from "./emails.js";
import { INQUIRY_JSON_SCHEMA, ollama } from "./inquiry.js";

const email = EMAILS[5]!.text; // 결제가 두 번 됐어요!! ...
const ask = `다음 고객 문의를 분석해서 JSON으로 답해줘.
필드: category(배송/환불/계정/기술/기타), urgency(low/medium/high), summary, needsHuman(true/false)

${email}`;

console.log("JSON Schema (모델에게 전달되는 형식):");
console.log(JSON.stringify(INQUIRY_JSON_SCHEMA, null, 2));

const ways: [string, "json" | object | undefined][] = [
  ["1) 부탁만 하기", undefined],
  ['2) format: "json"', "json"],
  ["3) format: JSON Schema", INQUIRY_JSON_SCHEMA],
];

for (const [name, format] of ways) {
  const res = await ollama.chat({
    model: CHAT_MODEL,
    messages: [{ role: "user", content: ask }],
    format,
    options: { temperature: 0 },
  });
  const raw = res.message.content;
  console.log(`\n=== ${name} ===\n${raw}`);
  try {
    const obj = JSON.parse(raw);
    console.log("→ JSON.parse 성공. 필드:", Object.keys(obj).join(", "));
  } catch (e) {
    console.log("→ JSON.parse 실패:", (e as Error).message);
  }
}

// [실습]
// 1. 1)번 출력에는 JSON 말고 무엇이 붙어 있나요? 정규식으로 잘라내는 방법은 왜 불안할까요?
// 2. 2)번과 3)번의 차이는 무엇인가요? 2)번에서 필드 이름이나 값이 달라질 수 있나요?
// 3. 3)번도 "형식"만 보장합니다. 형식은 맞지만 내용이 틀린 예를 생각해 보세요. (→ 2-3)
