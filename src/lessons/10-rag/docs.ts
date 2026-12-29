// 가상의 회사 "누리상사"의 사내 규정 읽기 (제공)
// 지어낸 내용이라 모델이 미리 알 수 없습니다. 그래서 RAG의 효과를 확인하기 좋습니다.
import { readdirSync, readFileSync } from "node:fs";

export interface SourceDoc {
  file: string;
  text: string;
}

const DIR = new URL("./docs/", import.meta.url);

export function loadDocs(): SourceDoc[] {
  return readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((file) => ({ file, text: readFileSync(new URL(file, DIR), "utf8").replace(/\r\n/g, "\n") }));
}
