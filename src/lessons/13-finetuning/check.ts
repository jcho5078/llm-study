// 레슨 13 채점: npm run grade 13
import { expectAllClose, expectEqual, type Check } from "../../tutor/check.js";
import { matmul } from "../07-attention/exercise.js";
import { loraParameters, maskPrompt, mergeLora, toTrainingText } from "./exercise.js";

export const checks: Check[] = [
  {
    name: "준비: 레슨 7의 matmul",
    hint: "레슨 7 과제를 먼저 마쳐야 합니다: npm run grade 7",
    run: () => expectEqual("[[1,2]] · [[3],[4]]", matmul([[1, 2]], [[3], [4]]), [[11]]),
  },
  {
    name: "1. loraParameters",
    hint: "B는 rows × rank칸, A는 rank × cols칸입니다.",
    run: () => {
      expectEqual("1000 × 1000, rank 8", loraParameters(1000, 1000, 8), 16_000);
      expectEqual("정사각형이 아닐 때 (10 × 3, rank 2)", loraParameters(10, 3, 2), 26);
    },
  },
  {
    name: "2. mergeLora: 크기 조절해서 더하기",
    hint: "matmul(B, A)의 순서를 지키고, 각 칸에 alpha / A.length를 곱해 W에 더하세요.",
    run: () => {
      const W = [[1, 0], [0, 1]];
      const merged = mergeLora(W, [[1, 2]], [[3], [4]], 2);
      expectAllClose("첫 줄 (rank 1, alpha 2)", merged[0]!, [7, 12]);
      expectAllClose("둘째 줄", merged[1]!, [8, 17]);
      expectEqual("원래 W는 그대로", W, [[1, 0], [0, 1]]);
      expectAllClose("rank 2, alpha 2이면 배율은 1", mergeLora([[0, 0]], [[1, 0], [0, 1]], [[5, 6]], 2)[0]!, [5, 6]);
    },
  },
  {
    name: "2. mergeLora: 학습 전에는 그대로",
    hint: "보통 B를 0으로 시작합니다. 그러면 B·A가 0이라 원래 모델과 똑같이 시작합니다.",
    run: () => expectAllClose("B가 0일 때", mergeLora([[1, 2]], [[9, 9]], [[0]], 16)[0]!, [1, 2]),
  },
  {
    name: "3. toTrainingText",
    hint: "줄바꿈 위치까지 같아야 합니다. 사용할 때의 템플릿과 한 글자라도 다르면 성능이 떨어질 수 있습니다.",
    run: () =>
      expectEqual("변환 결과", toTrainingText("안녕?", "반가워요."), {
        prompt: "<|im_start|>user\n안녕?<|im_end|>\n<|im_start|>assistant\n",
        completion: "반가워요.<|im_end|>",
      }),
  },
  {
    name: "4. maskPrompt",
    hint: "ids.map((id, i) => ...)에서 i가 promptLength보다 작으면 -100입니다.",
    run: () => expectEqual("maskPrompt([5,6,7,8], 2)", maskPrompt([5, 6, 7, 8], 2), [-100, -100, 7, 8]),
  },
];
