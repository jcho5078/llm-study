// ChromaDB 연결 (제공)
import { ChromaClient } from "chromadb";
import { CHROMA_HOST, CHROMA_PORT } from "../../lib/config.js";
import type { VectorStore } from "./exercise.js";

/** 이름에 맞는 컬렉션을 엽니다. reset이면 비우고 새로 만듭니다. */
export async function openStore(name: string, reset = false): Promise<VectorStore & { count(): Promise<number> }> {
  const client = new ChromaClient({ host: CHROMA_HOST, port: CHROMA_PORT });
  await client.heartbeat().catch(() => {
    throw new Error("Chroma 서버에 연결할 수 없습니다. Docker Desktop을 켜고 npm run chroma 를 실행하세요.");
  });
  if (reset) await client.deleteCollection({ name }).catch(() => {}); // 없으면 그냥 넘어갑니다.
  // 임베딩은 우리가 직접 만들어 넣고, 거리는 코사인으로 잽니다.
  const collection = await client.getOrCreateCollection({ name, embeddingFunction: null, configuration: { hnsw: { space: "cosine" } } });
  return {
    upsert: (rows) => collection.upsert(rows),
    query: (q) => collection.query(q),
    count: () => collection.count(),
  };
}
