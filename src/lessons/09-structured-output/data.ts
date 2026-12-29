// 레슨 9의 문제: 쇼핑몰 고객 문의를 읽고 정해진 모양의 데이터로 바꾸기
import { z } from "zod";

export const CATEGORIES = ["배송", "환불", "제품", "기타"] as const;

/** 우리가 원하는 결과의 모양 */
export const InquirySchema = z.object({
  category: z.enum(CATEGORIES),
  /** 문의에 적힌 주문 번호. 없으면 null */
  orderId: z.string().nullable(),
  /** 고객이 급하다고 말했거나 기한을 정했으면 true */
  urgent: z.boolean(),
});
export type Inquiry = z.infer<typeof InquirySchema>;

/** 정답 세트: 사람이 미리 정답을 적어 둔 문의 */
export const GOLD: { text: string; answer: Inquiry }[] = [
  { text: "주문번호 A1023 언제 도착하나요?", answer: { category: "배송", orderId: "A1023", urgent: false } },
  { text: "내일 선물해야 하는데 B2210이 아직 안 왔어요. 빨리 확인해 주세요!", answer: { category: "배송", orderId: "B2210", urgent: true } },
  { text: "사이즈가 안 맞아서 돈으로 돌려받고 싶습니다. 주문은 C3301입니다.", answer: { category: "환불", orderId: "C3301", urgent: false } },
  { text: "이 가습기는 물통 용량이 몇 리터인가요?", answer: { category: "제품", orderId: null, urgent: false } },
  { text: "회사 소개 자료를 받을 수 있을까요?", answer: { category: "기타", orderId: null, urgent: false } },
  { text: "D4155 결제 취소가 오늘 안에 꼭 되어야 합니다. 급해요.", answer: { category: "환불", orderId: "D4155", urgent: true } },
  { text: "택배 상자가 다른 집으로 간 것 같아요.", answer: { category: "배송", orderId: null, urgent: false } },
  { text: "E5002로 산 이어폰은 방수가 되나요?", answer: { category: "제품", orderId: "E5002", urgent: false } },
  { text: "매장에서 일하고 싶은데 채용 공고가 있나요?", answer: { category: "기타", orderId: null, urgent: false } },
  { text: "카드 취소가 아직 안 됐네요. 언제 입금되나요?", answer: { category: "환불", orderId: null, urgent: false } },
];
