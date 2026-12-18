import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { translateAlong } from "./anatomy/iso-kit";
import { follow, useInView, useLoop, useStillness } from "./anatomy/live";
import { drawCard } from "./Card";
import { drawCMOS } from "./CMOS";
import { H, W } from "./drawing";
import { drawServer } from "./Server";
import styles from "./Figure.module.css";

export type Lang = "ko" | "en";
type Props = {
  lang: Lang;
  kind: "server" | "card" | "cmos";
  label: string;
  title: string;
  caption: string;
  active: number;
  onSelect: (part: number) => void;
  bit?: number;
};

const makers = { server: drawServer, card: drawCard, cmos: drawCMOS };
const numbers = { server: "01", card: "02", cmos: "03" };
const limit = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const start = .66;
// Stretch the moving strokes fivefold, retaining the short inspection holds.
const joinSeconds = 13.5;
const liftSeconds = 15;
const liftAt = joinSeconds + 1.3;
const cycle = liftAt + liftSeconds + 6;
const ease = (n: number) => (1 - Math.cos(Math.PI * limit(n))) / 2;

// Invert the easing curve to start or resume at the current separation.
function phaseAt(spread: number, closing = false) {
  const step = Math.acos(1 - 2 * limit(spread)) / Math.PI;
  return closing ? joinSeconds * (1 - step) : liftAt + liftSeconds * step;
}

const preset = () => ({ spread: start, target: start, elapsed: phaseAt(start), zoom: 1, scale: 1, x: .5, y: .5 });
type Gesture = {
  x: number; y: number; id: number; part: number; spread: number;
  centerX: number; centerY: number; dragged: boolean;
};

