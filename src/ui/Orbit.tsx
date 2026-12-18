import { useEffect, useRef } from "react";
import { site } from "./content";
import type { Locale } from "./catalog";

const TAU = Math.PI * 2;
const SAMPLES = 216;
const RINGS = 80;

// Static directions keep adjacent curves registered as the surface turns.
const spokes = Array.from({ length: SAMPLES }, (_, i) => {
  const angle = i * TAU / SAMPLES;
  return { angle, x: Math.cos(angle), y: Math.sin(angle), axis: 0, depth: 0, twist: 0 };
});

function useHalo(paused: boolean) {
  const suspend = useRef<(v: boolean) => void>(() => {});
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current!;
    const context = surface.getContext("2d");
    if (!context) return;
    const ctx = context;
    const host = surface.parentElement!.parentElement!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const directions = spokes.map((p) => ({ ...p }));
    let width = 0, height = 0, frame = 0, previous = 0, seconds = 0;
    let aimX = 0, aimY = 0, x = 0, y = 0;
    let visible = false, suspended = false;

    function size() {
      width = surface.clientWidth;
      height = surface.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.65, Math.sqrt(2700000 / Math.max(width * height, 1)));
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineJoin = "round";
      const light = ctx.createLinearGradient(0, 0, width, height * 0.6);
      light.addColorStop(0, "#5125a9");
      light.addColorStop(0.19, "#9161fa");
      light.addColorStop(0.28, "#e8dfff");
      light.addColorStop(0.43, "#7949e0");
      light.addColorStop(0.64, "#4612a7");
      light.addColorStop(0.82, "#a58bff");
      light.addColorStop(0.92, "#f3edff");
      light.addColorStop(1, "#512ba7");
      ctx.strokeStyle = light;
      resume();
    }
    function draw(now: number) {
      const dt = previous ? Math.min((now - previous) / 1000, 0.06) : 0;
      previous = now;
      const still = reduce.matches;
      if (!still) seconds += dt;
      const ease = 1 - Math.exp(-dt * 2.3);
      x = still ? 0 : x + (aimX - x) * ease;
      y = still ? 0 : y + (aimY - y) * ease;
      const phase = still ? 0 : seconds * 0.17;
      const rx = width * 0.47;
      const ry = height * 0.515;
      ctx.clearRect(0, 0, width, height);

      // A continuous annulus with four folds. Where neighbouring contours
      // converge their light accumulates into a single narrow highlight.
      for (const d of directions) {
        d.axis = 1 + 0.061 * Math.cos(4 * d.angle - phase) + 0.036 * Math.sin(2 * d.angle + phase * 0.63);
        d.depth = 0.143 * Math.sin(2 * d.angle - 0.68 * phase + 0.6) + 0.035;
        d.twist = 0.068 * Math.cos(3 * d.angle + 0.77 * phase);
      }
      for (let i = 0; i < RINGS; i++) {
        const u = i / (RINGS - 1) * 2 - 1;
        const arc = 1 - u * u;
        const cx = width * (0.5 + x * (0.018 + 0.012 * u));
        const cy = height * (0.495 + y * (0.018 - 0.014 * u));
        ctx.beginPath();
        for (const d of directions) {
          const radius = d.axis + u * d.depth + arc * d.twist;
          ctx.lineTo(cx + d.x * rx * radius, cy + d.y * ry * radius);
        }
        ctx.closePath();
        ctx.lineWidth = width < 650 ? 0.7 : 0.91;
        ctx.globalAlpha = i === 0 || i === RINGS - 1 ? 0.7 : (0.055 + 0.115 * u * u);
        ctx.stroke();
      }
      if (!still && visible) frame = requestAnimationFrame(draw);
    }
    function resume() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible && !document.hidden && !suspended) {
        frame = requestAnimationFrame(draw);
      }
    }
    function pointer(event: PointerEvent) {
      if (event.pointerType !== "mouse" || reduce.matches) return;
      const box = host.getBoundingClientRect();
      aimX = ((event.clientX - box.left) / box.width - 0.5) * 2;
      aimY = ((event.clientY - box.top) / box.height - 0.5) * 2;
    }
    function leave() { aimX = aimY = 0; }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    const resize = new ResizeObserver(size);
    suspend.current = (v) => { suspended = v; resume(); };
    observer.observe(host);
    resize.observe(surface);
    host.addEventListener("pointermove", pointer, { passive: true });
    host.addEventListener("pointerleave", leave);
    reduce.addEventListener("change", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      host.removeEventListener("pointermove", pointer);
      host.removeEventListener("pointerleave", leave);
      reduce.removeEventListener("change", resume);
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);
  useEffect(() => { suspend.current(paused); }, [paused]);
  return canvas;
}

export function Orbit({ lang, open, paused }: { lang: Locale; open: () => void; paused: boolean }) {
  const c = site[lang];
  const canvas = useHalo(paused);
  return (
    <section id="pilot" className="orbit sticky top-0 isolate grid place-items-center overflow-hidden">
      <div className="halo absolute inset-0 pointer-events-none" aria-hidden="true">
        <canvas className="size-full" ref={canvas} />
      </div>
      <div className="invitation text-center">
        <p className="eyeline">{c.launch}</p>
        <h2>{c.invite[0]}<br />{c.invite[1]}</h2>
        <button className="capsule" onClick={open} aria-haspopup="dialog">{c.plan}<span>↗</span></button>
      </div>
    </section>
  );
}
