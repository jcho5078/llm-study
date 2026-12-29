// 레슨 10 채점: npm run grade 10   (Chroma나 모델 없이 가짜로 채점합니다)
import { expectEqual, expectTrue, type Check } from "../../tutor/check.js";
import { buildPrompt, citedSources, indexChunks, retrieve, splitFixed, splitSections, type Chunk, type VectorStore } from "./exercise.js";

const chunks: Chunk[] = [{ id: "a.md#가", text: "가 내용" }, { id: "a.md#나", text: "나 내용" }];
const fakeEmbed = async (texts: string[]) => texts.map((t) => [t.length, 1]);

export const checks: Check[] = [
  {
    name: "1. splitFixed: 겹치며 자르기",
    hint: "시작 위치를 size - overlap 만큼씩 옮기세요. 조각의 끝이 글의 끝에 닿으면 멈춥니다.",
    run: () => {
      expectEqual('splitFixed("abcdefgh", 4, 1)', splitFixed("abcdefgh", 4, 1), ["abcd", "defg", "gh"]);
      expectEqual('splitFixed("abcdef", 3, 0)', splitFixed("abcdef", 3, 0), ["abc", "def"]);
      expectEqual("size보다 짧은 글", splitFixed("ab", 4, 1), ["ab"]);
      expectEqual("딱 떨어질 때 겹친 부분만 남은 조각은 없음", splitFixed("abcd", 4, 1), ["abcd"]);
    },
  },
  {
    name: "2. splitSections: 소제목마다 나누기",
    hint: 'text.split(/^## /m)을 쓰면 첫 원소는 문서 제목 부분, 나머지는 "소제목\\n본문" 모양이 됩니다.',
    run: () => {
      const text = "# 휴가 규정\n\n## 연차 신청\n3일 전까지 신청한다.\n\n## 연차 이월\n최대 5일.\n둘째 줄.\n";
      expectEqual("조각들", splitSections({ file: "vacation.md", text }), [
        { id: "vacation.md#연차 신청", text: "휴가 규정 > 연차 신청\n3일 전까지 신청한다." },
        { id: "vacation.md#연차 이월", text: "휴가 규정 > 연차 이월\n최대 5일.\n둘째 줄." },
      ]);
    },
  },
  {
    name: "3. indexChunks: 임베딩해서 저장",
    hint: "embed는 한 번만 부르고(글 배열을 통째로), ids, embeddings, documents의 순서를 맞추세요.",
    run: async () => {
      let calls = 0;
      let saved: unknown;
      const store = { upsert: async (rows: unknown) => void (saved = rows), query: async () => ({ ids: [], documents: [] }) } satisfies VectorStore;
      await indexChunks(store, async (t) => (calls++, fakeEmbed(t)), chunks);
      expectEqual("저장한 내용", saved, { ids: ["a.md#가", "a.md#나"], embeddings: [[4, 1], [4, 1]], documents: ["가 내용", "나 내용"] });
      expectEqual("embed를 부른 횟수", calls, 1);
    },
  },
  {
    name: "4. retrieve: 비슷한 조각 찾기",
    hint: "embed([question])의 결과는 벡터 하나가 든 배열이라 queryEmbeddings에 그대로 넣을 수 있습니다. 결과는 ids[0]과 documents[0]입니다.",
    run: async () => {
      let asked: unknown;
      const store: VectorStore = {
        upsert: async () => {},
        query: async (q) => ((asked = q), { ids: [["a.md#나", "a.md#가"]], documents: [["나 내용", "가 내용"]] }),
      };
      expectEqual("찾은 조각", await retrieve(store, fakeEmbed, "질문", 2), [chunks[1], chunks[0]]);
      expectEqual("query에 넘긴 값", asked, { queryEmbeddings: [[2, 1]], nResults: 2 });
    },
  },
  {
    name: "5. buildPrompt: 필요한 내용",
    hint: "chunks.map((c, i) => `[${i + 1}] ${c.text}`)로 자료 부분을 만드세요.",
    run: () => {
      const p = buildPrompt("휴가는 며칠인가요?", chunks);
      for (const part of ["[1] 가 내용", "[2] 나 내용", "휴가는 며칠인가요?", "자료에 없습니다"]) expectTrue(`프롬프트에 "${part}"가 없습니다`, p.includes(part));
    },
  },
  {
    name: "6. citedSources: 출처 뽑기",
    hint: "answer.matchAll(/\\[(\\d+)\\]/g)로 번호를 찾고, chunks[번호 - 1]이 있는 것만, Set으로 겹침을 없애세요.",
    run: () => {
      expectEqual("겹침, 순서, 없는 번호", citedSources("5일입니다 [2]. 3월까지 [2][1] 참고 [9][0]", chunks), ["a.md#나", "a.md#가"]);
      expectEqual("출처가 없는 답", citedSources("자료에 없습니다", chunks), []);
    },
  },
];
