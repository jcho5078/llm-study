// 교재 엔진: 설명 출력, 멈춤, 예상/질문 받기, 학습 기록 저장
import { appendFileSync, mkdirSync } from "node:fs";
import * as readline from "node:readline";
import { styleText } from "node:util";

export interface Section {
  title: string;
  run: () => Promise<void>;
}

let notesFile: string | undefined;

// 입력 줄을 큐에 모아 두었다가 하나씩 꺼냅니다.
// (붙여넣기나 파이프로 여러 줄이 한꺼번에 들어와도 잃어버리지 않도록)
let rl: readline.Interface | undefined;
const queued: string[] = [];
let waiting: ((line: string) => void) | undefined;

function readLine(promptText: string): Promise<string> {
  if (!rl) {
    rl = readline.createInterface({ input: process.stdin });
    rl.on("line", (line) => {
      if (waiting) {
        const resolve = waiting;
        waiting = undefined;
        resolve(line);
      } else queued.push(line);
    });
    rl.on("close", () => {
      if (waiting) {
        console.log("\n입력이 끝나 교재를 종료합니다.");
        process.exit(0);
      }
    });
  }
  process.stdout.write(promptText);
  const next = queued.shift();
  if (next !== undefined) {
    if (!process.stdin.isTTY) process.stdout.write(next + "\n");
    return Promise.resolve(next);
  }
  return new Promise((resolve) => (waiting = resolve));
}

export function closeInput() {
  rl?.close();
}

/** 질문에 대한 답을 notes/<레슨>.md 에 남깁니다. (git으로 다른 PC와 공유, Claude가 확인) */
export function setNotesFile(lessonDir: string, lessonTitle: string) {
  mkdirSync("notes", { recursive: true });
  notesFile = `notes/${lessonDir}.md`;
  appendFileSync(notesFile, `\n## ${new Date().toLocaleString("ko-KR")} · ${lessonTitle}\n`);
}

function record(kind: string, question: string, answer: string) {
  if (notesFile) appendFileSync(notesFile, `\n**${kind}:** ${question}\n\n> ${answer}\n`);
}

/** 템플릿 문자열의 공통 들여쓰기를 없앱니다. */
function dedent(text: string): string {
  const lines = text.replace(/^\n/, "").replace(/\n\s*$/, "").split("\n");
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length));
  return lines.map((l) => l.slice(indent)).join("\n");
}

export function heading(text: string) {
  console.log("\n" + styleText(["bold", "cyan"], `━━━━ ${text} ━━━━`) + "\n");
}

/** 개념 설명. **굵게** 표시를 지원합니다. */
export function say(text: string) {
  console.log(dedent(text).replace(/\*\*(.+?)\*\*/g, (_, s: string) => styleText("bold", s)));
  console.log();
}

/** 프롬프트, 응답, 코드처럼 "있는 그대로" 보여줄 내용 */
export function box(label: string, content: string) {
  console.log(styleText("dim", `┌─ ${label}`));
  for (const line of dedent(content).split("\n")) console.log(styleText("dim", "│ ") + line);
  console.log(styleText("dim", "└─") + "\n");
}

/** 결과에서 꼭 봐야 할 점 */
export function point(text: string) {
  const [first, ...rest] = dedent(text).split("\n");
  console.log(styleText(["yellow", "bold"], "▶ 봐야 할 점: ") + styleText("yellow", first ?? ""));
  for (const line of rest) console.log(styleText("yellow", "  " + line));
  console.log();
}

/** 확률 막대그래프 */
/** 터미널에서 차지하는 칸 수 (한글 등 전각 문자는 2칸) */
function displayWidth(s: string): number {
  let w = 0;
  for (const ch of s) w += /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(ch) ? 2 : 1;
  return w;
}

export function bars(items: { label: string; prob: number }[], width = 30) {
  const labelWidth = Math.max(...items.map((i) => displayWidth(i.label)));
  for (const { label, prob } of items) {
    const bar = "█".repeat(Math.round(prob * width)) || "▏";
    const padded = label + " ".repeat(labelWidth - displayWidth(label));
    console.log(`  ${padded}  ${styleText("green", bar)} ${(prob * 100).toFixed(1)}%`);
  }
  console.log();
}

export async function pause(message = "Enter를 누르면 계속합니다") {
  await readLine(styleText("dim", `[${message}] `));
  console.log();
}

/** 비어 있지 않은 답 한 줄을 받습니다. */
export async function readAnswer(promptText: string): Promise<string> {
  for (;;) {
    const answer = (await readLine(styleText("bold", promptText))).trim();
    if (answer) return answer;
    console.log(styleText("dim", "  한 줄이라도 적어 보세요. 모르겠으면 '모름'도 괜찮습니다."));
  }
}

/** 결과를 보기 전에 예상하게 합니다. 예상과 결과를 비교하면 훨씬 오래 기억됩니다. */
export async function predict(question: string): Promise<string> {
  console.log(styleText(["magenta", "bold"], "? 예상해 보세요: ") + question);
  const answer = await readAnswer("  내 예상> ");
  record("예상", question, answer);
  console.log();
  return answer;
}

/** 생각할 질문. 답을 적은 뒤에 해설을 보여줍니다. */
export async function ask(question: string, explanation: string) {
  console.log(styleText(["magenta", "bold"], "? 질문: ") + dedent(question));
  const answer = await readAnswer("  내 답> ");
  record("질문", question, answer);
  console.log();
  console.log(styleText(["cyan", "bold"], "해설"));
  say(explanation);
}
