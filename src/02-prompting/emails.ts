// 2단계 실습용 문의 메일과 정답(사람이 붙인 라벨).
// 정답이 있어야 "프롬프트를 바꿨더니 좋아졌다"를 숫자로 확인할 수 있습니다.

export const CATEGORIES = ["배송", "환불", "계정", "기술", "기타"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface LabeledEmail {
  text: string;
  category: Category;
  urgency: "low" | "medium" | "high";
}

export const EMAILS: LabeledEmail[] = [
  { text: "주문한 지 일주일이 넘었는데 아직도 '배송 준비중'이네요. 언제 받을 수 있나요?", category: "배송", urgency: "medium" },
  { text: "받은 상품 모서리가 깨져 있습니다. 사진 첨부했으니 환불 부탁드립니다.", category: "환불", urgency: "medium" },
  { text: "비밀번호를 바꾼 뒤로 로그인이 안 됩니다. 내일 발표 자료를 받아야 해서 급해요.", category: "계정", urgency: "high" },
  { text: "앱을 실행하자마자 꺼집니다. 아이폰 15, iOS 최신 버전입니다.", category: "기술", urgency: "medium" },
  { text: "회사 단체 구매(50개) 견적을 받고 싶습니다. 담당자 연락처를 알려주세요.", category: "기타", urgency: "low" },
  { text: "결제가 두 번 됐어요!! 오늘 안에 처리 안 되면 카드사에 신고하겠습니다.", category: "환불", urgency: "high" },
  { text: "제 계정으로 해외에서 로그인했다는 알림이 왔어요. 저는 한국에 있습니다.", category: "계정", urgency: "high" },
  { text: "배송지 주소를 잘못 입력했어요. 아직 출고 전이면 바꿀 수 있을까요?", category: "배송", urgency: "medium" },
  { text: "엑셀 다운로드 버튼을 누르면 빈 파일이 받아집니다. 급한 건 아닙니다.", category: "기술", urgency: "low" },
  { text: "지난번 상담원분이 정말 친절하셨어요. 감사 인사 전하고 싶습니다.", category: "기타", urgency: "low" },
];
