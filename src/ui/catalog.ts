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
      field: "ERP data connections",
      body: "We’re testing ways to link related records across an ERP system and a ledger. A reviewer can compare the figures without editing the originals.",
      layers: ["Input", "Mapping", "Output"],
    },
    ko: {
      field: "ERP 데이터 연결",
      body: "ERP와 원장에서 같은 거래를 찾아 연결하는 방식을 시험하고 있습니다. 담당자가 원본을 그대로 두고 수량이나 금액을 대조할 수 있도록 합니다.",
      layers: ["자료 조회", "항목 연결", "대조 결과"],
    },
  },
  {
    name: "AX Software",
    en: {
      field: "AI agents for teams",
      body: "We’re designing AI agents to compare documents across teams and draft reports for review. People check the sources and decide whether to approve each draft.",
      layers: ["Interface", "Workflow", "Model"],
    },
    ko: {
      field: "사내 AI 에이전트",
      body: "여러 부서의 문서를 비교해 보고서 초안을 작성하는 AI 에이전트를 설계하고 있습니다. 담당자가 근거 자료를 직접 확인하고 승인 여부를 결정합니다.",
      layers: ["업무 화면", "결재 절차", "AI 모델"],
    },
  },
  {
    name: "sLLM Mini Box",
    asset: "server",
    en: {
      field: "On-site inference",
      body: "A full-size, multi-GPU server for a company’s own server room. The proposed design would run language models on site for AX and ERP tasks.",
      layers: ["Cover", "GPU modules", "Chassis"],
    },
    ko: {
      field: "사내 AI 서버",
      body: "사내 서버실에 설치하는 대형 AI 서버입니다. 여러 장의 GPU로 소형 언어 모델을 실행해 AX와 ERP 업무에 필요한 데이터를 사내에서 처리하도록 설계하고 있습니다.",
      layers: ["상판", "GPU 모듈", "섀시"],
    },
  },
  {
    name: "GPU AC",
    asset: "gpu",
    en: {
      field: "Model weights in silicon",
      body: "We’re researching how to build selected model weights into a chip’s gates and wiring. A GPU typically reads these weights from VRAM, which can use HBM.",
      layers: ["Heatsink", "Inference chip", "Board"],
    },
    ko: {
      field: "가중치를 새긴 실리콘 칩",
      body: "모델의 일부 가중치 자체를 실리콘 칩의 논리 게이트와 배선으로 구현하는 방법을 연구합니다. 일반적인 GPU는 HBM 같은 그래픽 메모리(VRAM)에서 이 가중치를 읽습니다.",
      layers: ["방열판", "추론 칩", "기판"],
    },
  },
];

export const ui = {
  en: {
    mission: "Our work",
    summary: "We’re exploring how AI can work with the records, approvals and hardware that businesses already rely on.",
    home: "Overview",
    close: "Close",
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
  },
  ko: {
    mission: "우리가 하는 일",
    summary: "발주 내역을 대조하고 문서를 결재하는 데 AI를 어떻게 활용할지, 사내에서 AI를 실행하려면 어떤 장비가 필요할지 연구합니다.",
    home: "처음으로",
    close: "닫기",
    next: "다음",
    prev: "이전",
    ai: "AI에게 묻기",
    promptTitle: "TETRAPOD가 궁금하신가요?",
    promptIntro: "아래 질문에 네 가지 제품 설명을 담았습니다. 복사해서 사용 중인 AI 대화창에 붙여 넣으세요.",
    copy: "질문 복사",
    copied: "복사했습니다",
    manual: "글을 선택한 뒤 직접 복사해 주세요.",
    layers: "분해 보기",
    assemble: "다시 조립",
    gallery: "사진 보기",
  },
};

export function makePrompt(lang: Locale) {
  const instruction =
    lang === "ko"
      ? "아래 TETRAPOD 소개만 읽고, 네 가지 제품이 각각 어떤 일을 돕고 서로 어떻게 다른지 한국어로 쉽게 설명해 주세요. 실제로 있을 법한 업무를 하나 예로 들어 제품들을 어떻게 활용할 수 있을지 보여 주세요. 제품 소개에 나온 내용과 설명을 위해 가정한 부분은 구분해 주세요. 출시 여부나 성능, 호환성, 장비 사양은 추측하지 말고, 도입 전에 확인하면 좋을 질문으로 마무리해 주세요."
      : "Explain the TETRAPOD website to a nontechnical reader in English using only the descriptions below. What problem does each product address? How do they differ? Use one hypothetical business task to show how they might fit together. Distinguish that example from the stated work. Do not infer availability, performance, compatibility or hardware specifications. End with questions a prospective customer should ask.";
  return [
    instruction,
    "Saena Labs, Inc. / TETRAPOD",
    ui[lang].summary,
    ...products.map((p) => p.name + " — " + p[lang].body),
    lang === "ko"
      ? "GPU AC는 별도로 연구하는 가속 카드입니다. Mini Box에 기본으로 들어간다고 가정하지 마세요. 팬이 없는 카드와 트랜지스터 그림은 연구 방향을 설명하기 위한 예시입니다."
      : "GPU AC is a separate research project. Do not assume it is installed in the Mini Box. The fanless card and transistor imagery illustrate research ideas.",
  ].join("\n\n");
}
