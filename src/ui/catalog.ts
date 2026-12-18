export type Locale = "en" | "ko";
export type Product = {
  name: string;
  asset?: "server" | "gpu";
  en: ProductCopy;
  ko: ProductCopy;
};
type ProductCopy = {
  field: string;
  body: string;
  layers: [string, string, string];
};

export const products: Product[] = [
  {
    name: "ERP Connector",
    en: {
      field: "Enterprise data",
      body: "When a team checks a transaction, which record should it trust? We’re testing ways to retrieve the relevant ERP data and compare it with the ledger.",
      layers: ["Input", "Mapping", "Output"],
    },
    ko: {
      field: "기업 데이터",
      body: "거래 내역을 확인할 때 어떤 기록을 기준으로 삼아야 할까요? 업무에 필요한 ERP 데이터를 조회해 원장과 대조하는 방식을 시험하고 있습니다.",
      layers: ["입력", "매핑", "출력"],
    },
  },
  {
    name: "AX Software",
    en: {
      field: "AI workflows",
      body: "An AI-assisted task can start with a request and end with a human decision. We’re designing a workflow that connects the request, the approval and the audit trail.",
      layers: ["Interface", "Workflow", "Model"],
    },
    ko: {
      field: "AI 업무 흐름",
      body: "AI가 업무를 돕더라도 누가 무엇을 승인했는지 확인할 수 있어야 합니다. 업무 요청부터 승인과 감사 기록까지 이어지는 흐름을 설계하고 있습니다.",
      layers: ["인터페이스", "업무 흐름", "모델"],
    },
  },
  {
    name: "sLLM Mini Box",
    asset: "server",
    en: {
      field: "Local inference",
      body: "A full-size, multi-GPU server for a company’s own server room. The proposed design would run language models on site for AX and ERP tasks.",
      layers: ["Cover", "GPU modules", "Chassis"],
    },
    ko: {
      field: "현장 추론",
      body: "사내 서버실에 설치하는 대형 멀티 GPU 서버입니다. AX와 ERP 업무에 필요한 언어 모델을 사내에서 실행하는 구성을 검토하고 있습니다.",
      layers: ["덮개", "GPU 모듈", "섀시"],
    },
  },
  {
    name: "GPU AC",
    asset: "gpu",
    en: {
      field: "AI acceleration",
      body: "We’re researching an inference card that would encode fixed model weights in silicon. The goal is to move less data during repeated calculations.",
      layers: ["Heatsink", "Inference chip", "Board"],
    },
    ko: {
      field: "AI 연산 가속",
      body: "모델의 고정 가중치를 실리콘 회로에 반영하는 추론 가속 카드를 연구합니다. 반복 계산에서 데이터 이동을 줄이는 것이 목표입니다.",
      layers: ["방열판", "추론 칩", "기판"],
    },
  },
];

export const ui = {
  en: {
    mission: "Our work",
    summary: "We’re exploring how AI can work with the records, approvals and hardware that businesses already rely on.",
    home: "Overview",
    index: "Index",
    close: "Close",
    start: "Scroll to explore",
    sound: "Sound",
    on: "On",
    off: "Off",
    next: "Next",
    prev: "Previous",
    ai: "Ask AI",
    promptTitle: "Explain TETRAPOD",
    promptIntro: "Copy this prompt into your AI assistant. It includes all four product descriptions.",
    copy: "Copy prompt",
    copied: "Copied",
    manual: "Select the text and copy it manually.",
    layers: "Exploded view",
    assemble: "Reassemble",
    gallery: "Gallery",
    views: ["Three-quarter", "Front", "Detail"],
  },
  ko: {
    mission: "연구 방향",
    summary: "기업이 매일 쓰는 기록과 승인 절차, 현장의 장비에 AI를 어떻게 연결할 수 있을지 연구합니다.",
    home: "처음으로",
    index: "목차",
    close: "닫기",
    start: "스크롤해 둘러보기",
    sound: "소리",
    on: "켜짐",
    off: "꺼짐",
    next: "다음",
    prev: "이전",
    ai: "AI에게 묻기",
    promptTitle: "TETRAPOD 해설",
    promptIntro: "아래 내용을 복사해 사용하는 AI에 붙여 넣으세요. 네 가지 제품 설명이 함께 들어 있습니다.",
    copy: "프롬프트 복사",
    copied: "복사 완료",
    manual: "텍스트를 선택해 직접 복사하세요.",
    layers: "분해 보기",
    assemble: "다시 조립",
    gallery: "갤러리",
    views: ["사선", "정면", "세부"],
  },
};

export function makePrompt(lang: Locale) {
  const instruction =
    lang === "ko"
      ? "아래 TETRAPOD 사이트 설명만을 토대로, 비전문가에게 한국어로 해설해 주세요. 각 제품이 풀고자 하는 문제와 네 제품의 차이를 설명해 주세요. 하나의 가상 업무 사례로 서로 어떻게 연결될 수 있는지 보여 주되, 가정과 실제 설명을 구분해 주세요. 출시 여부, 성능, 호환성이나 실제 장비 사양을 추측하지 마세요. 마지막에는 도입 전에 확인할 질문을 정리해 주세요."
      : "Explain the TETRAPOD website to a nontechnical reader in English using only the descriptions below. What problem does each product address? How do they differ? Use one hypothetical business task to show how they might fit together. Distinguish that example from the stated work. Do not infer availability, performance, compatibility or hardware specifications. End with questions a prospective customer should ask.";
  return [
    instruction,
    "Saena Labs, Inc. / TETRAPOD",
    ui[lang].summary,
    ...products.map((p) => p.name + " — " + p[lang].body),
    lang === "ko"
      ? "GPU AC는 별도 연구 과제입니다. Mini Box의 기본 부품으로 가정하지 마세요. 팬리스 카드와 트랜지스터 이미지는 연구 방향을 설명하는 시각화입니다."
      : "GPU AC is a separate research project. Do not assume it is installed in the Mini Box. The fanless card and transistor imagery illustrate research ideas.",
  ].join("\n\n");
}
