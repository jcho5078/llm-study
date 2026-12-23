// 레슨 끝 퀴즈: npm run quiz <번호>
import { appendFileSync } from "node:fs";
import { styleText } from "node:util";
import { findLesson, lessonModuleUrl } from "./lessons.js";
import { QUIZ_PASS_SCORE, updateProgress } from "./progress.js";
import type { QuizQuestion } from "./quiz-types.js";
import { closeInput, readAnswer, say } from "./ui.js";

const dir = findLesson(process.argv[2]);
const { questions } = (await import(lessonModuleUrl(dir, "quiz.ts"))) as { questions: QuizQuestion[] };

function normalize(s: string) {
  return s.replace(/[\s%"'.]/g, "").toLowerCase();
}

console.log(styleText("bold", `\n레슨 ${Number(dir.slice(0, 2))} 퀴즈 (${questions.length}문제, ${QUIZ_PASS_SCORE}점 이상 통과)\n`));
console.log(styleText("dim", "객관식은 번호를, 단답형은 답을 입력하세요.\n"));

let correct = 0;
const log: string[] = [];

for (const [i, q] of questions.entries()) {
  console.log(styleText("bold", `${i + 1}. ${q.question}`));
  q.choices?.forEach((c, j) => console.log(`   ${j + 1}) ${c}`));
  const answer = await readAnswer("  답> ");

  const ok = Array.isArray(q.answer)
    ? q.answer.some((a) => normalize(a) === normalize(answer))
    : Number(answer) === q.answer;
  if (ok) correct++;

  const right = Array.isArray(q.answer) ? q.answer[0]! : `${q.answer}) ${q.choices![q.answer - 1]}`;
  console.log(ok ? styleText("green", "  ✔ 정답") : styleText("red", `  ✘ 오답 (정답: ${right})`));
  say(styleText("dim", "  " + q.explain));
  log.push(`- ${ok ? "O" : "X"} ${i + 1}. 내 답: ${answer}`);
}

const score = Math.round((correct / questions.length) * 100);
const passed = score >= QUIZ_PASS_SCORE;
console.log(styleText("bold", `결과: ${correct}/${questions.length} (${score}점) `) +
  (passed ? styleText(["green", "bold"], "통과!") : styleText(["yellow", "bold"], `미통과. 틀린 부분을 교재에서 다시 보고 도전하세요: npm run lesson ${Number(dir.slice(0, 2))}`)));

updateProgress(dir, (p, today) => {
  p.quizBest = Math.max(p.quizBest ?? 0, score);
  if (passed) p.quizPassed ??= today;
});
appendFileSync(`notes/${dir}.md`, `\n## ${new Date().toLocaleString("ko-KR")} · 퀴즈 ${score}점\n\n${log.join("\n")}\n`);
closeInput();
