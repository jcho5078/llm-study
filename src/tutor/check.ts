// 채점 도우미
import { isDeepStrictEqual } from "node:util";

export interface Check {
  name: string;
  /** 실패했을 때 보여줄 힌트 (정답 코드는 주지 않습니다) */
  hint: string;
  run: () => void | Promise<void>;
}

/** Map을 보기 좋은 일반 객체로 바꿉니다. (중첩 Map 포함) */
export function plain(value: unknown): unknown {
  if (value instanceof Map) return Object.fromEntries([...value].map(([k, v]) => [k, plain(v)]));
  return value;
}

function show(value: unknown): string {
  return JSON.stringify(plain(value)) ?? String(value);
}

export function expectEqual(what: string, actual: unknown, expected: unknown) {
  if (!isDeepStrictEqual(plain(actual), plain(expected))) {
    throw new Error(`${what}\n  기대: ${show(expected)}\n  실제: ${show(actual)}`);
  }
}

export function expectClose(what: string, actual: number, expected: number, tolerance = 1e-9) {
  if (typeof actual !== "number" || Math.abs(actual - expected) > tolerance) {
    throw new Error(`${what}\n  기대: ${expected}\n  실제: ${show(actual)}`);
  }
}

export function expectAllClose(what: string, actual: number[], expected: number[], tolerance = 1e-6) {
  const ok = Array.isArray(actual) && actual.length === expected.length && expected.every((e, i) => Math.abs(actual[i]! - e) <= tolerance);
  if (!ok) throw new Error(`${what}\n  기대: ${show(expected)}\n  실제: ${show(actual)}`);
}

export function expectTrue(what: string, ok: boolean) {
  if (!ok) throw new Error(what);
}

/** 내 과제 코드를 쓰는 실습에서, 채점을 통과했는지 먼저 확인합니다. */
export async function exercisePassed(lesson: number, checks: Check[]): Promise<boolean> {
  for (const check of checks) {
    try {
      await check.run();
    } catch {
      console.log(`이 실습은 내 과제 코드로 동작합니다. 레슨 ${lesson} 과제가 아직 통과하지 못했습니다. (${check.name})`);
      console.log(`exercise.ts를 고치고 npm run grade ${lesson} 을 통과한 뒤 다시 실행하세요.\n`);
      process.exitCode = 1;
      return false;
    }
  }
  return true;
}
