export type Section = "parts" | "silicon" | "layers" | "flow";

export const sections = {
  parts: { en: "Hardware", ko: "하드웨어" },
  silicon: { en: "Inside the chip", ko: "칩 내부" },
  layers: { en: "Exploded view", ko: "분해도" },
  flow: { en: "Data flow", ko: "흐름도" },
};
export const products = [
  { id: "erp", name: "ERP Connector", en: "Read-only review", ko: "읽기 전용 대조" },
  { id: "ax", name: "AX Software", en: "Human review", ko: "담당자 검토" },
  { id: "server", name: "sLLM Mini Box", en: "Candidate configuration", ko: "구성 검토안" },
  { id: "gpu", name: "GPU AC", en: "Research concept", ko: "연구 설계안" },
];

export const illustrations = {
  server: {
    en: {
      title: "Open rack server",
      label: "An open rack chassis with five intake grilles, four removable GPU cards, a CPU cooler between banks of memory, and two storage trays.",
      caption: "The cover is off. The four GPUs show one option under evaluation. Select a component to see it in violet.",
      headline: "A full-size server for the company rack",
      body: "The Mini Box would run a small language model inside the company’s server room. The proposed machine needs rack space, power and managed airflow.",
      parts: [
        ["Rack and power", "The handles help slide the chassis onto rack rails. Air enters through the front grilles and passes over the components. Rack clearance, power delivery and cooling must be sized together."],
        ["GPU modules", "Model inference runs on the GPUs. Each card has its own memory for model parameters and working data. A model that spans cards needs an explicit plan for dividing the work."],
        ["CPU and system RAM", "The CPU schedules requests. System RAM stages model files and inputs before transfer to GPU memory. Lifting the finned cooler reveals the processor underneath."],
        ["Local storage", "The plan uses local NVMe storage for model files and other persistent data. When a model starts, the server loads the required files into memory. The drives stay on site."],
      ],
      detail: "Candidate specifications",
      note: "The model, context length and number of simultaneous users affect GPU sizing. Rack dimensions, power and thermal limits remain open. This configuration can run independently of GPU AC.",
    },
    ko: {
      title: "랙 서버 내부",
      label: "흡기구 다섯 개가 있는 랙 서버. GPU 네 장과 메모리 사이의 CPU 방열판, 저장장치 두 개를 들어 올린 모습입니다.",
      caption: "상판을 열어 본 구성 예시입니다. GPU 네 장은 검토 중인 구성 중 하나입니다. 부품을 선택하면 보라색으로 표시됩니다.",
      headline: "사내 전산실 랙에 설치하는 대형 서버",
      body: "sLLM Mini Box는 소형 언어 모델을 사내에서 실행하기 위한 대형 컴퓨터입니다. 설치할 랙의 공간과 전력, 공기 흐름을 함께 고려해야 합니다.",
      parts: [
        ["랙 섀시와 전원", "양쪽 손잡이를 잡고 장비를 랙 레일에 밀어 넣습니다. 전면 흡기구로 들어온 공기가 내부 부품을 식힙니다. 랙의 여유 공간과 전원 공급, 냉각 조건을 함께 검토합니다."],
        ["GPU 모듈", "GPU가 언어 모델의 추론 연산을 맡습니다. 카드마다 모델 가중치와 작업 데이터를 담는 전용 메모리가 있습니다. 여러 장에 걸쳐 모델을 실행하려면 연산과 데이터를 나눌 방식을 정해야 합니다."],
        ["CPU와 시스템 메모리", "CPU가 요청의 처리 순서를 정합니다. 시스템 메모리는 모델 파일과 입력 데이터를 GPU 메모리로 보내기 전에 임시로 담아 둡니다. 방열판을 들어 올리면 CPU가 보입니다."],
        ["로컬 저장장치", "모델 파일과 보관할 데이터를 사내 NVMe 저장장치에 두는 구성입니다. 모델을 시작할 때 필요한 파일을 메모리로 불러옵니다."],
      ],
      detail: "검토 중인 사양",
      note: "모델 크기, 한 번에 처리할 문맥의 길이, 동시 사용자 수에 따라 필요한 GPU 수가 달라집니다. 랙 규격과 전력, 냉각 조건은 검토 중입니다. 이 구성에 GPU AC가 필수로 들어가지는 않습니다.",
    },
  },
  card: {
    en: {
      title: "Fanless PCIe card",
      label: "A long expansion card with gold PCIe contacts, a vented mounting bracket and a single inference die inside a package beneath parallel cooling fins.",
      caption: "This concept separates the package for inspection. A single silicon die sits between the package substrate and the metal lid.",
      headline: "A fanless card for an inference chip",
      body: "GPU AC explores a PCIe expansion card that fits a server like a GPU. The dedicated inference chip inside is a separate research proposal.",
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
      title: "팬 없는 PCIe 카드",
      label: "금색 PCIe 접점과 통풍구가 있는 고정 브래킷, 길게 뻗은 방열핀 아래의 패키지와 하나의 추론용 다이를 보여 주는 확장 카드입니다.",
      caption: "패키지 내부를 볼 수 있게 나눈 개념도입니다. 패키지 기판과 금속 덮개 사이에 실리콘 다이 한 개가 놓입니다.",
      headline: "AI 추론 칩을 담는 팬 없는 확장 카드",
      body: "GPU AC는 서버에 GPU처럼 꽂는 PCIe 확장 카드의 설계안입니다. 그 안에서 추론을 맡을 전용 칩은 별도로 연구하고 있습니다.",
      parts: [
        ["PCIe 보드", "금색 접점이 카드를 서버에 연결합니다. 보드의 배선이 커넥터와 패키지 사이에서 신호를 전달하고, 주변 전원부가 칩에 필요한 전압을 공급합니다."],
        ["추론 칩 패키지", "아래쪽 기판은 다이의 미세한 접점을 보드의 넓은 접점과 연결합니다. 위쪽 금속 덮개는 다이에서 나온 열을 넓게 퍼뜨려 방열판으로 전달합니다."],
        ["실리콘 다이", "패키지 안에 들어가는 한 조각의 실리콘입니다. 일부 모델 가중치에 해당하는 연산을 논리 셀과 금속 배선의 연결 방식으로 구현할 수 있는지 연구합니다."],
        ["팬 없는 방열판", "촘촘하게 배열한 핀은 공기와 닿는 면적을 넓힙니다. 카드 자체에는 팬이 없습니다. 서버에서 공급해야 하는 공기의 양은 칩의 발열과 섀시 구조에 따라 달라집니다."],
      ],
      detail: "앞으로 확인할 항목",
      note: "카드 외형과 칩 내부는 설계를 설명하기 위한 예시입니다. 실제 회로 배치와 제조 공정, 냉각 조건, 실측 성능은 아직 확정되지 않았습니다.",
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
        ["게이트와 채널", "게이트와 실리콘 사이에는 얇은 절연막이 있습니다. 게이트 전압에 따라 소스와 드레인 사이에 전류가 흐를 수 있는 길이 생기거나 사라집니다."],
        ["접점", "짧은 전도성 기둥이 소스와 게이트, 드레인에 닿습니다. 실리콘 위의 작은 소자를 위쪽 금속 배선에 연결하는 부분입니다."],
        ["금속 배선", "가운데 금속선이 양쪽 게이트에 같은 입력을 전달합니다. 오른쪽 배선은 두 드레인을 하나의 출력으로 연결합니다. 왼쪽 두 선은 각각 전원과 접지에 이어집니다."],
      ],
    },
  },
};

