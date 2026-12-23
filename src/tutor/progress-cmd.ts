// 진도 보기: npm run progress
// 종합 프로젝트 완료 처리: npm run progress -- --done 14  (Claude의 검토를 통과한 뒤)
import { existsSync, readdirSync } from "node:fs";
import { styleText } from "node:util";
import { LESSONS } from "./curriculum.js";
import { LESSONS_DIR } from "./lessons.js";
import { loadProgress, QUIZ_PASS_SCORE, updateProgress, type LessonProgress } from "./progress.js";

const args = process.argv.slice(2);
if (args[0] === "--done") {
  const lesson = LESSONS.find((l) => l.n === Number(args[1]));
  if (!lesson || lesson.part !== "종합") {
    console.log("--done 은 종합 프로젝트에만 씁니다. 다른 레슨은 교재, 과제, 퀴즈를 마치면 자동으로 기록됩니다.");
    console.log(`사용법: npm run progress -- --done ${LESSONS.find((l) => l.part === "종합")?.n}`);
    process.exit(1);
  }
  updateProgress(String(lesson.n).padStart(2, "0"), (p, today) => (p.projectDone ??= today));
  console.log(styleText("green", `레슨 ${lesson.n} "${lesson.title}"을 완료로 기록했습니다.`));
}

const progress = loadProgress();

/** 레슨을 마쳤는지: 종합 프로젝트는 완료 처리, 나머지는 퀴즈 통과로 판단합니다. */
const isDone = (l: (typeof LESSONS)[number], p: LessonProgress) => (l.part === "종합" ? !!p.projectDone : !!p.quizPassed);
const built = existsSync(LESSONS_DIR) ? readdirSync(LESSONS_DIR).map((d) => Number(d.slice(0, 2))) : [];

const mark = (done: unknown) => (done ? styleText("green", "✔") : styleText("dim", "·"));

console.log(styleText("bold", "\n레슨  교재 과제 퀴즈  주제"));
let part = "";
for (const l of LESSONS) {
  if (l.part !== part) {
    part = l.part;
    console.log(styleText("cyan", `\n[${part}]`));
  }
  const p = progress[String(l.n)] ?? {};
  if (l.part === "종합") {
    const status = p.projectDone ? styleText("green", `완료 (${p.projectDone})`) : styleText("dim", "과제·퀴즈 없음, 완료 기준은 CURRICULUM.md");
    console.log(` ${String(l.n).padStart(2)}    ${mark(p.lessonDone)}    ${styleText("dim", "-")}    ${styleText("dim", "- ")}  ${l.title}  ${status}`);
    continue;
  }
  const optional = l.part === "선택" ? styleText("dim", "  (선택, 건너뛰어도 됨)") : "";
  const quiz = p.quizBest === undefined ? styleText("dim", "  · ") : p.quizPassed ? styleText("green", String(p.quizBest).padStart(3) + " ") : styleText("yellow", String(p.quizBest).padStart(3) + " ");
  const status = built.includes(l.n) ? "" : styleText("dim", "  (아직 만들지 않음)");
  console.log(` ${String(l.n).padStart(2)}    ${mark(p.lessonDone)}    ${mark(p.exercisePassed)}  ${quiz}  ${l.title}${optional}${status}`);
}

// 선택 레슨은 "다음 할 일"에서 건너뜁니다. (원하면 언제든 npm run lesson 13)
const next = LESSONS.find((l) => l.part !== "선택" && !isDone(l, progress[String(l.n)] ?? {}));
console.log(styleText("dim", `\n퀴즈는 ${QUIZ_PASS_SCORE}점 이상이면 통과입니다.`));
if (next) {
  const p = progress[String(next.n)] ?? {};
  const cmd = next.part === "종합" ? "CURRICULUM.md의 완료 기준을 채우고 Claude에게 검토 요청" : !p.lessonDone ? `npm run lesson ${next.n}` : !p.exercisePassed ? `npm run grade ${next.n}` : `npm run quiz ${next.n}`;
  console.log(styleText("bold", `다음 할 일: 레슨 ${next.n} "${next.title}" → ${built.includes(next.n) || next.part === "종합" ? cmd : "Claude에게 레슨을 만들어 달라고 요청"}\n`));
} else {
  console.log(styleText("bold", "모든 레슨을 마쳤습니다. 수고하셨습니다!\n"));
}
