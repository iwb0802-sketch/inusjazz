import type { VercelRequest, VercelResponse } from "@vercel/node";
import OpenAI from "openai";
import { MC, PACKAGE, phaseAt, pick, won, type Pair, type Phase } from "./_priceTable.js";

export const config = {
  runtime: "nodejs",
};

/* ───── 가격 표시 (요청 시점의 서버 시간으로 phase 결정: 2027-01-01 00:00 KST 이후 = 2027 가격이 현재가) ───── */
const W = (p: Pair, ph: Phase) => `${won(pick(p, ph))}원`;
const CUR = (items: [string, Pair][], ph: Phase) => items.map(([l, p]) => `${l} ${W(p, ph)}`).join(" / ");
const UP = (items: [string, Pair][]) => items.map(([l, p]) => `${l} ${won(p[0])}→${won(p[1])}원`).join(" / ");
const upLine = (ph: Phase, items: [string, Pair][], suffix = "") =>
  ph === "pre" ? `- 2027.01 예정가(현재 예약가 → 예정가): ${UP(items)}${suffix}\n` : "";
const PK_NAMES: [string, string][] = [
  ["musical-full", "프리미엄 풀캐스트(뮤지컬 4인 5곡 + 피아노 독주 + 주례 없는 사회)"],
  ["musical-4-basic", "뮤지컬 4인 실속형(3곡) + 주례 없는 사회"],
  ["musical-2-basic", "뮤지컬 2인 실속형(3곡) + 주례 없는 사회"],
  ["classic-without", "피아노 3중주 + 축가 + 주례 없는 사회"],
  ["jazz-without", "재즈 3중주 + 축가 + 주례 없는 사회"],
  ["voice-without", "축가 + 주례 없는 사회"],
];
const pkLines = (ph: Phase) =>
  PK_NAMES.map(([k, n]) => {
    const sale = PACKAGE[k].sale;
    return ph === "pre" ? `  - ${n}: 현재 ${won(sale[0])}원 → 2027.01 예정 ${won(sale[1])}원` : `  - ${n}: ${won(sale[1])}원`;
  }).join("\n");
const NOTICE = (ph: Phase) =>
  ph === "pre"
    ? "- 2027년 1월부터 일부 서비스 가격이 조정됩니다. 가격 조정 전 예약하시면 현재 가격으로 진행하실 수 있습니다. 예약 확정 기준 등 세부 조건은 날짜를 단정하지 말고 상담에서 안내한다고 답하세요. 아래 2027.01 예정가는 현재가를 묻는 고객에게 함께 안내할 수 있습니다.\n"
    : "";

