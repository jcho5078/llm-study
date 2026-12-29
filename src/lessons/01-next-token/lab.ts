// 레슨 1 관찰 실습: npm run lab 1
import { CHAT_MODEL } from "../../lib/config.js";
import { chatWithProbs, continueText, showToken, toBars } from "../../lib/llm.js";
import { exercisePassed } from "../../tutor/check.js";
import type { Lab } from "../../tutor/lab.js";
import { bars, box } from "../../tutor/ui.js";
import { checks } from "./check.js";
import { CORPUS } from "./corpus.js";
import * as ex from "./exercise.js";

export const labs: Lab[] = [
  {
    name: "next",
    what: "다음 토큰 후보와 확률 보기",
    defaultInput: "The capital of France is",
    run: async (text) => {
      box(`${CHAT_MODEL}에게 주는 글`, text);
      const { steps } = await continueText(text, { topK: 5 });
      console.log("다음 토큰 후보 상위 5개 (따옴표 안의 공백도 토큰의 일부)\n");
      bars(toBars(steps[0]!.candidates));
    },
  },
  {
    name: "grow",
    what: "한 토큰씩 붙여 가며 글이 만들어지는 과정 보기",
    defaultInput: "대한민국의 수도는",
    run: async (start) => {
      let text = start;
      for (let step = 1; step <= 6; step++) {
        const { steps } = await continueText(text, { topK: 3 }); // 다음 토큰 하나와 후보 확률
        const candidates = steps[0]!.candidates;
        const { chosen } = steps[0]!; // temperature가 0이므로 1위를 고른다
        console.log(`  ${step}단계  지금까지: ${JSON.stringify(text)}`);
        console.log(`         후보: ${candidates.map((c) => `${showToken(c.token)} ${(c.prob * 100).toFixed(0)}%`).join("   ")}`);
        console.log(`         선택: ${showToken(chosen)}\n`);
        text += chosen; // 글 끝에 붙이고 다시 반복
      }
      box("6단계 뒤의 글", text);
    },
  },
  {
    name: "chat",
    what: "채팅 API와 '템플릿 글 이어 쓰기' 비교하기",
    defaultInput: "대한민국의 수도는 어디야? 한 단어로 답해.",
    run: async (question) => {
      const template =
        "<|im_start|>system\nYou are Qwen, created by Alibaba Cloud. You are a helpful assistant.<|im_end|>\n" +
        `<|im_start|>user\n${question}<|im_end|>\n` +
        "<|im_start|>assistant\n";
      const steps = 20;
      const chat = await chatWithProbs(question, { steps });
      const raw = await continueText(template, { steps });

      box("(A) 채팅 API에 보낸 질문", question);
      box(`(A)의 답 (최대 ${steps}토큰)`, chat.text);
      box("(B) 직접 만들어 보낸 글 (qwen2.5의 채팅 템플릿)", template);
      box(`(B)를 이어 쓴 결과 (최대 ${steps}토큰)`, raw.text);
      if (!CHAT_MODEL.startsWith("qwen2.5")) {
        console.log(`주의: ${CHAT_MODEL}은 템플릿이 달라서 (A)와 (B)가 다를 수 있습니다. 확인: ollama show ${CHAT_MODEL} --template\n`);
      }
      console.log("(A)의 처음 다섯 토큰과 그 자리의 후보 3개\n");
      for (const [i, step] of chat.steps.slice(0, 5).entries()) {
        console.log(`  토큰 ${i + 1}: ${showToken(step.chosen)}`);
        bars(toBars(step.candidates.slice(0, 3)), 20);
      }
    },
  },
  {
    name: "mine",
    what: "내가 만든 바이그램 모델로 글 만들기 (과제를 마친 뒤)",
    defaultInput: "나",
    run: async (input) => {
      if (!(await exercisePassed(1, checks))) return;
      const start = [...input][0]!;
      const counts = ex.countBigrams(CORPUS);
      const probs = [...ex.nextProbs(counts, start)].sort((a, b) => b[1] - a[1]);
      if (probs.length === 0) {
        console.log(`학습 데이터(corpus.ts)에 "${start}" 다음 글자가 없습니다. 다른 글자로 시작해 보세요.\n`);
        return;
      }
      console.log(`학습 데이터 ${[...CORPUS].length}글자에서 센, ${JSON.stringify(start)} 다음 글자의 확률 (상위 10개)\n`);
      bars(probs.slice(0, 10).map(([ch, prob]) => ({ label: JSON.stringify(ch), prob })));
      for (let i = 1; i <= 3; i++) box(`${JSON.stringify(start)}로 시작해 40글자 생성 (${i}번째)`, ex.generate(counts, start, 40));
    },
  },
];
