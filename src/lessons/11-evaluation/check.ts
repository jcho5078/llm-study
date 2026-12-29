// 레슨 11 채점: npm run grade 11
import { expectClose, expectEqual, type Check } from "../../tutor/check.js";
import { fuseRankings, keywordSearch, passesRule, recallAtK, reciprocalRank } from "./exercise.js";

const chunks = [
  { id: "휴가", text: "회사 규정 휴가는 닷새" },
  { id: "오류", text: "회사 규정 오류 E-4012 해결" },
  { id: "식대", text: "회사 규정 식대는 만 원" },
];

export const checks: Check[] = [
  {
    name: "1. recallAtK",
    hint: "found.slice(0, k)에 들어 있는 정답의 개수를 relevant의 길이로 나눕니다. k로 나누는 것은 다른 지표(정밀도)입니다.",
    run: () => {
      expectClose("k = 2", recallAtK(["a", "b", "c"], ["b", "d"], 2), 0.5);
      expectClose("k = 1", recallAtK(["a", "b", "c"], ["b"], 1), 0);
      expectClose("k = 3", recallAtK(["a", "b", "c"], ["c", "a"], 3), 1);
    },
  },
  {
    name: "2. reciprocalRank",
    hint: "findIndex로 정답이 처음 나온 자리를 찾습니다. 자리는 0부터, 순위는 1부터입니다. 못 찾으면 -1인 것도 처리하세요.",
    run: () => {
      expectClose("1위", reciprocalRank(["a", "b"], ["a"]), 1);
      expectClose("3위", reciprocalRank(["a", "b", "c"], ["c"]), 1 / 3);
      expectClose("없음", reciprocalRank(["a", "b"], ["z"]), 0);
    },
  },
  {
    name: "3. keywordSearch: 드문 말이 겹치는 조각",
    hint: "조각마다 bigrams를 미리 구해 두고, 질문의 묶음마다 df를 센 뒤 점수를 더하세요.",
    run: () => {
      expectEqual("E-4012", keywordSearch("E-4012", chunks), ["오류"]);
      expectEqual("모든 조각에 있는 말만 겹치면 0점이므로 제외", keywordSearch("회사", chunks), []);
      expectEqual("겹치는 말이 없음", keywordSearch("xyz", chunks), []);
    },
  },
  {
    name: "3. keywordSearch: 점수 순서",
    hint: "점수 내림차순으로 정렬하세요. 드문 묶음이 더 많이 겹친 조각이 위로 와야 합니다.",
    run: () => expectEqual("휴가는 식대", keywordSearch("오류 E-4012 식대", chunks), ["오류", "식대"]),
  },
  {
    name: "4. fuseRankings: 순위 합치기",
    hint: "Map에 id마다 1 / (k + 자리 + 1)을 더해 가세요.",
    run: () => {
      expectEqual("두 목록에 모두 있는 것이 위로", fuseRankings([["a", "b"], ["b", "c"]]), ["b", "a", "c"]);
      expectEqual("한 목록이 비어 있어도 동작", fuseRankings([["a", "b"], []]), ["a", "b"]);
      expectEqual("k = 0이면 1위의 영향이 커짐", fuseRankings([["a", "b", "c"], ["d", "b", "c"], ["a"]], 0)[0], "a");
    },
  },
  {
    name: "5. passesRule",
    hint: "양쪽 모두 replace(/[\\s,]/g, \"\")로 다듬은 뒤 includes로 비교하고, every로 모두 확인하세요.",
    run: () => {
      expectEqual("공백과 쉼표 무시", passesRule("최대 12000 원입니다.", ["12,000원"]), true);
      expectEqual("하나라도 빠지면 false", passesRule("팀장 승인이 필요합니다.", ["팀장", "본부장"]), false);
    },
  },
];
