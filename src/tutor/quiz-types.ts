export interface QuizQuestion {
  question: string;
  /** 객관식 보기. 없으면 단답형 */
  choices?: string[];
  /** 객관식: 정답 보기 번호(1부터). 단답형: 인정할 답들 (공백, 대소문자, % 기호 무시) */
  answer: number | string[];
  /** 답한 뒤에 보여줄 해설 */
  explain: string;
}
