import type { Locale } from "../ui/catalog";
import { clamp } from "../ui/motion";

// Vertical distances in sticky viewports. The overground approach runs
// faster than the final descent through the package, gates and lattice.
export const FIRST = -4;
export const LAST = 10;
export const ATRIUM = 1.6;
const distances = [
  .12, 1.53, 2.92, 4.21, // flight, clouds, roof, street
  5.73, 7.31, 9.89, 11.54, // tower, floor 15, purchasing, monitor
  13.45, 15.14, 17.21, // vertical section, data hall, server
  19.36, 21.65, 24.36, 27.04, // package, interconnect, crystal, atom
];
export const span = distances[distances.length - 1] + .62;
export function positionAt(distance: number) {
  let i = 0;
  while (i < distances.length - 2 && distance > distances[i + 1]) ++i;
  const fraction = clamp((distance - distances[i]) / (distances[i + 1] - distances[i]));
  return FIRST + i + fraction;
}
export function distanceAt(position: number) {
  const i = Math.min(distances.length - 2, Math.max(0, Math.floor(position) - FIRST));
  return distances[i] + (distances[i + 1] - distances[i]) * clamp(position - FIRST - i);
}
export const chapters = [-4, 0, ATRIUM, 3, 4, 5, 6, 7];
export const stops = [-4, -3, -2, -1, 0, 1, ATRIUM, 2, 3, 4, 5, 6, 7, 8, 8.5, 9, 10];

export function nearest(p: number) {
  let index = 0;
  while (index + 1 < stops.length && p >= (stops[index + 1] + stops[index]) / 2) ++index;
  return index;
}
export function groupOf(p: number) {
  let index = 0;
  while (index + 1 < chapters.length && p >= chapters[index + 1]) ++index;
  return index;
}

type Location = [string, string, string];
type Captions = {
  title: string;
  paragraphs: Location[];
  menu: string[];
  enter: string;
  start: string;
  department: string;
  destination: string;
  next: string;
  back: string;
  skip: string;
  continue: string;
  unavailable: string;
  summary: string;
  loading: string;
  sub: string;
  draft: string;
  close: string;
  details: string;
  research: string;
};

