// 전체 레슨 목록. CURRICULUM.md의 표와 같은 내용이며, npm run progress 가 이 목록을 씁니다.
export interface LessonInfo {
  n: number;
  part: "원리" | "활용" | "선택" | "종합";
  title: string;
}

export const LESSONS: LessonInfo[] = [
  { n: 1, part: "원리", title: "다음 토큰 예측" },
  { n: 2, part: "원리", title: "토큰화" },
  { n: 3, part: "원리", title: "샘플링" },
  { n: 4, part: "원리", title: "임베딩" },
  { n: 5, part: "원리", title: "수학 기초와 경사하강법" },
  { n: 6, part: "원리", title: "신경망으로 언어 모델 학습시키기" },
  { n: 7, part: "원리", title: "어텐션과 트랜스포머" },
  { n: 8, part: "활용", title: "채팅, 컨텍스트, 모델 크기" },
  { n: 9, part: "활용", title: "프롬프트와 구조화 출력" },
  { n: 10, part: "활용", title: "RAG: 벡터 DB와 문서 기반 답변" },
  { n: 11, part: "활용", title: "평가와 개선" },
  { n: 12, part: "활용", title: "도구 호출과 에이전트" },
  { n: 13, part: "선택", title: "파인튜닝" },
  { n: 14, part: "종합", title: "종합 프로젝트" },
];
