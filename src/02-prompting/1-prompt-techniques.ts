// 2-1. 프롬프트 기법 비교: 같은 모델, 다른 프롬프트   실행: npm run 2-1
//
// 세 가지 프롬프트로 10개 메일의 카테고리를 맞혀 보고 숫자로 비교합니다.
//   A. 한 줄 지시 (zero-shot)
//   B. 시스템 프롬프트: 역할 + 분류 기준 + 출력 규칙
//   C. B + 예시 (few-shot)
import type { Message } from "ollama";
import { CHAT_MODEL } from "../lib/config.js";
import { CATEGORIES, EMAILS } from "./emails.js";
import { ollama } from "./inquiry.js";

const LIST = CATEGORIES.join(", ");

const SYSTEM_B = `너는 쇼핑몰 고객 문의 분류기다.
분류 기준:
- 배송: 배송 일정, 배송지 변경, 미수령
- 환불: 환불, 반품, 교환, 중복 결제 취소
- 계정: 로그인, 비밀번호, 회원정보, 계정 보안
- 기술: 앱·웹 오류, 기능 고장
- 기타: 위에 해당하지 않는 모든 것
반드시 다음 중 하나의 단어만 출력하라: ${LIST}`;

const EXAMPLES: Message[] = [
  { role: "user", content: "교환 신청했는데 회수 기사님이 안 오셨어요." },
  { role: "assistant", content: "환불" },
  { role: "user", content: "다크 모드는 언제 지원되나요? 그냥 궁금해서요." },
  { role: "assistant", content: "기타" },
  { role: "user", content: "택배가 다른 집 앞에 놓였다고 떠요." },
  { role: "assistant", content: "배송" },
];

const strategies: Record<string, (email: string) => Message[]> = {
  "A. 한 줄 지시": (email) => [{ role: "user", content: `다음 문의를 분류해줘 (${LIST}).\n\n${email}` }],
  "B. 시스템 프롬프트": (email) => [
    { role: "system", content: SYSTEM_B },
    { role: "user", content: email },
  ],
  "C. B + few-shot": (email) => [{ role: "system", content: SYSTEM_B }, ...EXAMPLES, { role: "user", content: email }],
};

console.log(`모델: ${CHAT_MODEL}, 메일 ${EMAILS.length}개\n`);

for (const [name, build] of Object.entries(strategies)) {
  let formatOk = 0; // 카테고리 단어 "하나만" 출력했나 (프로그램이 바로 쓸 수 있나)
  let correct = 0; // 답에 정답 카테고리가 들어 있나 (뜻은 맞혔나)
  const wrong: string[] = [];

  for (const email of EMAILS) {
    const res = await ollama.chat({
      model: CHAT_MODEL,
      messages: build(email.text),
      options: { temperature: 0, num_predict: 40 },
    });
    const out = res.message.content.trim();
    if ((CATEGORIES as readonly string[]).includes(out)) formatOk++;
    if (out.includes(email.category)) correct++;
    else wrong.push(`    정답 ${email.category} / 출력 "${out.replace(/\s+/g, " ").slice(0, 40)}"`);
  }

  console.log(`${name}\n  형식 준수 ${formatOk}/${EMAILS.length}   정답 ${correct}/${EMAILS.length}`);
  if (wrong.length) console.log(wrong.join("\n"));
  console.log();
}

// [실습]
// 1. A의 출력은 어떤 모양인가요? 프로그램이 이 출력을 받아 쓰려면 무엇이 문제일까요?
// 2. SYSTEM_B의 분류 기준 줄을 지우고 다시 실행해 보세요. 어떤 메일이 틀리기 시작하나요?
// 3. 틀린 메일이 있다면, 그 메일을 바로잡는 예시를 EXAMPLES에 추가해 보세요.
//    단, emails.ts의 문장을 그대로 넣으면 안 되는 이유는 무엇일까요?
