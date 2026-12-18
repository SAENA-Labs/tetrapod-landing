export type Section = "erp" | "industries" | "ax" | "inference" | "board" | "zoom" | "parts" | "silicon" | "layers" | "flow";

export const sections = {
  erp: { en: "Record matching", ko: "기록 대조" },
  industries: { en: "Industries", ko: "산업별 사례" },
  ax: { en: "Evidence", ko: "근거 추적" },
  inference: { en: "Local inference", ko: "사내 추론" },
  board: { en: "Board", ko: "보드 연구" },
  zoom: { en: "3D chip tour", ko: "칩 3D 투어" },
  parts: { en: "Hardware", ko: "하드웨어" },
  silicon: { en: "Inside the chip", ko: "칩 내부" },
  layers: { en: "Exploded view", ko: "분해도" },
  flow: { en: "Data flow", ko: "흐름도" },
};
export const chipSections = {
  zoom: { en: "3D tour", ko: "3D 투어" },
  parts: { en: "Anatomy", ko: "카드 구조" },
  silicon: { en: "Silicon", ko: "칩 연산" },
  layers: { en: "Layers", ko: "분해도" },
  flow: { en: "Flow", ko: "흐름도" },
};
export const products = [
  { id: "erp", name: "ERP Connector", en: "Read-only review", ko: "ERP 기록 조회" },
  { id: "ax", name: "AX Software", en: "Human review", ko: "담당자 검토" },
  { id: "server", name: "sLLM Mini Box", en: "Candidate configuration", ko: "검토 중인 구성안" },
  { id: "gpu", name: "GPU AC", en: "Research concept", ko: "연구 중인 설계안" },
];