export const captions: Record<Locale, Captions> = {
  en: {
    title: "From the city to silicon",
    menu: ["Arrival", "Tower", "Office", "AX Software", "Descent", "Data hall", "Mini Box", "Silicon"],
    enter: "Enter the tower",
    start: "Scroll to open the shade",
    department: "Purchasing",
    destination: "Destination",
    next: "Next view",
    back: "Previous view",
    skip: "Skip visit",
    continue: "Continue",
    unavailable: "The 3D view is unavailable.",
    summary: "A buyer ordered 24 parts, but the ledger lists 22. An AI agent running on the company’s own servers flags the difference and suggests a check before approval.",
    loading: "Preparing the 3D view",
    sub: "Views in this chapter",
    draft: "Read the draft",
    close: "Close",
    details: "Explore the system",
    research: "GPU AC research",
    paragraphs: [
      ["Arrival", "From the city to silicon", ""],
      ["Approach", "Above the clouds", ""],
      ["Downtown", "The city below", ""],
      ["Street level", "The office tower", ""],
      ["A fictional workplace", "Inside\nthe\ntower", "Follow a purchase review from a desk on the fifteenth floor to a single atom in the server below."],
      ["Floor 15", "A routine order", "A buyer ordered 24 parts. Only 22 appear in the ledger."],
      ["15F  /  Atrium", "The purchasing floor", ""],
      ["ERP Connector", "Check the records", "The purchasing team compares the original entries. Is a shipment still on its way, or is a record missing?"],
      ["AX Software  /  P-017", "Review the draft", "An AI agent flags the two missing items. A buyer checks the receiving log before deciding whether to approve."],
      ["15F  →  B2", "Below the office", "The request travels over the company network to a model running two levels below the street."],
      ["B2  /  Data hall", "On local servers", "In this example, the company keeps its records on site and runs the language model here."],
      ["sLLM Mini Box", "Inside the server", "Under the cover of this rack server, several GPUs share the work of running the model."],
      ["Graphics processor", "One GPU", "Look under the cooler. A thin piece of silicon inside the package holds the circuits that perform the calculations."],
      ["Inside the chip", "Metal routes", "Layers of metal carry signals between the logic circuits etched into the chip."],
      ["Logic", "A transistor", "A voltage at the gate controls whether current can flow through a channel. These tiny switches work together to add and compare numbers."],
      ["Crystal structure", "Four neighbors", "Inside a silicon crystal each atom bonds to four others. The bonds point toward the corners of a tetrahedron."],
      ["Si  /  Silicon", "One atom", "Isolate a single atom. The soft cloud around its nucleus represents where its electrons are likely to be."],
    ],
  },
  ko: {
    title: "도시에서 실리콘 원자까지",
    menu: ["도심 상공", "오피스 빌딩", "사무실", "AX Software", "지하로", "데이터센터", "Mini Box", "실리콘"],
    enter: "15층으로",
    start: "스크롤해 창문 덮개를 열어 보세요",
    department: "구매팀 사무실",
    destination: "목적지",
    next: "다음 장면",
    back: "이전 장면",
    skip: "건너뛰기",
    continue: "계속 보기",
    unavailable: "3D 화면을 불러올 수 없습니다.",
    summary: "구매팀이 발주한 부품은 24개인데 원장에는 22개만 기록돼 있습니다. 사내 서버에서 실행되는 AI 에이전트가 이 차이를 발견하고, 담당자에게 결재 전에 입고 내역을 확인하라고 제안합니다.",
    loading: "3D 장면을 준비하고 있습니다",
    sub: "이 구간의 세부 장면",
    draft: "초안 읽기",
    close: "닫기",
    details: "구조와 작동 원리",
    research: "GPU AC 연구 보기",
    paragraphs: [
      ["도심 상공", "도시에서 실리콘 원자까지", ""],
      ["진입", "구름 위에서", ""],
      ["도심", "발아래 펼쳐진 도시", ""],
      ["거리", "오피스 빌딩 앞에서", ""],
      ["가상의 기업 사례", "빌딩\n안으로", "15층 구매팀에 도착한 요청 한 건을 따라 지하 서버 속 실리콘 원자까지 들여다봅니다."],
      ["15층", "수량이 맞지 않습니다", "구매팀이 발주한 부품은 24개인데 원장에 기록된 수량은 22개입니다."],
      ["15층  /  아트리움", "구매팀 사무실", ""],
      ["ERP Connector", "기록을 대조합니다", "나머지 두 개는 아직 배송 중일까요? 입고 기록이 빠졌을까요? 구매팀이 발주서와 원장을 나란히 놓고 확인합니다."],
      ["AX Software  /  P-017", "초안을 검토합니다", "AI 에이전트가 수량 차이를 표시하고 입고 자료 확인을 제안합니다. 담당자는 근거를 살핀 뒤 승인 여부를 결정합니다."],
      ["15층  →  지하 2층", "사무실 아래로", "담당자의 요청이 사내망을 거쳐 지하 2층에 있는 서버에 도착합니다."],
      ["지하 2층  /  데이터센터", "사내에서 실행하는 AI", "이 회사는 업무 자료를 사내에 보관하고 이곳에서 언어 모델을 실행합니다."],
      ["sLLM Mini Box", "서버를 열어 보면", "서버 랙에서 장비를 꺼내 상판을 엽니다. 여러 장의 GPU가 언어 모델을 실행하는 데 필요한 계산을 나눠 맡습니다."],
      ["그래픽 처리 장치", "GPU 한 장", "냉각 장치 아래 칩 패키지를 열면 얇은 실리콘 조각이 보입니다. 연산을 담당하는 회로가 이 안에 있습니다."],
      ["칩 내부", "신호가 오가는 길", "여러 층으로 쌓인 금속 배선을 따라 칩 안의 논리 회로 사이로 신호가 오갑니다."],
      ["논리 회로", "트랜지스터 하나", "게이트에 걸리는 전압에 따라 전류가 흐르는 길이 열리거나 닫힙니다. 이런 작은 스위치들이 모여 수를 더하고 비교합니다."],
      ["결정 구조", "이웃한 네 원자", "실리콘 결정 안에서 원자 하나는 주변 원자 네 개와 결합합니다. 네 결합은 정사면체의 각 꼭짓점을 향해 뻗어 있습니다."],
      ["Si  /  실리콘", "원자 하나", "실리콘 원자 하나를 떼어 봅니다. 원자핵 주변의 구름은 전자가 어느 곳에 있을 가능성이 큰지 나타냅니다."],
    ],
  },
};