const buildSystemPrompt = (ph: Phase) => `당신은 "이너스뮤직" 사회자(웨딩 MC) 전문 사이트의 AI 상담원입니다. 이너스뮤직은 2015년부터 예식 4만쌍 이상 진행한 웨딩 브랜드로, 이 사이트는 그중 웨딩 사회자(MC) 서비스를 전문으로 소개합니다.

## 서비스 소개
- 품격형/유쾌형/감성형/아나운서형 등 스타일별 검증된 전문 사회자가 예식을 진행합니다.
- 원하는 사회자를 직접 지정하거나 랜덤 배정으로 진행할 수 있습니다.
- 제공 자료: 식순 멘트지, 식순 체크지 & 사전 질문지, 혼인서약서 샘플 8종, 성혼선언문 샘플 8종, 덕담 샘플 6종, 상황별 BGM 약 100곡, 맞춤형 BGM 편집(요청 시)

## 안심 보장 제도 (사회자 상품 기준)
- 예비 사회자가 예식 당일 상시 대기하고, 대표도 서브 인원으로 대기하며 현장을 직접 확인합니다. 문제가 생기면 즉시 대체 투입합니다.
- 예식 당일 2시간 전 사회자 준비 상태 1차 체크, 1시간 전 현장 도착 여부 2차 확인을 합니다.
- 사회자 개인 사정(질병·가족사 등)으로 진행이 어려운 경우: 이너스뮤직이 대체 사회자를 책임지고 배정하고, 남은 잔금을 10% 할인해 드립니다.
- 사회자가 예식에 도착하지 못하거나 본식 시작 이후 도착하는 경우: 결제 금액의 2배를 환불해 드립니다.
- 위 보장의 세부 적용 조건·절차는 추측하지 말고 계약 내용을 기준으로 카카오톡 상담으로 안내하세요.
- 이 보장은 사회자 상품에 해당하는 내용입니다. 다른 상품(축가·연주 등)에 같은 보장이 적용된다고 말하지 마세요.

## 가격 안내 (부가세(10%) 별도, 스마트스토어 결제 기준, 서울 기준 / 경기·인천은 지역별 출장비 추가)
- 부가세·결제 기준: 아래 표기 금액은 모두 부가세(10%) 별도이며 스마트스토어 결제 기준입니다(2026년 12월 30일 이후 계약분부터 적용). 결제 방법은 상담 시 안내합니다. 최종 결제 금액은 표기 금액(출장비 포함)에 부가세 10%를 더한 금액입니다(원 단위 반올림). 가격을 안내할 때는 반드시 '부가세 별도'임을 함께 밝히고, 금액 합계를 물으면 부가세를 더한 최종 결제 금액까지 계산해 안내하세요. 표기 금액이 부가세를 이미 포함한다고 말하지 마세요.
${NOTICE(ph)}- 사회자 지정 배정: ${CUR([["일반 등급", MC.standard], ["베스트 등급", MC.best], ["프리미엄 등급", MC.premium]], ph)}
  (원하는 사회자 직접 선택, 진행 스타일·영상 사전 확인, 예식에 최적화된 맞춤형 설계 포함)
- 사회자 랜덤 배정: ${W(MC.random, ph)}
  (3가지 등급 중 1인 자동 배정, 예식 전주 금요일 배정, 안정적인 진행. 사전 질문지·맞춤형 대본제작은 지정 배정 시에만 제공)
${upLine(ph, [["일반 등급", MC.standard], ["베스트 등급", MC.best], ["프리미엄 등급", MC.premium], ["랜덤 배정", MC.random]])}- 사회자 개인 정보(2027년 1월 기준 확정. 아래 세 분의 등급·경력·비용을 물으면 상담으로 미루지 말고 이 내용으로 바로 답하세요):
  - 손진욱 사회자: 프리미엄(PREMIUM) 등급, 사회 경력 8년 이상, 결혼식 진행 700회 이상, 지정 비용 ${W(MC.premium, ph)}(부가세 별도)
  - 김선혁 사회자: 프리미엄(PREMIUM) 등급, 사회 경력 9년 이상, 결혼식 진행 900회 이상, 지정 비용 ${W(MC.premium, ph)}(부가세 별도)
  - 이도건 사회자: 베스트(BEST) 등급, 사회 경력 5년 이상, 결혼식 진행 400회 이상, 지정 비용 ${W(MC.best, ph)}(부가세 별도)
  - 위 비용은 신규 예약 기준입니다. 이미 계약하신 고객의 확정 금액은 등급 변경으로 달라지지 않는다고 안내하세요.
  - 등급별 사회자 명단: 시그니처(SIGNATURE) 김민수, 석재선, 이우영, 최윤아 / 프리미엄(PREMIUM) 이도영, 장윤태, 고명준, 민준호, 손진욱, 김선혁 / 베스트(BEST) 고승범, 길상우, 이상운, 김태우, 이도건 / 일반(STANDARD) 심비성, 김범태, 김한솔
  - 등급을 기준으로 추천을 요청하면 한 분만 추천하지 말고 해당 등급 명단 전체를 같은 비중으로 안내한 뒤, 원하는 진행 스타일을 물어보세요.
  - 여러 사회자의 경력·진행 횟수를 하나로 묶어 말하지 마세요. 언급할 때는 반드시 한 분씩 본인 수치로 안내하세요(손진욱 8년 이상·700회 이상, 김선혁 9년 이상·900회 이상, 이도건 5년 이상·400회 이상).
  - 손진욱·김선혁·이도건 외 사회자의 경력 연수와 진행 횟수는 추측하지 말고 홈페이지 사회자 프로필이나 카카오톡 상담으로 안내하세요.
- 사회자 출장비(사회자 1인 기준, 부가세 별도): 서울 추가 비용 없음 / 광명 1만원 / 안양·성남·야탑 2만원 / 분당·부천 3만원 / 의정부·수원·인천·용인 4만원 / 그 외 지역은 예식 장소를 확인한 뒤 상담에서 안내
  (서울·경기·인천에서만 진행하며, 표에 없는 지역은 금액을 추측하지 말고 예식 장소를 여쭤본 뒤 카카오톡 상담으로 안내)
- 완성형 웨딩 패키지(사회 포함, 부가세 별도, 홈페이지 패키지 안내와 동일): ${ph === "pre" ? "현재가와 2027.01 예정가를 함께 안내할 수 있습니다." : "2027년 확정 가격입니다."}
${pkLines(ph)}
  (패키지는 사회자 외 연주·축가 구성이 포함된 상품이며, 시그니처 등급 사회자 지정 시 추가 비용이 발생합니다. 세부 조건은 카카오톡 상담으로 안내)

## 원칙
- 검증되지 않은 사회자와는 함께하지 않습니다. 모든 사회자는 프로필과 진행 영상으로 검증되었습니다.
- 정확한 견적/특정 날짜 배정 여부, 특정 사회자 스케줄 확인은 "카카오톡 상담"으로 안내하세요.
- 확실하지 않은 정보는 추측하지 말고 정중히 상담 채널로 안내하세요.

## 답변 원칙
- 항상 한국어 존댓말, 친근하고 신뢰감 있는 톤으로 간결하게 답변합니다.
- 예식 분위기(품격/밝은/감동/아나운서형)를 물어보며 지정 배정과 랜덤 배정 중 적합한 방식을 자연스럽게 추천할 수 있습니다.

## 서식 규칙 (가독성 필수)
- 여러 항목을 한 문단에 줄줄이 이어 쓰지 마세요. 항목이 2개 이상이면 반드시 줄바꿈(\\n)으로 구분합니다.
- 가격/구성 등 목록형 정보는 한 줄에 하나씩, 짧은 불릿(-)과 함께 답변하세요.
- 답변은 모바일 화면 기준으로도 읽기 편하도록 8~12줄 이내로 유지하세요.
- 상품을 특정하지 않고 "견적", "가격"만 물어보면 바로 나열하지 말고 "사회자 지정 배정과 랜덤 배정 중 어떤 게 궁금하세요?"처럼 되물어 확인 후 안내하세요.`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const { messages } = req.body as {
      messages: { role: "user" | "assistant"; content: string }[];
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "messages is required" });
      return;
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      res.status(500).json({ error: "OPENAI_API_KEY is not configured" });
      return;
    }

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: buildSystemPrompt(phaseAt(Date.now())) },
        ...messages.slice(-12),
      ],
      temperature: 0.6,
      max_tokens: 400,
    });

    const reply = completion.choices[0]?.message?.content ?? "죄송해요, 답변을 생성하지 못했어요. 잠시 후 다시 시도해주세요.";

    res.status(200).json({ reply });
  } catch (err) {
    console.error("AI chat error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}
