// 실습 결과를 터미널에 보여주는 도우미
import { styleText } from "node:util";

export function heading(text: string) {
  console.log("\n" + styleText(["bold", "cyan"], `━━━━ ${text} ━━━━`) + "\n");
}

/** 프롬프트, 응답처럼 "있는 그대로" 보여줄 내용 */
export function box(label: string, content: string) {
  console.log(styleText("dim", `┌─ ${label}`));
  for (const line of content.split("\n")) console.log(styleText("dim", "│ ") + line);
  console.log(styleText("dim", "└─") + "\n");
}

/** 터미널에서 차지하는 칸 수 (한글 등 전각 문자는 2칸) */
function displayWidth(s: string): number {
  let w = 0;
  for (const ch of s) w += /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(ch) ? 2 : 1;
  return w;
}

/** 확률 막대그래프 */
export function bars(items: { label: string; prob: number }[], width = 30) {
  const labelWidth = Math.max(...items.map((i) => displayWidth(i.label)));
  for (const { label, prob } of items) {
    const bar = "█".repeat(Math.round(prob * width)) || "▏";
    const padded = label + " ".repeat(labelWidth - displayWidth(label));
    console.log(`  ${padded}  ${styleText("green", bar)} ${(prob * 100).toFixed(1)}%`);
  }
  console.log();
}
