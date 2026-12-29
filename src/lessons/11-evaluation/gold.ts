// 레슨 10의 사내 규정에 대한 정답 세트 (제공)
export interface GoldQuestion {
  question: string;
  /** 답이 들어 있는 조각의 id */
  relevant: string[];
  /** 올바른 답이라면 꼭 들어 있어야 할 말 */
  mustInclude: string[];
}

export const GOLD: GoldQuestion[] = [
  { question: "안 쓴 휴가는 내년에 며칠이나 쓸 수 있나요?", relevant: ["vacation.md#연차 이월"], mustInclude: ["5일"] },
  { question: "부모님 병원에 모시고 가야 하는데 유급으로 쉴 수 있나요? 며칠까지요?", relevant: ["vacation.md#돌봄 휴가"], mustInclude: ["4일"] },
  { question: "오래 일한 사람에게 주는 긴 휴가는 며칠인가요?", relevant: ["vacation.md#안식 휴가"], mustInclude: ["15일"] },
  { question: "밤늦게까지 일하면 저녁값을 얼마까지 주나요?", relevant: ["expense.md#식대"], mustInclude: ["12,000원"] },
  { question: "부산에 출장 가서 자는 호텔은 하룻밤에 얼마까지 되나요?", relevant: ["expense.md#출장비"], mustInclude: ["90,000원"] },
  { question: "70만 원짜리 모니터를 사려면 누구 승인이 필요한가요?", relevant: ["expense.md#장비 구입"], mustInclude: ["팀장", "본부장"] },
  { question: "E-4012", relevant: ["it.md#오류 E-4012"], mustInclude: ["비밀번호"] },
  { question: "E-4021 해결 방법", relevant: ["it.md#오류 E-4021"], mustInclude: ["200MB"] },
  { question: "집에서 회사 시스템에 들어가려면 무엇을 켜야 하나요?", relevant: ["it.md#사내망 접속"], mustInclude: ["바다문"] },
  { question: "컴퓨터는 몇 년마다 새것으로 주나요?", relevant: ["it.md#노트북 교체"], mustInclude: ["4년"] },
  { question: "P-1720", relevant: ["printer.md#코드 P-1720"], mustInclude: ["손잡이"] },
  { question: "화면에 1270이라고 나와요", relevant: ["printer.md#코드 P-1270"], mustInclude: ["토너"] },
  { question: "P2107 어떻게 해결해요?", relevant: ["printer.md#코드 P-2107"], mustInclude: ["스캔"] },
  { question: "화면에 2170이라고 나와요", relevant: ["printer.md#코드 P-2170"], mustInclude: ["사원증"] },
];