export const illustrations = {
  server: {
    en: {
      title: "Open rack server",
      label: "Open server with four gold GPU coolers and graphite backplates. Two black fans flank a silver fin stack between two banks of four green memory modules. A perforated silver panel covers the intake.",
      caption: "This candidate layout uses four GPUs. Move the slider to lift the cards and separate the two CPU fans from the cooling fins.",
      headline: "A full-size server for the company rack",
      body: "The Mini Box would run a small language model inside the company’s server room. The proposed machine needs rack space, power and managed airflow.",
      parts: [
        ["Rack and power", "Air enters through the tetrapod-shaped openings in the front panel. Fans move it past the cards and CPU. Rack clearance, power delivery and cooling must be sized together."],
        ["GPU modules", "Each gold heatsink covers a GPU card with its own memory for weights and working data. Running a model across several cards requires a plan for dividing the work."],
        ["CPU and system RAM", "The CPU schedules requests. The green memory modules hold files and inputs before transfer to GPU memory. Copper pipes carry heat from the CPU to the silver fins."],
        ["Local storage", "The plan uses local NVMe storage for model files and other persistent data. When a model starts, the server loads the required files into memory. The drives stay on site."],
      ],
      detail: "Candidate specifications",
      note: "The model, context length and number of simultaneous users affect GPU sizing. Rack dimensions, power and thermal limits remain open. This configuration can run independently of GPU AC.",
    },
    ko: {
      title: "랙 서버 내부",
      label: "금색 방열판과 흑연색 뒷판이 달린 GPU 네 장, 좌우로 네 개씩 꽂힌 녹색 메모리와 그 사이의 은색 CPU 방열핀, 검은색 팬 두 개가 보입니다. 전면에는 테트라포드 모양의 흡기구가 있습니다.",
      caption: "GPU 네 장을 장착한 구성 예시입니다. 슬라이더를 움직이면 카드가 올라오고 CPU 냉각팬 두 개가 방열핀에서 분리됩니다.",
      headline: "사내 서버실의 랙에 설치하는 대형 AI 서버",
      body: "sLLM Mini Box는 여러 장의 GPU를 사용해 소형 언어 모델을 사내에서 실행하도록 설계한 서버입니다. 설치할 랙의 여유 공간과 전원, 냉각 조건을 함께 검토합니다.",
      parts: [
        ["서버 섀시와 전원", "테트라포드 모양의 전면 흡기구로 공기가 들어옵니다. 팬이 공기를 GPU와 CPU 쪽으로 보냅니다. 랙의 여유 공간과 전력, 냉각 용량을 함께 검토합니다."],
        ["GPU 모듈", "금색 방열판 아래의 GPU 카드마다 모델 가중치와 작업 데이터를 담는 전용 메모리가 있습니다. GPU 여러 장으로 하나의 모델을 실행할 때는 연산과 데이터를 어떻게 나눌지 정해야 합니다."],
        ["CPU와 시스템 메모리", "CPU가 요청의 처리 순서를 정합니다. 모델 파일과 입력 데이터는 녹색 메모리 모듈을 거쳐 GPU 메모리로 이동합니다. 구리 히트파이프가 CPU의 열을 은색 방열핀으로 전달합니다."],
        ["로컬 저장장치", "서버 안의 NVMe 저장장치에 모델 파일과 데이터를 보관합니다. 모델을 실행할 때 필요한 파일을 메모리로 불러옵니다."],
      ],
      detail: "검토 중인 사양",
      note: "모델 크기, 한 번에 처리할 문맥의 길이, 동시 사용자 수에 따라 필요한 GPU 수가 달라집니다. 랙 규격과 전력, 냉각 조건은 검토 중입니다. 별도로 연구 중인 GPU AC를 장착하지 않아도 되는 구성안입니다.",
    },
  },
  card: {
    en: {
      title: "Fanless PCIe card",
      label: "A long expansion card with gold PCIe contacts, a vented mounting bracket and a single inference die inside a package beneath parallel cooling fins.",
      caption: "This concept separates the package for inspection. A single silicon die sits between the package substrate and the metal lid.",
      headline: "Model weights in the chip’s wiring",
      body: "GPUs normally fetch model weights from VRAM, often high-bandwidth memory (HBM). The proposed GPU AC chip would implement selected weights in gates and metal wiring. Its PCIe board would still need memory for activations and the key–value cache.",
      parts: [
        ["PCIe board", "The gold contacts connect the board to the server. Traces carry signals between the connector and the package. Nearby power components condition the supply for the chip."],
        ["Inference package", "The lower substrate connects the die’s fine contacts to wider connections on the board. The lid above it spreads heat from the die toward the cooler."],
        ["Silicon die", "Inside the package is one piece of silicon. The research question is whether a network of logic cells and metal connections could implement selected model coefficients directly."],
        ["Passive heatsink", "Closely spaced fins expose more surface to passing air. The card has no onboard fan. How much airflow the host must provide depends on heat output and the chassis."],
      ],
      detail: "What remains to be established",
      note: "The card is an industrial design study. The images illustrate a possible chip and package. The physical layout, fabrication process, cooling and measured performance remain unconfirmed.",
    },
    ko: {
      title: "냉각팬이 없는 PCIe 카드",
      label: "금색 PCIe 접점과 통풍구가 있는 확장 카드입니다. 길게 뻗은 방열핀 아래로 칩 패키지와 그 안의 실리콘 다이가 보입니다.",
      caption: "칩 패키지를 분리하면 아래쪽 기판과 위쪽 금속 덮개 사이에 실리콘 다이가 보입니다.",
      headline: "모델 가중치를 실리콘 회로로 구현하는 카드",
      body: "일반적인 GPU는 고대역폭 메모리(HBM) 같은 그래픽 메모리(VRAM)에서 가중치를 읽습니다. GPU AC는 일부 가중치를 논리 게이트와 금속 배선으로 구현하는 PCIe 카드 설계안입니다. 활성값과 키·값 캐시(KV 캐시)를 저장할 메모리는 여전히 필요합니다.",
      parts: [
        ["PCIe 보드", "금색 접점이 카드를 서버에 연결합니다. 보드의 배선이 커넥터와 패키지 사이에서 신호를 전달하고, 주변 전원부가 칩에 필요한 전압을 공급합니다."],
        ["추론 칩 패키지", "아래쪽 기판은 다이의 미세한 접점을 보드의 넓은 접점과 연결합니다. 위쪽 금속 덮개는 다이에서 나온 열을 넓게 퍼뜨려 방열판으로 전달합니다."],
        ["실리콘 다이", "다이는 회로를 새긴 실리콘 조각입니다. 논리 셀과 금속 배선을 어떻게 연결하느냐에 따라 특정한 값을 곱하는 연산을 회로에 담을 수 있습니다."],
        ["방열판", "촘촘한 금속 핀으로 공기와 닿는 면적을 넓혔습니다. 카드에 별도 팬을 달지 않는 설계이므로 칩의 발열량과 서버 내부의 공기 흐름을 함께 살펴야 합니다."],
      ],
      detail: "앞으로 확인할 항목",
      note: "카드 외형과 칩 내부는 연구 방향을 설명하는 예시입니다. 회로 배치와 제조 공정, 냉각 방식은 검토 중이며 실물로 성능을 확인하기 전입니다.",
    },
  },
  cmos: {
    en: {
      title: "CMOS inverter",
      label: "A simplified inverter in cross-section. The rear pMOS and front nMOS share gate input and drain output. Violet indicates the conducting branch.",
      caption: "A teaching model of one inverter. Violet marks the conducting branch. Spacing is exaggerated and some insulating layers are omitted.",
      parts: [
        ["Silicon and junctions", "The doped regions on either side of a channel form the source and drain. The rear pMOS sits in an n-type well. The front nMOS sits in a p-type region."],
        ["Gate and channel", "A thin insulator separates the gate from the silicon. Gate voltage controls whether a conducting channel forms between source and drain."],
        ["Contacts", "Short conductive plugs reach the source, gate and drain. They connect microscopic device regions to the metal wiring above them."],
        ["Metal interconnect", "The middle line links both gates to the input. The line on the right joins the drains at the output. Separate lines on the left lead to supply and ground."],
      ],
    },
    ko: {
      title: "CMOS 인버터",
      label: "CMOS 인버터를 단순화한 단면입니다. 뒤쪽 pMOS와 앞쪽 nMOS가 게이트 입력과 드레인 출력을 공유합니다. 전류가 흐를 수 있는 쪽을 보라색으로 표시합니다.",
      caption: "인버터 한 개의 원리를 보여 주는 교육용 모형입니다. 보라색은 전류가 흐를 수 있는 경로입니다. 간격을 넓히고 일부 절연층은 생략했습니다.",
      parts: [
        ["실리콘과 접합부", "채널 양쪽에 불순물을 넣은 영역이 소스와 드레인입니다. 뒤쪽 pMOS는 n형 영역에, 앞쪽 nMOS는 p형 영역에 만듭니다."],
        ["게이트와 채널", "게이트와 실리콘 사이에는 얇은 절연막이 있습니다. 게이트 전압에 따라 소스와 드레인 사이에 전류가 흐르는 통로가 열리거나 닫힙니다."],
        ["접점", "짧은 전도성 기둥이 소스와 게이트, 드레인에 닿습니다. 실리콘 위의 작은 소자를 위쪽 금속 배선에 연결하는 부분입니다."],
        ["금속 배선", "가운데 금속선이 양쪽 게이트에 같은 입력을 전달합니다. 오른쪽 배선은 두 드레인을 하나의 출력으로 연결합니다. 왼쪽 두 선은 각각 전원과 접지에 이어집니다."],
      ],
    },
  },
};

