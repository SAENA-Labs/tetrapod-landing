import { products, type Locale } from "./catalog";

type Point = { x: number; y: number };

export function Callouts({ chapter, lang }: { chapter: number; lang: Locale }) {
  const labels = chapter ? products[chapter - 1][lang].layers : ["ERP", "AX", "sLLM", "GPU AC"];
  return (
    <svg className="callouts pointer-events-none absolute inset-0 size-full" aria-hidden="true">
      {labels.map((label) => (
        <g key={label}>
          <path d="M-4 0H4M0 -4V4" />
          <path className="leader" />
          <text>{label}</text>
        </g>
      ))}
    </svg>
  );
}

// Keep projections in CSS pixels. Do not rescale text with the WebGL drawing buffer.
export function drawCallouts(
  svg: SVGSVGElement,
  anchors: Point[],
  w: number,
  h: number,
  chapter: number,
  opacity: number,
) {
  svg.style.opacity = String(opacity);
  if (opacity < 0.01) return;
  const compact = w <= h;
  for (let i = 0; i < svg.children.length; i++) {
    const group = svg.children[i] as SVGGElement;
    const point = anchors[i];
    const hidden = !point || point.x < 0 || point.x > 1 || point.y < 0 || point.y > 1;
    group.style.visibility = hidden ? "hidden" : "visible";
    if (hidden) continue;
    const x = point.x * w;
    const y = point.y * h;
    const side = chapter === 0 ? (point.x < 0.5 ? -1 : 1)
      : chapter === 1 ? (i === 0 ? -1 : 1)
      : i === 1 ? -1 : 1;
    const length = chapter ? (compact ? 0.28 : 0.15) : 0.049;
    const minX = chapter && !compact ? w * 0.415 : 18;
    const maxX = w - 18;
    const margin = chapter ? 88 : 38;
    const endX = Math.min(maxX - (side > 0 ? margin : 0),
      Math.max(minX + (side < 0 ? margin : 0), x + side * length * w));
    const dy = (i === 2 || (!chapter && i === 1) ? 1 : -1) * Math.min(0.058 * h, Math.abs(endX - x) * 0.64);
    const dx = endX - x;
    const leader = group.children[1];
    const label = group.children[2];
    group.setAttribute("transform", "translate(" + x + " " + y + ")");
    leader.setAttribute("d", "M0 0l" + side * Math.abs(dy) + " " + dy + "H" + dx);
    label.setAttribute("text-anchor", side > 0 ? "start" : "end");
    label.setAttribute("x", String(dx + side * 6));
    label.setAttribute("y", String(dy + 3));
  }
}