export const specs = [
  { en: "GPU", ko: "GPU", value: "RTX PRO 6000 Blackwell" },
  { en: "Memory per GPU", ko: "GPU 한 장당 메모리", value: "96 GB" },
  { en: "GPU count", ko: "GPU 수", value: "2–4" },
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
      title: "수량 두 개는 어디서 차이가 났을까요?",
      steps: [
        ["조회 범위 지정", "구매 담당자가 한 사업장의 주문 P-017을 확인합니다. 커넥터는 담당자에게 권한이 있는 기록만 읽습니다."],
        ["기록 대조", "주문 수량은 24개, 원장 수량은 22개입니다. 누락되거나 중복된 행이 있다면 합계를 비교하기 전에 원인부터 확인합니다."],
        ["예외 보류", "담당자에게 두 원본 기록과 수량 차이 2개를 함께 보여 줍니다. 입고 내역을 확인하는 동안 원장은 그대로 둡니다."],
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
      title: "수량 차이 보고서는 누가 승인할까요?",
      steps: [
        ["근거 수집", "구매 담당자가 주문 P-017에 관한 보고서를 요청합니다. AX가 조회 권한이 있는 주문과 원장 자료를 모으고 원본 버전을 함께 남깁니다."],
        ["초안 작성", "모델이 두 기록을 근거로 수량이 2개 차이 난다고 적습니다. 입고 담당자가 증빙을 제공할 때까지 원인은 미확인으로 둡니다."],
        ["결정 기록", "검토자는 초안을 승인하거나 사유를 적고 보류합니다. 결정 내용과 검토자, 판단 근거를 함께 남깁니다."],
      ],
    },
  },
  {
    en: {
      title: "Where does the draft run?",
      steps: [
        ["Prepare the request", "AX passes the question and permitted ERP excerpts over the local network. The CPU schedules work and selects the model."],
        ["Run local inference", "The server stages model files in RAM and moves working data into GPU memory. A role-specific LoRA adapter could adjust behavior while keeping the base model intact."],
        ["Return for approval", "The GPU-generated draft goes back to AX. A reviewer compares it with the original records before deciding how to proceed."],
      ],
    },
    ko: {
      title: "초안은 어디에서 만들어질까요?",
      steps: [
        ["요청 준비", "AX가 질문과 조회가 허용된 ERP 기록 일부를 사내망으로 보냅니다. CPU가 처리 순서와 사용할 모델을 정합니다."],
        ["사내 추론", "서버가 모델 파일을 시스템 메모리에 불러온 뒤 작업 데이터를 GPU 메모리로 옮깁니다. 역할별 LoRA 어댑터로 기본 모델을 유지하면서 업무에 맞게 응답을 조정할 수 있습니다."],
        ["승인 요청", "GPU에서 생성한 초안을 AX로 돌려보냅니다. 담당자가 원본 기록과 대조하고 다음 조치를 결정합니다."],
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
      title: "토큰이 바뀔 때 무엇이 달라질까요?",
      steps: [
        ["새 활성값 입력", "각 단계마다 계산에 쓰는 입력 숫자가 달라집니다. 키·값 캐시(KV 캐시)는 앞서 처리한 토큰의 정보를 다음 단계에서 다시 쓸 수 있게 보관합니다."],
        ["고정 가중치 적용", "선택한 가중치를 입력에 적용하는 회로입니다. 신호가 달라져도 배선은 유지됩니다. 누산기가 각각의 가중치를 곱한 결과를 더합니다."],
        ["역할별 보정", "교체 가능한 어댑터를 사용한다면 그 보정값을 별도로 더합니다. 어댑터나 대화 문맥을 바꿔도 고정 회로는 그대로입니다."],
      ],
    },
  },
];
