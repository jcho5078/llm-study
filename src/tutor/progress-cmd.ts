// 진도 보기: npm run progress
// 기록하기 (수업을 진행한 Claude가 실행)
//   npm run progress concept 1     개념 수업 완료
//   npm run progress quiz 1 85     퀴즈 점수
//   npm run progress project 14    종합 프로젝트 완료 (검토를 통과한 뒤)
import { styleText } from "node:util";
import { LESSONS } from "./curriculum.js";
import { loadProgress, QUIZ_PASS_SCORE, updateProgress, type LessonProgress } from "./progress.js";

const [action, lessonArg, scoreArg] = process.argv.slice(2);
if (action) {
  const lesson = LESSONS.find((l) => l.n === Number(lessonArg));
  const score = Number(scoreArg);
  const isProject = lesson?.part === "종합";
  const valid =
    lesson &&
    ((action === "concept" && !isProject) ||
      (action === "quiz" && !isProject && scoreArg !== undefined && score >= 0 && score <= 100) ||
      (action === "project" && isProject));
  if (!valid) {
    console.log("사용법: npm run progress [concept <레슨> | quiz <레슨> <점수 0~100> | project <종합 프로젝트 레슨>]");
    process.exit(1);
  }
  updateProgress(String(lesson.n).padStart(2, "0"), (p, today) => {
    if (action === "concept") p.conceptDone ??= today;
    if (action === "project") p.projectDone ??= today;
    if (action === "quiz") {
      p.quizBest = Math.max(p.quizBest ?? 0, score);
      if (score >= QUIZ_PASS_SCORE) p.quizPassed ??= today;
    }
  });
  console.log(styleText("green", `레슨 ${lesson.n} "${lesson.title}" 기록을 저장했습니다.`));
}

const progress = loadProgress();

/** 레슨을 마쳤는지: 종합 프로젝트는 완료 처리, 나머지는 퀴즈 통과로 판단합니다. */
const isDone = (l: (typeof LESSONS)[number], p: LessonProgress) => (l.part === "종합" ? !!p.projectDone : !!p.quizPassed);

const mark = (done: unknown) => (done ? styleText("green", "✔") : styleText("dim", "·"));

console.log(styleText("bold", "\n레슨  개념 과제 퀴즈  주제"));
let part = "";
for (const l of LESSONS) {
  if (l.part !== part) {
    part = l.part;
    console.log(styleText("cyan", `\n[${part}]`));
  }
  const p = progress[String(l.n)] ?? {};
  if (l.part === "종합") {
    const status = p.projectDone ? styleText("green", `완료 (${p.projectDone})`) : styleText("dim", "과제·퀴즈 없음");
    console.log(` ${String(l.n).padStart(2)}    ${mark(p.conceptDone)}    ${styleText("dim", "-")}    ${styleText("dim", "- ")}  ${l.title}  ${status}`);
    continue;
  }
  const optional = l.part === "선택" ? styleText("dim", "  (선택, 건너뛰어도 됨)") : "";
  const quiz = p.quizBest === undefined ? styleText("dim", "  · ") : p.quizPassed ? styleText("green", String(p.quizBest).padStart(3) + " ") : styleText("yellow", String(p.quizBest).padStart(3) + " ");
  console.log(` ${String(l.n).padStart(2)}    ${mark(p.conceptDone)}    ${mark(p.exercisePassed)}  ${quiz}  ${l.title}${optional}`);
}

// 선택 레슨은 "다음 할 일"에서 건너뜁니다.
const next = LESSONS.find((l) => l.part !== "선택" && !isDone(l, progress[String(l.n)] ?? {}));
console.log(styleText("dim", `\n퀴즈는 ${QUIZ_PASS_SCORE}점 이상이면 통과입니다.`));
if (next) {
  const p = progress[String(next.n)] ?? {};
  const cmd = !p.conceptDone ? `Claude Code에서 "레슨 ${next.n} 시작"` : !p.exercisePassed ? `npm run grade ${next.n}` : `Claude Code에서 "레슨 ${next.n} 퀴즈"`;
  console.log(styleText("bold", `다음 할 일: 레슨 ${next.n} "${next.title}" → ${cmd}\n`));
} else {
  console.log(styleText("bold", "모든 레슨을 마쳤습니다. 수고하셨습니다!\n"));
}
