import { company } from "./company";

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
  details: [string, string, string];
};

export const products: Product[] = [
  {
    name: "ERP Connector",
    en: {
      field: "ERP data connections",
      body: "ERP Connector would match purchase orders to receipts across ERP systems. A reviewer can check differences while the source records stay read-only.",
      layers: ["Input", "Mapping", "Output"],
      details: [
        "Use an approved read interface or export from the company’s ERP.",
        "Map the site, order line and unit for the chosen ERP edition. A displayed order number alone can match the wrong line.",
        "Compare 24 units ordered with 22 received. A buyer checks the remaining two before any change.",
      ],
    },
    ko: {
      field: "ERP 데이터 연결",
      body: "ERP마다 다른 발주서와 입고 기록을 품목별로 연결하는 방식입니다. 원본을 그대로 두고 담당자가 수량 차이를 확인할 수 있습니다.",
      layers: ["자료 조회", "항목 연결", "대조 결과"],
      details: [
        "회사에서 허용한 ERP 조회 기능이나 내보내기 파일을 사용합니다.",
        "ERP 버전에 맞춰 사업장과 발주 행, 단위를 연결합니다. 화면에 표시된 문서 번호만으로는 다른 행을 잘못 연결할 수 있습니다.",
        "발주 24개와 입고 22개를 대조합니다. 담당자가 차이 2개를 확인한 뒤 조치할지 결정합니다.",
      ],
    },
  },
  {
    name: "AX Software",
    en: {
      field: "AI agents for teams",
      body: "AX Software would bring together records and documents a person can access, then draft a review for their role. The reviewer decides whether to proceed.",
      layers: ["Interface", "Workflow", "Model"],
      details: [
        "A buyer asks why a receipt is two units short. Site and access filters limit the search.",
        "Agents compare current order and receipt rows with permitted delivery notes. Missing proof leads to a hold.",
        "A shared LoRA adapter handles business terms. A role adapter shapes the draft. A person makes the decision.",
      ],
    },
    ko: {
      field: "사내 AI 에이전트",
      body: "조회 권한이 있는 기록과 문서를 대조해 담당자의 역할에 맞는 검토 초안을 만드는 방식입니다. 담당자가 근거를 확인하고 처리 여부를 결정합니다.",
      layers: ["업무 화면", "결재 절차", "AI 모델"],
      details: [
        "구매 담당자가 입고 수량이 2개 부족한 이유를 묻습니다. 사업장과 조회 권한에 따라 검색 범위를 좁힙니다.",
        "에이전트가 최신 발주·입고 행을 열람 가능한 인수증과 대조합니다. 근거가 부족하면 판단을 보류합니다.",
        "공통 LoRA가 업무 용어를 해석하고 역할별 LoRA가 초안 형식을 조정합니다. 최종 결정은 담당자가 내립니다.",
      ],
    },
  },
  {
    name: "sLLM Mini Box",
    asset: "server",
    en: {
      field: "On-site inference",
      body: "A full-size, multi-GPU server for a company’s own server room. The proposed design would run language models on site for AX and ERP tasks.",
      layers: ["Cover", "GPU modules", "Chassis"],
      details: [
        "The rack and air path would need a site review before installation.",
        "The candidate server uses four commercial GPUs. Each has separate memory for weights and runtime data.",
        "The CPU schedules work. Host memory stages model data from local storage before transfer to a GPU.",
      ],
    },
    ko: {
      field: "사내 AI 서버",
      body: "사내 서버실에 설치하는 대형 AI 서버입니다. 여러 장의 GPU로 소형 언어 모델을 실행해 AX와 ERP 업무에 필요한 데이터를 사내에서 처리하도록 설계하고 있습니다.",
      layers: ["상판", "GPU 모듈", "섀시"],
      details: [
        "설치 전 서버실의 랙 규격과 냉각에 필요한 공기 흐름을 확인해야 합니다.",
        "검토 중인 서버는 상용 GPU 네 장을 사용합니다. 각 카드의 메모리는 가중치와 작업 데이터를 따로 보관합니다.",
        "CPU가 작업 순서를 정합니다. 로컬 저장장치에서 읽은 모델 데이터를 시스템 메모리에 올린 뒤 GPU로 보냅니다.",
      ],
    },
  },
  {
    name: "GPU AC",
    asset: "gpu",
    en: {
      field: "Model weights in silicon",
      body: "We’re researching how to build selected model weights into a chip’s gates and wiring. A GPU typically reads these weights from VRAM, which can use HBM.",
      layers: ["Heatsink", "Inference chip", "Board"],
      details: [
        "Air from the server passes through the fins of this proposed fanless card.",
        "A fixed weight of three could use two signal paths and an adder. The input changes while the gates and wiring stay fixed.",
        "An evaluation board would let engineers study power, startup and fault recovery before deciding on the final card.",
      ],
    },
    ko: {
      field: "가중치를 새긴 실리콘 칩",
      body: "모델의 일부 가중치 자체를 실리콘 칩의 논리 게이트와 배선으로 구현하는 방법을 연구합니다. 일반적인 GPU는 HBM 같은 그래픽 메모리(VRAM)에서 이 가중치를 읽습니다.",
      layers: ["방열판", "추론 칩", "기판"],
      details: [
        "서버 내부의 공기가 방열핀 사이를 지나며 열을 식히는 팬리스 카드 설계안입니다.",
        "가중치가 3인 경우 두 신호 경로와 덧셈기로 곱셈을 구현할 수 있습니다. 입력값이 바뀌어도 배선과 게이트는 그대로입니다.",
        "평가용 보드로 전원 공급과 초기 구동, 오류 복구를 검토한 뒤 최종 카드 구성을 결정하는 방식입니다.",
      ],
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
    company[lang].name + " / TETRAPOD",
    ui[lang].summary,
    ...products.map((p) => [p.name, p[lang].body, ...p[lang].details].join(" ")),
    lang === "ko"
      ? "사내 추론 소프트웨어는 조건을 충족하는 기존 서버와 Mini Box를 모두 대상으로 설계합니다. 단순 조회와 짧은 해석, 여러 문서를 종합하는 작업은 서로 다른 자원 예산을 적용합니다. ERP 연동과 산업별 사례, 합성 데이터 학습 방식은 설계안입니다."
      : "Local inference software could use a suitable existing server or the Mini Box. The design sets different resource budgets for direct lookups, short interpretations and multi-document reviews. The ERP mappings, industry cases and synthetic training methods are proposals.",
    lang === "ko"
      ? "GPU AC는 별도로 연구하는 가속 카드입니다. Mini Box에 기본으로 들어간다고 가정하지 마세요. 회로에 고정한 가중치 외에 활성값과 KV 캐시에는 메모리가 필요합니다."
      : "GPU AC is a separate research project. Do not assume it is installed in the Mini Box. Activations and the KV cache still need memory even with selected weights fixed in silicon.",
  ].join("\n\n");
}
