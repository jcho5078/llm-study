// 2-3. 검증과 재시도: 모델 출력을 믿지 않기   실행: npm run 2-3
//
// classifyInquiry()는 inquiry.ts에 있습니다. 이 파일보다 먼저 읽어 보세요.
// 흐름: 호출 → JSON.parse → zod 검증 → 실패하면 오류를 알려주고 재시도
import { CHAT_MODEL } from "../lib/config.js";
import { EMAILS } from "./emails.js";
import { classifyInquiry, InquirySchema } from "./inquiry.js";

// (A) 검증이 무엇을 잡는지 먼저 확인: "형식은 맞지만 규칙을 어긴" 가짜 출력
const fake = { category: "계정", urgency: "high", summary: "해킹 의심", needsHuman: false };
const check = InquirySchema.safeParse(fake);
console.log("가짜 출력 검증:", check.success ? "통과" : "실패");
if (!check.success) console.log(check.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n"));

// (B) 실제 분류
console.log(`\n모델: ${CHAT_MODEL}\n`);
let category = 0;
let urgency = 0;
let retried = 0;

for (const [i, email] of EMAILS.entries()) {
  try {
    const { result, attempts, errors } = await classifyInquiry(email.text);
    const okC = result.category === email.category;
    const okU = result.urgency === email.urgency;
    if (okC) category++;
    if (okU) urgency++;
    if (attempts > 1) retried++;

    console.log(
      `${String(i + 1).padStart(2)}. ${okC ? "O" : "X"} ${result.category}(정답 ${email.category})` +
        `  ${okU ? "O" : "X"} ${result.urgency}(정답 ${email.urgency})` +
        `  사람확인=${result.needsHuman}  시도 ${attempts}회`,
    );
    console.log(`    요약: ${result.summary}`);
    for (const err of errors) console.log(`    재시도 사유: ${err.replace(/\n/g, " ")}`);
  } catch (e) {
    console.log(`${String(i + 1).padStart(2)}. 실패: ${(e as Error).message}`);
  }
}

console.log(`\n카테고리 ${category}/${EMAILS.length}  긴급도 ${urgency}/${EMAILS.length}  재시도 발생 ${retried}건`);

// [실습]
// 1. inquiry.ts의 summary를 .max(15)로 바꿔 실행해 보세요. 재시도가 일어나나요? 요약은 어떻게 되나요?
// 2. 원래대로 되돌리고, summary 줄 끝의 .describe(...) 뒤에 다음을 붙여 실행해 보세요.
//      .refine((s) => !s.includes("문의"), "summary에 \"문의\"라는 단어를 쓰지 마라.")
//    이번에는 재시도가 일어납니다. 1번과 무엇이 다를까요?
//    (힌트: 이 규칙은 JSON Schema로 바뀌어 모델에게 전달되지 않습니다.)
// 3. 재시도 때 temperature를 0.7로 올리는 줄(inquiry.ts)을 0으로 바꾸면 2번 결과가 어떻게 달라지나요?
// 4. 긴급도는 카테고리보다 자주 틀립니다. 왜 그럴까요? 정답(emails.ts)은 항상 옳을까요?
// 5. 3번 모두 실패하면 운영 환경에서는 어떻게 처리해야 할까요? (예외? 기본값? 사람에게?)
