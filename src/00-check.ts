// 환경 점검: npm run check
import { ChromaClient } from "chromadb";
import { Ollama } from "ollama";
import { CHAT_MODEL, CHROMA_HOST, CHROMA_PORT, EMBED_MODEL, OLLAMA_URL } from "./lib/config.js";

let failed = 0;

function report(ok: boolean, name: string, hint: string) {
  console.log(`${ok ? "[OK]  " : "[실패]"} ${name}${ok ? "" : `\n        → ${hint}`}`);
  if (!ok) failed++;
}

const major = Number(process.versions.node.split(".")[0]);
report(major >= 20, `Node ${process.version}`, "node 명령 대신 npm run 으로 실행하세요.");

try {
  const { models } = await new Ollama({ host: OLLAMA_URL }).list();
  report(true, `Ollama 서버 (${OLLAMA_URL})`, "");
  for (const want of [CHAT_MODEL, EMBED_MODEL]) {
    // 태그를 생략하면 Ollama는 :latest 로 취급합니다.
    const full = want.includes(":") ? want : `${want}:latest`;
    report(models.some((m) => m.name === full), `모델 ${want}`, `ollama pull ${want}`);
  }
} catch {
  report(false, `Ollama 서버 (${OLLAMA_URL})`, "Ollama를 설치하고 실행하세요. (README 2번)");
}

try {
  const chroma = new ChromaClient({ host: CHROMA_HOST, port: CHROMA_PORT });
  await chroma.heartbeat();
  report(true, `Chroma 서버 (${CHROMA_HOST}:${CHROMA_PORT})`, "");
} catch {
  report(false, `Chroma 서버 (${CHROMA_HOST}:${CHROMA_PORT})`, "Docker Desktop을 켜고 npm run chroma (레슨 10부터 필요)");
}

console.log(failed === 0 ? "\n준비 완료!" : `\n해결할 항목: ${failed}개`);
process.exitCode = failed === 0 ? 0 : 1;
