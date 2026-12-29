// 과제 채점: npm run grade <번호>
import { styleText } from "node:util";
import type { Check } from "./check.js";
import { findLesson, lessonModuleUrl, requireFile } from "./lessons.js";
import { updateProgress } from "./progress.js";

const dir = findLesson(process.argv[2]);
requireFile(dir, "check.ts", "이 레슨에는 채점할 과제가 없습니다. 완료 기준은 CURRICULUM.md를 보세요.");
const { checks } = (await import(lessonModuleUrl(dir, "check.ts"))) as { checks: Check[] };

console.log(styleText("bold", `\n레슨 ${dir} 과제 채점\n`));
let passed = 0;
let firstFailure: Check | undefined;

for (const check of checks) {
  try {
    await check.run();
    passed++;
    console.log(styleText("green", "  ✔ ") + check.name);
  } catch (e) {
    const message = (e as Error).message;
    if (message === "TODO") {
      console.log(styleText("dim", "  · " + check.name + "  (아직 구현 전)"));
    } else {
      console.log(styleText("red", "  ✘ " + check.name));
      for (const line of message.split("\n")) console.log(styleText("red", "      " + line));
    }
    firstFailure ??= check;
  }
}

console.log(`\n${passed}/${checks.length} 통과`);
if (firstFailure) {
  console.log(styleText("yellow", `\n힌트 (${firstFailure.name}): ${firstFailure.hint}`));
  process.exitCode = 1;
} else {
  updateProgress(dir, (p, today) => {
    p.exercisePassed ??= today;
  });
  console.log(styleText(["green", "bold"], "\n모두 통과했습니다! Claude Code로 돌아가 '과제 통과했어'라고 말하세요."));
}
