import type { Locale } from "@/ui/catalog";

export const intro = {
  en: {
    title: "TETRAPOD | ERP automation and on-premises AI by Saena Labs",
    description: "Saena Labs is developing TETRAPOD to help purchasing teams compare ERP records, review AI drafts and run language models on company servers.",
  },
  ko: {
    title: "테트라포드 TETRAPOD | 세나의 ERP 업무 자동화와 온프레미스 AI",
    description: "주식회사 세나는 발주·입고 기록 대조부터 담당자의 AI 초안 검토, 사내 서버에서의 언어 모델 실행까지 연결하는 기업용 AI 시스템 테트라포드를 개발합니다.",
  },
};

type Guide = {
  heading: string;
  alt: string;
  questions: [string, string][];
};

export const guides: Record<Locale, Guide[]> = {
  en: [
    {
      heading: "Matching purchase orders to goods receipts",
      alt: "Two groups of blue and violet nodes meeting at a single connection",
      questions: [
        ["Why can two records with the same order number disagree?",
          "A purchase order can contain multiple lines. A delivery can cover one line or part of a line. The proposed comparison checks the site, line and unit of measure before it treats two quantities as comparable."],
        ["Does a mismatch mean a delivery is late?",
          "No. If a buyer ordered 24 parts and the receipt shows 22, the two remaining parts could be in transit or recorded separately. The reviewer needs the delivery note and any later receipts before deciding what to do."],
        ["What should a team bring to a pilot?",
          "Start with a redacted order, its receipts and the fields available through an approved read interface. The team needs to confirm the ERP edition and its field mappings before assuming compatibility."],
      ],
    },
    {
      heading: "AI agents for purchase reviews and approvals",
      alt: "An office illustration showing AI agents alongside three teams",
      questions: [
        ["How would a buyer check an AI draft?",
          "Start with the claim that two parts are missing. Open the order line and the receipt behind that statement. Check the site, unit and posting date. A draft should identify what is still unknown."],
        ["Can a role-specific model grant access to a document?",
          "No. The application must check the user’s access before retrieving a record. A role adapter can shape the wording of a review, but permissions come from the underlying system."],
        ["Who approves a change?",
          "A person with the required authority reviews the evidence. Generating a draft and approving a change are separate steps. A missing receipt should remain an open question."],
      ],
    },
    {
      heading: "An on-premises server for language model inference",
      alt: "A silver sLLM Mini Box server enclosure with a perforated front panel",
      questions: [
        ["Is the Mini Box a desktop computer?",
          "The sLLM Mini Box is a full-size server design for an enterprise equipment room. Installation planning starts with the rack, airflow, power supply and service access."],
        ["Can an existing server run the inference software?",
          "A team can evaluate existing hardware first. Model size, available memory, context length and simultaneous requests all affect the fit. A representative workload is more useful than a GPU count alone."],
        ["What would a useful pilot measure?",
          "Run a single record lookup and a review involving several documents. Compare time to first response, total completion time and whether each conclusion points back to the right record."],
      ],
    },
    {
      heading: "Research into fixed weights for AI inference chips",
      alt: "A fanless GPU AC accelerator card with a long metal heatsink",
      questions: [
        ["What does it mean to build weights into silicon?",
          "A circuit can represent a fixed coefficient through its gates and connections. For example, adding a value to twice that value multiplies it by three. The input changes while the circuit stays the same."],
        ["Would fixed weights remove the need for memory?",
          "No. The research concerns selected weights. Activations and the key–value cache still require storage, and changing a hardwired coefficient would require a different circuit."],
        ["Is GPU AC the card inside the Mini Box?",
          "GPU AC is a separate research design. The proposed Mini Box uses commercial GPUs. The chip tour illustrates a computing principle and does not describe a production chip layout."],
      ],
    },
  ],
  ko: [
    {
      heading: "ERP 발주서와 입고 기록 대조",
      alt: "푸른색과 보라색 네트워크가 한 지점에서 연결되는 모습",
      questions: [
        ["발주 번호가 같은데 왜 수량이 다를까요?",
          "발주서 한 장에 여러 품목이 있거나 한 품목이 여러 번에 걸쳐 입고될 수 있습니다. 사업장과 발주 행, 수량 단위를 먼저 맞춰야 두 기록을 비교할 수 있습니다."],
        ["입고 수량이 부족하면 납기가 늦어진 건가요?",
          "24개를 주문하고 입고가 22개로 잡혔다면 확인할 수 있는 차이는 2개입니다. 남은 물량이 운송 중인지, 별도로 입고됐는지 판단하려면 인수증과 후속 입고 기록이 필요합니다."],
        ["ERP 연동 검토에 어떤 자료가 필요한가요?",
          "민감한 정보를 지운 발주서와 입고 기록, 승인된 읽기 경로에서 제공하는 필드 목록으로 시작합니다. ERP 버전과 회사별 필드 구성을 확인한 뒤 연동 범위를 정합니다."],
      ],
    },
    {
      heading: "구매 검토와 결재를 돕는 사내 AI 에이전트",
      alt: "세 팀의 직원과 AI 에이전트가 함께 일하는 사무실을 그린 그림",
      questions: [
        ["구매 담당자는 AI 초안을 어떻게 확인하나요?",
          "초안에 두 개가 부족하다고 적혀 있다면 근거로 연결된 발주 행과 입고 기록을 열어 봅니다. 사업장과 단위, 전표 처리일을 대조하고 아직 확인되지 않은 내용은 따로 남깁니다."],
        ["역할별 모델을 쓰면 조회 권한도 달라지나요?",
          "조회 권한은 업무 시스템에서 판단합니다. 역할별 모델은 검토 문장의 구성과 표현을 조정합니다. 문서를 검색하기 전에 사용자의 열람 범위를 확인해야 합니다."],
        ["최종 변경은 누가 승인하나요?",
          "결재 권한이 있는 사람이 근거를 확인하고 결정합니다. 초안 작성과 변경 승인은 별개입니다. 입고를 뒷받침할 자료가 없으면 해당 항목은 미확인 상태로 남깁니다."],
      ],
    },
    {
      heading: "사내 언어 모델 추론을 위한 온프레미스 AI 서버",
      alt: "전면에 테트라포드 패턴 통풍구를 갖춘 금속 소재의 대형 sLLM Mini Box 서버",
      questions: [
        ["미니박스는 책상 위에 두는 소형 PC인가요?",
          "sLLM Mini Box는 기업 전산실에 설치하도록 설계한 대형 서버입니다. 도입 전 랙 공간, 냉각을 위한 공기 흐름, 전력 공급과 유지보수 동선을 확인합니다."],
        ["회사에 이미 있는 서버로도 추론할 수 있나요?",
          "기존 장비로 먼저 검토할 수 있습니다. 모델 크기와 가용 메모리, 문맥 길이, 동시 요청 수를 함께 살펴야 합니다. 실제 업무와 비슷한 요청으로 적합성을 판단합니다."],
        ["도입 검토에서는 무엇을 측정하나요?",
          "기록 한 건을 찾는 요청과 여러 문서를 대조하는 요청을 구분합니다. 첫 응답까지 걸리는 시간, 전체 처리 시간, 각 결론이 올바른 원문과 연결되는지 확인합니다."],
      ],
    },
    {
      heading: "모델 가중치를 실리콘에 고정하는 AI 추론 칩 연구",
      alt: "긴 금속 방열판이 달린 팬 없는 GPU AC 가속 카드",
      questions: [
        ["가중치를 실리콘에 고정한다는 말은 어떤 뜻인가요?",
          "특정 계수를 논리 게이트와 배선의 조합으로 표현하는 방식입니다. 입력값과 그 두 배를 더하는 회로는 입력값이 바뀌어도 같은 구조로 세 배를 계산합니다."],
        ["가중치를 고정하면 메모리가 필요 없어지나요?",
          "일부 가중치에 관한 연구입니다. 연산 중간값과 문맥을 유지하는 KV 캐시에는 여전히 저장 공간이 필요합니다. 고정된 계수를 바꾸려면 회로도 바꿔야 합니다."],
        ["GPU AC가 미니박스에 들어가는 카드인가요?",
          "GPU AC는 별도 연구 설계입니다. 현재 검토 중인 미니박스는 상용 GPU를 사용합니다. 칩 확대 장면은 연산 원리를 설명하는 예시이며 양산 칩의 실제 배치를 보여주지 않습니다."],
      ],
    },
  ],
};