export default function Figure({ lang, kind, title, label, caption, active, onSelect, bit }: Props) {
  const ko = lang === "ko";
  // The parent mounts only the requested pane. Building the geometry there
  // avoids sending thousands of vector elements in the landing page payload.
  const drawing = useMemo(makers[kind], [kind]);
  const art = useRef<SVGSVGElement>(null);
  const layers = useRef<(SVGGElement | null)[]>([]);
  const output = useRef<HTMLOutputElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const pose = useRef(preset());
  const pointer = useRef<Gesture | null>(null);
  const [tour, setTour] = useState(true);
  const [zoom, setZoom] = useState(1);
  const visible = useInView(art);
  const reduced = useStillness();
  const auto = tour && !reduced;

  const kick = useLoop((dt, calm) => {
    if (!visible) return false;
    const state = pose.current;
    if (tour && !calm) {
      state.elapsed = (state.elapsed + dt) % cycle;
      state.target = 1 - ease(state.elapsed / joinSeconds) + ease((state.elapsed - liftAt) / liftSeconds);
    }
    state.spread = follow(state.spread, state.target, dt, pointer.current ? .065 : .17, calm);
    state.scale = follow(state.scale, state.zoom, dt, .105, calm);
    const s = state.spread;
    drawing.layers.forEach(({ move: [x, y, z] }, i) => {
      // After expansion all parts retain their vertical order. Higher
      // assemblies start first, so the lid clears the die during both strokes.
      const lead = kind === "server" ? 0 : z / 200;
      const stroke = s + .32 * lead * s * (1 - s);
      if (x || y || z) layers.current[i]?.setAttribute("transform",
        translateAlong(drawing.camera, [stroke*x, stroke*y, stroke*z]));
    });
    const span = 1 / state.scale;
    const left = W * limit(state.x - span/2, 0, 1 - span);
    const top = H * limit(state.y - span/2, 0, 1 - span);
    art.current?.setAttribute("viewBox", [left, top, W*span, H*span].join(" "));
    const pct = Math.round(s * 100);
    if (output.current) output.current.textContent = pct + "%";
    if (slider.current && tour) slider.current.value = String(pct);
    return (tour && !calm) || s !== state.target || state.scale !== state.zoom;
  }, visible);

  useEffect(() => { if (visible) kick(); }, [visible, kick, reduced, tour, zoom]);

  function stop() {
    if (!tour) return;
    pose.current.target = pose.current.spread;
    setTour(false);
  }

  function spread(value: number) {
    stop();
    const target = limit(value);
    pose.current.target = target;
    if (slider.current) slider.current.value = String(Math.round(target*100));
    if (visible) kick();
  }

  function inspect(factor: number) {
    stop();
    const state = pose.current;
    state.zoom = factor;
    if (factor === 1) state.x = state.y = .5;
    setZoom(factor);
    if (visible) kick();
  }

  function pan(x: number, y: number) {
    const state = pose.current;
    const m = .5 / state.zoom;
    state.x = limit(x, m, 1-m);
    state.y = limit(y, m, 1-m);
    if (visible) kick();
  }

  function down(e: PointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    const part = (e.target as Element).closest("[data-part]")?.getAttribute("data-part");
    const state = pose.current;
    pointer.current = {
      id: e.pointerId, x: e.clientX, y: e.clientY, part: part ? Number(part) : -1,
      spread: state.spread, centerX: state.x, centerY: state.y, dragged: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    stop();
  }

  function move(e: PointerEvent<SVGSVGElement>) {
    const g = pointer.current;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX-g.x;
    const dy = e.clientY-g.y;
    if (!g.dragged && Math.hypot(dx,dy) < 5) return;
    g.dragged = true;
    const rect = e.currentTarget.getBoundingClientRect();
    if (zoom === 1) spread(g.spread + dx / (rect.width * .72));
    else {
      const unit = zoom * Math.min(rect.width / W, rect.height / H);
      pan(g.centerX - dx/(W*unit), g.centerY - dy/(H*unit));
    }
  }

  function up(e: PointerEvent<SVGSVGElement>) {
    const g = pointer.current;
    if (!g || e.pointerId !== g.id) return;
    pointer.current = null;
    if (!g.dragged && g.part >= 0) onSelect(g.part);
  }

  const action = zoom > 1
    ? ko ? "드래그하거나 방향키로 이동하세요" : "Drag or use arrows to pan"
    : ko ? "좌우로 드래그해 부품을 분리하세요" : "Drag sideways to separate";
  const valueLabel = ko ? "부품 사이 간격" : "Part separation";

  return (
    <figure className={styles.figure}>
      <div className={styles.plate} data-bit={bit}>
        <div className={styles.heading}><span>FIG. {numbers[kind]}</span><span>{title}</span></div>
        <div className={styles.stage} data-zoom={zoom} tabIndex={zoom > 1 ? 0 : undefined}
          role="group" aria-label={action}
          onKeyDown={(e) => {
            if (zoom === 1 || !e.key.startsWith("Arrow")) return;
            e.preventDefault();
            e.stopPropagation();
            const step = .24 / zoom;
            pan(pose.current.x + (e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0),
              pose.current.y + (e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0));
          }}>
          <svg ref={art} className={styles.art} viewBox={'0 0 ' + W + ' ' + H}
            role="img" aria-label={label} focusable="false"
            onPointerDown={down} onPointerMove={move} onPointerUp={up}
            onLostPointerCapture={() => { pointer.current = null; }}
            onPointerCancel={() => { pointer.current = null; }}>
            {drawing.layers.map(({ part, move: [x,y,z], art: partArt }, i) => (
              <g key={i} ref={node => { layers.current[i] = node; }}
                transform={translateAlong(drawing.camera, [x*start, y*start, z*start])}
                data-part={part} data-active={active === part ? "" : undefined}>
                {partArt}
              </g>
            ))}
          </svg>
        </div>
        <div className={styles.zoom}>
          <span>{action}</span>
          <div role="group" aria-label={ko ? "확대 배율" : "Magnification"}>
            {[1, 2, 4].map(n => <button key={n} type="button" aria-pressed={zoom===n}
              onClick={() => inspect(n)}>{n}×</button>)}
          </div>
        </div>
        <div className={styles.controls}>
          {!reduced && <button type="button" onClick={() => {
            if (auto) stop();
            else {
              const state = pose.current;
              state.elapsed = phaseAt(state.spread, state.elapsed < joinSeconds);
              setTour(true);
            }
          }} aria-label={auto ? ko ? "자동 재생 일시 정지" : "Pause automatic motion"
            : ko ? "자동 재생" : "Play automatic motion"}>
            <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
              <path fill="currentColor" d={auto ? "M4 3h3v12H4Zm7 0h3v12h-3Z" : "M4 2 16 9 4 16Z"} />
            </svg>
          </button>}
          <button type="button" onClick={() => spread(0)}>{ko ? "조립" : "Join"}</button>
          <input ref={slider} type="range" min="0" max="100" defaultValue={start*100}
            onPointerDown={stop} onFocus={stop} onChange={e => spread(e.target.valueAsNumber/100)}
            aria-label={valueLabel} onKeyDown={e => e.stopPropagation()} />
          <button type="button" onClick={() => spread(1)}>{ko ? "분해" : "Separate"}</button>
          <output aria-hidden="true" ref={output}>{start*100}%</output>
        </div>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
