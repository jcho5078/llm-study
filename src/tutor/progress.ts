// 진도 기록: notes/progress.json (git으로 다른 PC와 공유)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const FILE = "notes/progress.json";

export interface LessonProgress {
  conceptDone?: string; // Claude와 개념 수업을 마지막 절까지 마친 날짜
  exercisePassed?: string; // 과제 채점을 모두 통과한 날짜
  quizBest?: number; // 퀴즈 최고 점수 (0~100, Claude가 채점)
  quizPassed?: string; // 퀴즈 통과(80점 이상) 날짜
  projectDone?: string; // 종합 프로젝트: Claude 검토 통과 후 완료 처리한 날짜
}

export type Progress = Record<string, LessonProgress>;

export const QUIZ_PASS_SCORE = 80;

export function loadProgress(): Progress {
  return existsSync(FILE) ? (JSON.parse(readFileSync(FILE, "utf8")) as Progress) : {};
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

/** 레슨 폴더 이름("01-next-token")에서 번호("1")를 키로 씁니다. */
export function updateProgress(lessonDir: string, update: (p: LessonProgress, today: string) => void) {
  const all = loadProgress();
  const key = String(Number(lessonDir.slice(0, 2)));
  const entry = (all[key] ??= {});
  update(entry, today());
  mkdirSync("notes", { recursive: true });
  writeFileSync(FILE, JSON.stringify(all, null, 2) + "\n");
}
