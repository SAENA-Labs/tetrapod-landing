import type { Locale } from "../ui/catalog";

/**
 * A self-contained example from the purchasing story. The same texture
 * serves the workstation in Three.js and the cut-in in photographic mode.
 */
export function makeAxScreen(language: Locale): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const ko = language === "ko";
  const label = (en: string, kr: string) => ko ? kr : en;
  const ink = "#19182a", muted = "#646579", purple = "#6730d0", divider = "#e3e2ef";
  const white = "#ffffff";
  function box(x: number, y: number, w: number, h: number, color: string | CanvasGradient, radius = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    if (radius) ctx.roundRect(x, y, w, h, radius);
    else ctx.rect(x, y, w, h);
    ctx.fill();
  }
  function text(value: string, x: number, y: number, size: number, color = ink, strong = false, width = 1400) {
    const family = ko ? "Paperlogy, 'Apple SD Gothic Neo', sans-serif" : "'Apfel Grotezk', Arial, sans-serif";
    ctx.font = (strong ? "700 " : "400 ") + size + "px " + family;
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y, width);
  }
  function dot(x: number, y: number, r: number, color: string) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function icon(x: number, y: number, glyph: string, color: string, scale = 1, thickness = 2.1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.lineWidth = thickness;
    ctx.stroke(new Path2D(glyph));
    ctx.restore();
  }
  const side = ctx.createLinearGradient(0, 0, 311, 1020);
  side.addColorStop(0, "#25223b");
  side.addColorStop(.77, "#131321");
  side.addColorStop(1, "#251849");
  box(0, 0, 1920, 1080, "#f2f3f9");
  box(0, 0, 342, 1080, side);
  const glyph = "M0 20L11 0L22 20M4 14L17 14 M20 0L37 20M37 0L21 20";
  icon(38, 52, glyph, "#d4b6ff", 1.4, 3.2);
  text("AX Software", 114, 68, 36, white, true, 204);
  box(36, 132, 270, 2, "#504c63");
  text(label("Workspace", "업무 공간"), 45, 202, 28, "#aba8be");
  const nav = [
    [label("Requests", "요청함"), "M2 5H21V20H2ZM2 13H7L10 16H14L17 13H21"],
    [label("Reviews", "검토함"), "M3 3H18V9M21 12V21H3V3M8 11L12 15L22 4"],
    [label("Sources", "근거 자료"), "M2 6H9L12 9H22V21H2ZM14 5H22"],
    [label("History", "결재 이력"), "M2 11A10 10 0 1 1 5 20 M1 4L2 12L9 9M12 7V13L17 16"],
  ];
  nav.forEach(([title, path], index) => {
    const y = 288 + 88 * index;
    if (index === 1) box(23, y - 36, 296, 72, "#6d38d9", 16);
    icon(43, y - 16, path, index === 1 ? white : "#b0aec4", 1.36);
    text(title, 101, y, 31, index === 1 ? white : "#cac9dc", index === 1, 192);
  });
  box(33, 925, 281, 2, "#474057");
  dot(69, 996, 32, "#423d57");
  icon(55, 983, "M3 20Q12 10 21 20M7 7A5 5 0 1 0 17 7A5 5 0 0 0 7 7", "#dcd7fd", 1.12);
  text(label("Purchasing", "구매팀"), 122, 996, 30, white);

  box(342, 0, 1578, 107, white);
  text(label("Reviews", "검토함"), 417, 54, 30, muted);
  icon(570, 47, "M0 0L8 8L0 16", "#8d8a9f", 1.2);
  text("P-017", 611, 54, 30, ink, true);
  text(label("Sample case", "가상 사례"), 1638, 54, 28, muted);
  dot(1826, 54, 6, purple);

  text(label("Purchase review", "발주 내역 검토"), 410, 192, 62, ink, true);
  box(1504, 154, 348, 73, "#e9dffc", 40);
  dot(1547, 191, 9, purple);
  text(label("Pending review", "담당자 검토 대기"), 1578, 192, 32, purple, true, 252);
  box(409, 273, 905, 366, white, 24);
  text(label("Compare quantities", "수량 대조"), 452, 334, 37, ink, true);
  box(449, 382, 811, 2, divider);
  const values: [string, number, string][] = [
    [label("Ordered", "발주서"), 24, purple],
    [label("Ledger", "원장"), 22, "#9b90c1"],
  ];
  values.forEach(([source, amount, color], i) => {
    const y = 455 + 100 * i;
    text(source, 451, y, 35, ink);
    box(626, y - 18, 517, 36, "#f1eff8", 9);
    box(626, y - 18, 517 * amount / 24, 36, color, 9);
    text(String(amount), 1194, y, 48, ink, true);
  });
  box(1346, 273, 506, 366, "#fff2de", 24);
  text(label("Difference", "수량 차이"), 1394, 334, 35, "#84522a", true);
  text("2", 1387, 465, 156, "#ae4b0a", true);
  text(label("units", "개"), 1507, 497, 50, "#ae4b0a", true);
  text(label("Check the delivery record", "입고 내역을 확인하세요"), 1394, 584, 32, "#734219", false, 426);

  box(409, 676, 1443, 350, white, 24);
  box(450, 717, 58, 58, purple, 15);
  icon(459, 734, glyph, white, 1.08, 2.4);
  text(label("Agent draft", "AI 에이전트 초안"), 534, 747, 37, ink, true);
  text(label("Two items are unaccounted for. Check the receiving log before approval.",
    "발주 수량보다 원장 수량이 2개 적습니다. 결재 전에 입고 내역을 확인해 주세요."),
    451, 838, 36, ink, false, 1327);
  box(451, 895, 1355, 2, divider);
  icon(452, 942, "M4 2H14L21 9V23H4ZM14 2V9H21M8 14H16M8 18H14", purple, 1.26);
  text(label("Purchase order · Ledger", "발주서 · 원장"), 506, 959, 31, purple);
  box(1234, 923, 230, 69, "#eeedf5", 14);
  text(label("Hold", "보류"), 1322, 959, 31, ink, true);
  box(1484, 923, 321, 69, purple, 14);
  text(label("View sources", "근거 자료 보기"), 1536, 959, 30, white, true, 213);
  icon(1745, 949, "M1 10H21M12 1L21 10L12 19", white, 1.1);
  return canvas;
}
