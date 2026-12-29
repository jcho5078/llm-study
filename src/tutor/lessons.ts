import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const LESSONS_DIR = resolve("src/lessons");

/** "1" 또는 "01" → "01-next-token" 같은 레슨 폴더 이름 */
export function findLesson(arg: string | undefined): string {
  const dirs = readdirSync(LESSONS_DIR).filter((d) => /^\d\d-/.test(d)).sort();
  const dir = arg ? dirs.find((d) => d.startsWith(arg.padStart(2, "0") + "-")) : undefined;
  if (!dir) {
    console.log(arg ? `레슨 ${arg}을(를) 찾을 수 없습니다.` : "레슨 번호를 입력하세요.");
    console.log(`\n사용법: npm run lab 1   (있는 레슨: ${dirs.join(", ")})`);
    process.exit(1);
  }
  return dir;
}

export function lessonModuleUrl(dir: string, file: string): string {
  return pathToFileURL(join(LESSONS_DIR, dir, file)).href;
}

export function requireFile(dir: string, file: string, message: string) {
  if (existsSync(join(LESSONS_DIR, dir, file))) return;
  console.log(message);
  process.exit(1);
}
