// 레슨 6에서 쓰는 준비 코드 (제공). 과제를 시작하기 전에 읽어 보세요.

/** [앞 토큰 번호, 다음 토큰 번호] */
export type IndexPair = [prev: number, next: number];

/** 처음 나온 순서대로 토큰에 번호를 붙이고, 이웃한 쌍을 번호로 바꿉니다. */
export function prepare(tokens: string[]): { vocab: string[]; pairs: IndexPair[] } {
  const vocab = [...new Set(tokens)];
  const idOf = new Map(vocab.map((t, i) => [t, i]));
  const ids = tokens.map((t) => idOf.get(t)!);
  return { vocab, pairs: ids.slice(0, -1).map((id, i) => [id, ids[i + 1]!]) };
}

/** 0으로 채운 rows × cols 표 */
export function zeros(rows: number, cols: number): number[][] {
  return Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
}
