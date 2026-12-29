// 관찰 실습 실행: npm run lab <레슨 번호> [실습 이름] [입력]
import { styleText } from "node:util";
import { findLesson, lessonModuleUrl, requireFile } from "./lessons.js";
import { heading } from "./ui.js";

export interface Lab {
  name: string;
  /** 무엇을 관찰하는 실습인지 한 줄로 */
  what: string;
  /** 입력을 생략했을 때 쓰는 값. 입력이 없는 실습은 "" */
  defaultInput: string;
  run: (input: string) => Promise<void>;
}

const [lessonArg, name, ...rest] = process.argv.slice(2);
const dir = findLesson(lessonArg);
const n = Number(dir.slice(0, 2));
requireFile(dir, "lab.ts", "이 레슨에는 터미널 실습이 없습니다. Claude Code에서 진행하세요.");
const { labs } = (await import(lessonModuleUrl(dir, "lab.ts"))) as { labs: Lab[] };
const lab = labs.find((l) => l.name === name);

if (lab) {
  heading(`레슨 ${n} 실습 · ${lab.what}`);
  try {
    await lab.run(rest.join(" ") || lab.defaultInput);
  } catch (e) {
    console.log(styleText("red", `\n${(e as Error).message}\n`));
    process.exitCode = 1;
  }
} else {
  if (name) console.log(styleText("red", `\n"${name}" 실습이 없습니다.`));
  console.log(styleText("bold", `\n레슨 ${n} 실습 목록\n`));
  for (const l of labs) {
    console.log(`  ${l.what}`);
    console.log(styleText("cyan", `    npm run lab ${n} ${l.name}${l.defaultInput ? ` "${l.defaultInput}"` : ""}\n`));
  }
  console.log(styleText("dim", "따옴표 안의 글은 마음대로 바꿔 보세요. 결과가 궁금하면 Claude에게 물어보세요.\n"));
  if (name) process.exitCode = 1;
}