export const specs = [
  { en: "GPU", ko: "GPU", value: "RTX PRO 6000 Blackwell" },
  { en: "Memory per GPU", ko: "GPU 한 장당 메모리", value: "96 GB" },
  { en: "GPU count", ko: "GPU 수량(장)", value: "2–4" },
  { en: "CPU", ko: "CPU", value: "Xeon Platinum", cores: 24 },
  { en: "System RAM", ko: "시스템 메모리", value: "512 GB" },
  { en: "Local storage", ko: "로컬 저장장치", value: "1 TB + 3.5 TB" },
  { en: "Network", ko: "네트워크", value: "10 GbE" },
];

export const flows = [
  {
    en: {
      title: "Why are two items missing?",
      steps: [
        ["Set the scope", "A buyer checks order P-017 for one site. The connector reads only the records the buyer can access."],
        ["Compare records", "The order says 24 units. The ledger says 22. A duplicate or missing line would need investigation before comparing totals."],
        ["Hold the exception", "The buyer sees both source records and a difference of two units. The ledger stays unchanged while the buyer checks the delivery."],
      ],
    },
    ko: {
      title: "발주서에는 24개, 원장에는 왜 22개일까요?",
      steps: [
        ["조회 범위 지정", "구매 담당자가 사업장을 선택하고 발주번호 P-017을 조회합니다. ERP Connector는 담당자에게 조회 권한이 있는 기록만 읽습니다."],
        ["기록 대조", "빠지거나 중복된 항목이 있는지 먼저 확인합니다. 이 사례에서는 발주한 부품이 24개인데 원장에는 22개만 기록돼 있습니다."],
        ["입고 내역 확인", "담당자가 두 기록을 나란히 보고 나머지 2개가 아직 도착하지 않았는지, 입고 기록이 빠졌는지 확인합니다. 원장은 자동으로 수정하지 않습니다."],
      ],
    },
  },
  {
    en: {
      title: "Who approves the discrepancy report?",
      steps: [
        ["Gather evidence", "A buyer asks for a note about order P-017. AX collects the permitted order and ledger entries, retaining their source versions."],
        ["Draft the note", "The model reports a two-unit difference and cites both entries. The cause remains open until the receiving team provides evidence."],
        ["Record a decision", "A reviewer approves the note or puts it on hold with a reason. The review record retains the decision, the reviewer and the supporting material."],
      ],
    },
    ko: {
      title: "AI가 작성한 보고서는 누가 승인할까요?",
      steps: [
        ["근거 수집", "구매 담당자가 발주번호 P-017에 관한 보고서를 요청합니다. AI 에이전트는 허용된 범위에서 발주서와 원장 내역을 찾아 출처와 버전을 기록합니다."],
        ["초안 작성", "AI 에이전트가 두 기록을 인용해 원장 수량이 발주 수량보다 2개 적다고 보고합니다. 입고 내역을 확인하기 전에는 원인을 단정하지 않습니다."],
        ["결재", "결재자가 근거 자료를 확인한 뒤 보고서를 승인하거나 사유를 적고 보류합니다. 누가 어떤 근거로 결정을 내렸는지 기록합니다."],
      ],
    },
  },
  {
    en: {
      title: "Where is the draft written?",
      steps: [
        ["Prepare the request", "AX passes the question and permitted ERP excerpts over the local network. The CPU schedules work and selects the model."],
        ["Run local inference", "The server stages model files in RAM and moves working data into GPU memory. A role-specific LoRA adapter could adjust behavior while keeping the base model intact."],
        ["Return for approval", "The GPU-generated draft goes back to AX. A reviewer compares it with the original records before deciding how to proceed."],
      ],
    },
    ko: {
      title: "보고서 초안은 어디에서 작성할까요?",
      steps: [
        ["요청 준비", "AX Software가 질문과 조회 권한이 있는 ERP 기록을 사내망으로 서버에 보냅니다. 서버의 CPU가 요청을 처리할 순서와 사용할 모델을 정합니다."],
        ["사내 서버에서 초안 작성", "서버가 모델을 메모리에 불러오면 GPU가 추론을 맡습니다. LoRA 어댑터를 쓰면 기본 모델을 그대로 두고 업무에 맞게 응답 방식을 조정할 수 있습니다."],
        ["담당자 검토", "서버가 초안을 AX Software로 보냅니다. 담당자가 원본 기록과 대조한 뒤 승인 여부를 결정합니다."],
      ],
    },
  },
  {
    en: {
      title: "What changes from token to token?",
      steps: [
        ["Read a new activation", "Each step supplies new numerical inputs. The key–value cache holds information from earlier tokens so that later steps can reuse it."],
        ["Apply a fixed coefficient", "The proposed logic applies a chosen weight to each input. The connections stay the same as signals change. An accumulator combines these weighted contributions."],
        ["Add a role adjustment", "If the design includes a variable adapter, its contribution can be added separately. Changing the adapter or the context leaves the fixed circuit intact."],
      ],
    },
    ko: {
      title: "다음 토큰을 계산할 때 무엇이 바뀔까요?",
      steps: [
        ["새 입력값 전달", "언어 모델이 토큰을 하나씩 처리할 때마다 입력값이 달라집니다. 앞서 처리한 토큰의 정보는 키·값 캐시(KV 캐시)에 저장해 다음 계산에 다시 씁니다."],
        ["고정 가중치 적용", "회로에 정해 둔 가중치를 각 입력값에 곱하고, 그 결과를 누산기에서 더합니다. 입력값이 달라져도 배선은 그대로입니다."],
        ["역할별 보정", "업무별로 어댑터를 쓰는 경우에는 어댑터가 계산한 보정값을 따로 더합니다. 어댑터나 대화 내용이 바뀌어도 고정 회로는 그대로입니다."],
      ],
    },
  },
];
