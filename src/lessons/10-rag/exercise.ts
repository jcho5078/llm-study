// 레슨 10 과제: 문서를 찾아서 근거로 답하기 (RAG)
//
// `throw new Error("TODO")`를 지우고 직접 구현하세요. 채점: npm run grade 10
//
//   준비: 문서 → 조각내기 → 임베딩 → 벡터 DB에 저장
//   질문: 질문 → 임베딩 → 비슷한 조각 찾기 → 프롬프트에 넣기 → 답 + 출처

import type { SourceDoc } from "./docs.js";

/** 문서의 한 조각 */
export interface Chunk {
  id: string;
  text: string;
}

/**
 * 1. 고정 길이로 자르기
 *
 * size 글자씩 자르되, 다음 조각은 앞 조각의 끝 overlap 글자를 겹쳐서 시작합니다.
 * 글의 끝에 닿은 조각이 마지막 조각입니다. (overlap < size 라고 가정)
 *
 * 예) splitFixed("abcdefgh", 4, 1) → ["abcd", "defg", "gh"]
 */
export function splitFixed(text: string, size: number, overlap: number): string[] {
  throw new Error("TODO");
}

/**
 * 2. 소제목 단위로 자르기
 *
 * 마크다운 문서를 "## 소제목"마다 나눕니다.
 *   id:   "파일이름#소제목"             예) "vacation.md#연차 이월"
 *   text: "문서제목 > 소제목\n본문"      예) "휴가 규정 > 연차 이월\n쓰지 않은 연차는 ..."
 * 문서 제목은 첫 줄의 "# 제목"입니다. 본문은 앞뒤 공백을 없앱니다. 첫 소제목 앞의 내용은 버려도 됩니다.
 * (제목을 text에 넣으면 조각만 따로 봐도 무엇에 대한 내용인지 알 수 있습니다.)
 */
export function splitSections(doc: SourceDoc): Chunk[] {
  throw new Error("TODO");
}

export type Embed = (texts: string[]) => Promise<number[][]>;

/** ChromaDB 컬렉션에서 우리가 쓸 두 가지 기능 */
export interface VectorStore {
  upsert(rows: { ids: string[]; embeddings: number[][]; documents: string[] }): Promise<unknown>;
  /** 결과가 이중 배열인 것은 질문을 여러 개 한꺼번에 할 수 있기 때문입니다. 질문이 하나면 [0]만 쓰면 됩니다. */
  query(q: { queryEmbeddings: number[][]; nResults: number }): Promise<{ ids: string[][]; documents: (string | null)[][] }>;
}

/** 3. 저장: 모든 조각의 text를 한 번에 임베딩해서 store에 넣기 */
export async function indexChunks(store: VectorStore, embed: Embed, chunks: Chunk[]): Promise<void> {
  throw new Error("TODO");
}

/** 4. 검색: 질문을 임베딩해서 비슷한 조각 k개를 찾기 */
export async function retrieve(store: VectorStore, embed: Embed, question: string, k: number): Promise<Chunk[]> {
  throw new Error("TODO");
}

/**
 * 5. 프롬프트 만들기
 *
 * 아래 내용이 모두 들어간 글 하나를 만듭니다. 문장은 직접 다듬으세요.
 *   - 조각마다 [1], [2] 번호와 text
 *   - 자료에 있는 내용만으로 답하라는 지시
 *   - 근거로 쓴 조각의 번호를 [1]처럼 붙이라는 지시
 *   - 자료에 답이 없으면 "자료에 없습니다"라고 답하라는 지시
 *   - 질문
 */
export function buildPrompt(question: string, chunks: Chunk[]): string {
  throw new Error("TODO");
}

/**
 * 6. 답에서 출처 뽑기
 *
 * 답에 나온 [번호]를 조각의 id로 바꿉니다. 처음 나온 순서대로, 겹치는 것은 한 번만.
 * 없는 번호는 무시합니다. (모델이 번호를 지어낼 수 있습니다.)
 *
 * 예) 조각이 2개일 때 "5일입니다 [2]. 3월까지 [2][1] 참고 [9]" → [chunks[1].id, chunks[0].id]
 */
export function citedSources(answer: string, chunks: Chunk[]): string[] {
  throw new Error("TODO");
}
