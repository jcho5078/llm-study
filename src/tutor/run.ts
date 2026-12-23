// 대화형 교재 실행: npm run lesson <번호> [시작할 절 번호]
import { styleText } from "node:util";
import { findLesson, lessonModuleUrl } from "./lessons.js";
import { updateProgress } from "./progress.js";
import { closeInput, heading, pause, setNotesFile, type Section } from "./ui.js";

const [lessonArg, fromArg] = process.argv.slice(2);
const dir = findLesson(lessonArg);
const lesson = (await import(lessonModuleUrl(dir, "lesson.ts"))) as { title: string; sections: Section[] };
const { sections } = lesson;
const from = Math.min(Math.max(Number(fromArg ?? 1), 1), sections.length);

console.log(styleText(["bold", "cyan"], `\n레슨 ${dir.slice(0, 2)}. ${lesson.title}\n`));
sections.forEach((s, i) => console.log(`  ${i + 1}. ${s.title}${i + 1 === from && from > 1 ? "  ← 여기부터" : ""}`));
console.log(styleText("dim", `\n중간에 그만둬도 됩니다(Ctrl+C). 이어서 하려면: npm run lesson ${Number(dir.slice(0, 2))} <절 번호>`));
console.log(styleText("dim", `질문에 적은 답은 notes/${dir}.md 에 기록됩니다.\n`));
setNotesFile(dir, lesson.title);
await pause("Enter를 누르면 시작합니다");

for (let i = from - 1; i < sections.length; i++) {
  const section = sections[i]!;
  heading(`${i + 1}/${sections.length}. ${section.title}`);
  await section.run();
  if (i < sections.length - 1) await pause(`Enter: ${i + 2}절 "${sections[i + 1]!.title}"(으)로`);
}
updateProgress(dir, (p, today) => {
  p.lessonDone ??= today;
});
console.log(styleText("dim", "\n교재를 마쳤습니다. 진도 확인: npm run progress"));
closeInput();
