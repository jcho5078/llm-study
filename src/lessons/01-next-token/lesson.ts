// 레슨 1 교재: npm run lesson 1
import { CHAT_MODEL } from "../../lib/config.js";
import { chatWithProbs, continueText, showToken, toBars } from "../../lib/llm.js";
import { ask, bars, box, pause, point, predict, say, type Section } from "../../tutor/ui.js";
import { checks } from "./check.js";
import { CORPUS } from "./corpus.js";
import * as ex from "./exercise.js";

export const title = "LLM은 다음 토큰을 예측하는 기계다";

export const sections: Section[] = [
  {
    title: "LLM이 하는 일은 단 하나",
    run: async () => {
      say(`
        ChatGPT 같은 LLM(Large Language Model, 대형 언어 모델)은 질문을 "이해하고" 답을 "생각해 내는" 것처럼 보입니다.
        하지만 LLM이 실제로 하는 일은 단 하나입니다.

          **지금까지의 글을 보고, 바로 다음에 올 조각 하나의 확률을 계산한다.**

        이 "조각"을 **토큰(token)** 이라고 부릅니다. 지금은 "단어나 글자 조각" 정도로 생각하세요. (레슨 2에서 자세히 다룹니다.)

        말로만 들으면 와닿지 않으니, 지금 이 PC의 모델(${CHAT_MODEL})에게 직접 물어보겠습니다.
        모델에게 아래 글을 주고 "다음 토큰"의 후보와 확률을 받아옵니다.
      `);
      box("모델에게 주는 글", "The capital of France is");

      await predict('"The capital of France is" 다음에 올 토큰 1위는 무엇이고, 확률은 몇 % 정도일까요?');

      const fr = await continueText("The capital of France is", { topK: 5 });
      say("모델이 계산한 다음 토큰 후보 상위 5개입니다. (따옴표 안의 공백도 토큰의 일부입니다)");
      bars(toBars(fr.steps[0]!.candidates));
      point(`
        1위도 100%가 아닙니다. 모델은 "정답"을 아는 것이 아니라 "이 다음에 흔히 오는 것"의 확률을 계산합니다.
        "__"나 "______" 같은 후보도 보일 수 있습니다. 학습한 글 중에 빈칸 채우기 문제처럼
        이 문장 뒤에 밑줄이 오는 글도 있었을 것이라고 짐작할 수 있습니다. (모델이 무엇을 학습했는지 정확히 알 수는 없습니다.)
      `);

      say("한국어로도 해 보겠습니다.");
      box("모델에게 주는 글", "대한민국의 수도는");
      const ko = await continueText("대한민국의 수도는", { topK: 5 });
      bars(toBars(ko.steps[0]!.candidates));
      point(`
        " 서울"이 1위지만 확률은 영어 예시보다 낮을 것입니다.
        "어디" 같은 후보는 "대한민국의 수도는 어디인가요?"처럼 질문으로 이어지는 글도 학습했기 때문입니다.
        모델 입장에서는 이 글이 답을 말하는 중인지, 질문을 하는 중인지 알 수 없습니다.
      `);
    },
  },
  {
    title: "한 토큰씩 붙여 가며 문장 만들기",
    run: async () => {
      say(`
        다음 토큰 "하나"만 예측할 수 있다면, 긴 답변은 어떻게 만들까요?
        방법은 단순합니다. **고른 토큰을 글 끝에 붙이고, 다시 다음 토큰을 예측합니다.** 이것을 반복합니다.

        이 방식을 **자기회귀(autoregressive) 생성**이라고 합니다. 아래가 그 반복을 그대로 옮긴 코드입니다.
      `);
      box(
        "자기회귀 생성 (이 레슨의 lesson.ts에 실제로 들어 있는 코드)",
        `
        let text = "대한민국의 수도는";
        for (let step = 1; step <= 6; step++) {
          const { steps } = await continueText(text);  // 다음 토큰 하나와 후보 확률
          const chosen = steps[0].candidates[0];        // 1위를 고른다
          text += chosen.token;                         // 글 끝에 붙이고 다시 반복
        }
        `,
      );
      await pause("Enter를 누르면 한 단계씩 실행합니다");

      let text = "대한민국의 수도는";
      for (let step = 1; step <= 6; step++) {
        const { steps } = await continueText(text, { topK: 3 });
        const candidates = steps[0]!.candidates;
        const chosen = candidates[0]!;
        console.log(`  ${step}단계  지금까지: ${JSON.stringify(text)}`);
        console.log(`         후보: ${candidates.map((c) => `${showToken(c.token)} ${(c.prob * 100).toFixed(0)}%`).join("   ")}`);
        console.log(`         선택: ${showToken(chosen.token)}\n`);
        text += chosen.token;
      }
      box("완성된 글", text);
      point(`
        모델은 문장 전체를 미리 계획하지 않습니다. 매 단계 "지금까지의 글"만 보고 토큰 하나를 고릅니다.
        ChatGPT의 답이 한 조각씩 화면에 나타나는 것(스트리밍)도 이 때문입니다.
      `);

      await ask(
        "1단계에서 모델이 1위가 아닌 엉뚱한 토큰을 골랐다고 해 봅시다. 그 뒤의 문장은 어떻게 될까요?",
        `
          되돌릴 수 없습니다. 한번 붙인 토큰은 "지금까지의 글"의 일부가 되고,
          그 뒤의 토큰들은 그 엉뚱한 토큰을 전제로 **그럴듯하게** 이어집니다.

          LLM이 틀린 내용을 자신 있게 이어 말하는 현상(**환각, hallucination**)이 생기는 이유 중 하나입니다.
          처음 몇 토큰이 잘못 나가면, 모델은 그 잘못과 어울리는 문장을 계속 만들어 냅니다.
        `,
      );
    },
  },
  {
    title: "채팅도 사실은 글 이어 쓰기다",
    run: async () => {
      say(`
        그런데 우리는 보통 LLM에게 "이어 쓰기"가 아니라 "질문"을 합니다. 그건 어떻게 동작할까요?

        채팅 API에 질문을 보내면, Ollama는 질문을 **채팅 템플릿**으로 감싼 하나의 긴 글로 바꿉니다.
        ${CHAT_MODEL}의 템플릿은 아래와 같습니다. 마지막 줄 "assistant" 다음이 비어 있다는 점을 보세요.
      `);
      const template =
        "<|im_start|>system\nYou are Qwen, created by Alibaba Cloud. You are a helpful assistant.<|im_end|>\n" +
        "<|im_start|>user\n대한민국의 수도는 어디야? 한 단어로 답해.<|im_end|>\n" +
        "<|im_start|>assistant\n";
      box("모델이 실제로 받는 글", template);
      if (!CHAT_MODEL.startsWith("qwen2.5")) {
        say(`
          **주의:** 위 템플릿은 qwen2.5 모델의 것입니다. 지금 쓰는 ${CHAT_MODEL}은 템플릿이 다르므로 아래 (A)와 (B)가 다를 수 있습니다.
          모델의 템플릿은 터미널에서 확인할 수 있습니다:  ollama show ${CHAT_MODEL} --template
        `);
      }
      say(`
        모델은 이 글의 **다음 토큰**을 예측할 뿐입니다. "assistant 차례의 글"을 이어 쓰는 것이 곧 "답변"이 됩니다.
        정말 그런지, 두 가지 방법으로 비교해 보겠습니다.
          (A) 채팅 API로 질문하기
          (B) 위의 템플릿 글을 직접 만들어서 "이어 쓰기"로 보내기
      `);

      await predict("(A)와 (B)의 결과는 같을까요, 다를까요?");

      const chat = await chatWithProbs("대한민국의 수도는 어디야? 한 단어로 답해.", { steps: 5 });
      const raw = await continueText(template, { steps: 5 });
      box("(A) 채팅 API의 답", chat.text);
      box("(B) 템플릿 글 이어 쓰기", raw.text);
      point(`
        (A)와 (B)가 같다면, 채팅은 "템플릿으로 감싼 글 이어 쓰기"라는 뜻입니다.
        (특수 토큰 처리 방식 때문에 아주 드물게 다를 수 있습니다.)
      `);

      say("(A)의 답이 어떤 토큰들로 만들어졌는지도 보겠습니다.");
      for (const [i, step] of chat.steps.entries()) {
        console.log(`  토큰 ${i + 1}: ${showToken(step.chosen)}`);
        bars(toBars(step.candidates.slice(0, 3)), 20);
      }
      point(`
        "서울"이 토큰 하나가 아니라 "서"와 "울" 두 토큰으로 나뉘었을 수 있습니다.
        반면 2절의 이어 쓰기에서는 " 서울"(앞에 공백이 붙은 서울)이 토큰 하나였습니다.
        글이 토큰으로 어떻게 나뉘는지는 레슨 2(토큰화)의 주제입니다.
      `);

      await ask(
        '모델은 "대한민국의 수도는 서울"이라는 사실을 "알아서" 서울이라고 답한 것일까요?',
        `
          모델 안에는 사실을 확인하는 장치가 없습니다. 학습한 글에서 "대한민국의 수도는" 다음에
          "서울"이 압도적으로 많이 나왔기 때문에 확률이 높게 계산된 것입니다.

          그래서 학습 데이터에 자주 나온 사실은 잘 맞히고, **드물게 나온 사실이나 학습 이후의 일은 틀리기 쉽습니다.**
          모델은 틀릴 때도 똑같이 "가장 그럴듯한 다음 토큰"을 고를 뿐이라, 말투만으로는 맞고 틀림을 구분할 수 없습니다.
          (나중에 배울 RAG는 이 약점을 보완하려고, 필요한 사실을 찾아서 글에 함께 넣어 주는 방법입니다.)
        `,
      );
    },
  },
  {
    title: "가장 단순한 언어 모델을 직접 만들자",
    run: async () => {
      say(`
        모델은 "다음 토큰의 확률"을 어떻게 얻을까요? 진짜 LLM은 수십억 개의 숫자(파라미터)로 계산합니다.
        그 전에, 같은 일을 하는 **가장 단순한 방법**부터 직접 만들어 보겠습니다.

          **학습 데이터에서 "이 글자 다음에 어떤 글자가 몇 번 나왔는지" 센다.**

        바로 앞 글자 하나만 보는 이 모델을 **바이그램(bigram) 모델**이라고 합니다. (bi = 둘, gram = 글자)
        예를 들어 학습 데이터가 "나는 나비"뿐이라면:
      `);
      box(
        '"나는 나비"에서 센 결과',
        `
        '나' 다음 → '는' 1번, '비' 1번     →  '는' 50%, '비' 50%
        '는' 다음 → ' '  1번               →  ' ' 100%
        ' ' 다음 → '나' 1번               →  '나' 100%
        `,
      );
      say(`
        "나"로 시작해서 글을 만들면, 50% 확률로 "나는 나..." 또는 "나비"가 됩니다.
        LLM과 똑같이 **"다음 확률 계산 → 하나 고르기 → 붙이기"** 를 반복하는 셈입니다.

        이제 직접 구현할 차례입니다.
          1. 편집기에서 src/lessons/01-next-token/exercise.ts 를 엽니다.
          2. 네 함수(countBigrams, nextProbs, sample, generate)를 순서대로 구현합니다.
          3. **다른 터미널**에서 채점합니다:  npm run grade 1
          4. 통과하지 못하면 힌트를 보고 고칩니다. 막히면 Claude에게 물어보세요.

        학습 데이터는 같은 폴더의 corpus.ts 에 있는 짧은 일기 글입니다. 한번 열어 보세요.
        모두 통과하면 이 창으로 돌아와 Enter를 누르세요. (지금 그만두고 나중에 이어 하려면: npm run lesson 1 5)
      `);
    },
  },
  {
    title: "내가 만든 모델로 글 만들기",
    run: async () => {
      // 과제가 채점을 모두 통과했는지 먼저 확인합니다.
      for (const check of checks) {
        try {
          await check.run();
        } catch {
          say(`
            아직 과제가 채점을 통과하지 못했습니다. (실패한 항목: ${check.name})
            exercise.ts를 고치고 npm run grade 1 을 모두 통과한 뒤, npm run lesson 1 5 로 이 절부터 다시 시작하세요.
          `);
          process.exit(0);
        }
      }
      const counts = ex.countBigrams(CORPUS);

      const kinds = new Set([...CORPUS]).size;
      say(`
        학습 데이터는 ${[...CORPUS].length}글자이고, 서로 다른 글자는 ${kinds}종류입니다.
        먼저 여러분의 모델이 "공" 다음 글자를 어떻게 예측하는지 봅시다.
      `);
      const probs = [...ex.nextProbs(counts, "공")].sort((a, b) => b[1] - a[1]);
      bars(probs.map(([ch, p]) => ({ label: JSON.stringify(ch), prob: p })));
      point(`corpus.ts에서 "공"이 나오는 곳을 찾아 보세요. 확률이 왜 이렇게 나왔는지 바로 알 수 있습니다.`);

      await ask(
        `내 코드 설명하기: 위 확률로 sample()을 1000번 부르면 "원"과 "을"은 각각 몇 번쯤 뽑힐까요?
        그리고 여러분이 구현한 sample()이 왜 그렇게 동작하는지, 0~1 구간을 나누는 그림으로 설명해 보세요.`,
        `
          "원"이 약 750번, "을"이 약 250번 뽑힙니다.
          sample()은 0~1 구간을 확률 크기만큼 나눕니다:  [0 ~ 0.75) → "원",  [0.75 ~ 1) → "을"
          r = Math.random()은 0~1 사이에 고르게 떨어지므로, 구간이 넓은 글자일수록 r이 그 안에 떨어질 일이 많습니다.
          그래서 **확률이 큰 글자가 그 확률만큼 자주** 뽑힙니다. 이것을 "확률 분포에서 샘플링한다"고 말합니다.
          (레슨 3에서는 이 구간의 모양을 바꿔서 결과의 다양성을 조절하는 temperature를 직접 구현합니다.)
        `,
      );

      await predict('"나"로 시작해서 40글자를 만들면 어떤 글이 나올까요?');
      for (let i = 1; i <= 3; i++) box(`생성 ${i}`, ex.generate(counts, "나", 40));
      point(`
        단어 조각은 한국어처럼 보이지만, 문장으로는 엉망일 것입니다.
        실행할 때마다 결과가 다른 것은 sample()이 난수로 고르기 때문입니다.
      `);

      await ask(
        "우리 모델의 글이 LLM보다 훨씬 엉터리인 가장 큰 이유는 무엇일까요? (두 가지 이상 생각해 보세요)",
        `
          1. **보는 범위(컨텍스트)가 1글자입니다.** 우리 모델은 바로 앞 글자 하나만 보고 다음을 정합니다.
             "공원에 갔다"를 쓰다가 "에" 다음을 고를 때, 앞에 "공원"이 있었다는 사실을 모릅니다.
             LLM은 앞의 글 수천~수만 토큰을 한꺼번에 보고 다음 토큰을 정합니다.
          2. **데이터 양이 다릅니다.** 우리는 수백 글자, LLM은 수조 토큰을 학습합니다.
          3. **세는 방식으로는 한계가 있습니다.** 앞 글자 10개를 보려고 "10글자 조합"마다 횟수를 세면,
             조합이 너무 많아서 대부분 한 번도 본 적 없는 조합이 됩니다.
             LLM은 횟수를 외우는 대신, 비슷한 글끼리 비슷하게 처리하도록 **학습된 계산**으로 확률을 만듭니다.
             (임베딩, 학습, 어텐션 레슨에서 이 계산을 하나씩 만들어 봅니다.)
        `,
      );
    },
  },
  {
    title: "정리",
    run: async () => {
      say(`
        **이번 레슨에서 배운 것**
          - LLM은 지금까지의 글을 보고 **다음 토큰의 확률**을 계산한다.
          - 긴 답변은 "확률 계산 → 하나 고르기 → 붙이기"의 반복(**자기회귀 생성**)으로 만들어진다.
          - 채팅도 **템플릿으로 감싼 글을 이어 쓰는 것**이다.
          - 모델은 사실을 확인하지 않는다. 학습 데이터에서 그럴듯했던 것을 고를 뿐이다. (→ 환각)
          - 바이그램 모델은 같은 원리를 "글자 쌍 세기"로 구현한 가장 단순한 언어 모델이다.

        **이해도 확인: 퀴즈** (8문제, 80점 이상이면 통과)
          npm run quiz 1
        틀린 문제가 있으면 해설을 읽고, 교재의 해당 절을 다시 본 뒤 재도전하세요.
        진도는 npm run progress 로 확인할 수 있습니다.

        **다음 레슨: 토큰화**
          이번 레슨에서 "서울"은 어떤 때는 토큰 하나, 어떤 때는 "서"+"울" 두 토큰이었습니다.
          모델은 글을 왜, 어떻게 토큰으로 자를까요? 우리 모델처럼 한 글자씩 자르면 안 될까요?
          레슨 2에서는 실제 LLM이 쓰는 토큰화 방법(BPE)을 직접 구현합니다.

        질문에 적은 답은 notes/ 폴더에 기록되었습니다. Claude에게 "레슨 1 답 확인해줘"라고 하면 함께 살펴봅니다.
      `);
    },
  },
];
