// 모든 실습이 공유하는 설정. 환경변수로 바꿔 끼울 수 있습니다.
export const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434";
export const CHAT_MODEL = process.env.CHAT_MODEL ?? "qwen2.5:3b";
export const EMBED_MODEL = process.env.EMBED_MODEL ?? "bge-m3";
export const CHROMA_HOST = process.env.CHROMA_HOST ?? "localhost";
export const CHROMA_PORT = Number(process.env.CHROMA_PORT ?? 8001);
