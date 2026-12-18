import { useEffect, useRef, useState } from "react";
import { drawCallouts } from "./Callouts";
import { clamp, curve, CYCLE, INTRO_SECONDS, OPEN_OFFSET, position, wrap } from "./motion";

type World = ReturnType<typeof import("@/world").createWorld>;
type Status = "loading" | "ready" | "static";
const pixelsPerChapter = 13800 / CYCLE;

export function useFlight(paused: boolean) {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frozen = useRef(paused);
  const seek = useRef<(chapter: number) => void>(() => {});
  const [status, setStatus] = useState<Status>("loading");
  const [view, setView] = useState({ chapter: 0, expanded: false, active: true });

  useEffect(() => {
    frozen.current = paused;
  }, [paused]);

  useEffect(() => {
    const host = stage.current!;
    const surface = canvas.current!;
    const chart = host.querySelector<SVGSVGElement>(".callouts")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let world: World | undefined;
    let width = 1, height = 1, frame = 0;
    let px = 0, py = 0, aimX = 0, aimY = 0;
    let target = 0, cursor = 0, clock = 0, previous = 0;
    let interrupted = false;
    let priorView = "";
    let touch: { pointer: number; y: number; at: number; speed: number } | null = null;
    let priorProgress = -1;
    let dirty = true;

    function resize() {
      width = Math.max(surface.clientWidth, 1);
      height = Math.max(surface.clientHeight, 1);
      world?.resize(width, height, Math.min(devicePixelRatio, width < 800 ? 1.5 : 1.8));
      dirty = true;
    }

    function useStaticView() {
      world?.dispose();
      world = undefined;
      interrupted = true;
      setStatus("static");
    }

    // Keep both positions unwrapped so the last frame hands off to the first
    // without a rewind. A jump from the index follows the shorter arc.
    function jump(point: number) {
      interrupted = true;
      target = point + CYCLE * Math.round((cursor - point) / CYCLE);
    }

    function wheel(event: WheelEvent) {
      if (frozen.current || event.ctrlKey || !event.deltaY) return;
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? height : 1;
      interrupted = true;
      target += event.deltaY * unit / pixelsPerChapter;
    }

    function key(event: KeyboardEvent) {
      if (frozen.current || event.altKey || event.ctrlKey || event.metaKey) return;
      const step = Math.round(target);
      switch (event.key) {
        case "ArrowDown": case "ArrowRight": case "PageDown": jump(step + 1); break;
        case "ArrowUp": case "ArrowLeft": case "PageUp": jump(step - 1); break;
        case "Home": jump(0); break;
        case "End": jump(4); break;
        default: return;
      }
      event.preventDefault();
    }

    function start(event: PointerEvent) {
      if (frozen.current || event.pointerType === "mouse" || !event.isPrimary) return;
      touch = { pointer: event.pointerId, y: event.clientY, at: event.timeStamp, speed: 0 };
    }

    function move(event: PointerEvent) {
      if (frozen.current) return;
      if (event.pointerType === "mouse") {
        aimX = 2 * event.clientX / width - 1;
        aimY = 2 * event.clientY / height - 1;
      }
      if (!touch || touch.pointer !== event.pointerId) return;
      const distance = touch.y - event.clientY;
      if (!distance) return;
      interrupted = true;
      target += distance / (height * 1.45);
      touch.speed = distance / Math.max(8, event.timeStamp - touch.at);
      touch.y = event.clientY;
      touch.at = event.timeStamp;
    }

    function end(event: PointerEvent) {
      if (!touch || touch.pointer !== event.pointerId) return;
      if (event.type === "pointerup" && event.timeStamp - touch.at < 80 && !reduce.matches) {
        target += Math.max(-0.45, Math.min(0.45, touch.speed * 170 / height));
      }
      touch = null;
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      const dt = previous ? Math.min((now - previous) / 1000, 0.075) : 0;
      previous = now;
      if (frozen.current || document.hidden) return;
      clock += dt;
      const still = reduce.matches || !world;
      const intro = still || interrupted ? 1 : clamp(clock / INTRO_SECONDS);
      const gap = target - cursor;
      const advance = gap * (1 - Math.exp(-dt * 6.4));
      cursor = still || Math.abs(gap) < 0.0003 ? target
        : cursor + Math.min(2.25 * dt, Math.max(-2.25 * dt, advance));
      const state = position(wrap(cursor));
      const { chapter, expanded, delta } = state;
      const progress = still ? chapter + (expanded ? OPEN_OFFSET : 0) : wrap(cursor);
      if (still && !dirty && priorProgress === progress) return;
      priorProgress = progress;
      dirty = false;
      const opacity = still ? 1 : state.opacity;
      const active = opacity > 0.18;
      const viewKey = [chapter, expanded, active].join("/");
      if (priorView !== viewKey) {
        priorView = viewKey;
        setView({ chapter, expanded, active });
      }
      host.style.setProperty("--copy", String(opacity));
      host.style.setProperty("--rise", (still ? 0 : (1 - opacity) * Math.sign(-delta) * 19) + "px");
      host.style.setProperty("--intro", String(curve(0.38, 0.76, intro)));
      if (!world) return;

      px += (aimX - px) * (1 - Math.exp(-dt * 4));
      py += (aimY - py) * (1 - Math.exp(-dt * 4));
      try {
        const anchors = world.render({
          progress, intro, time: still ? 0 : clock,
          pointerX: still ? 0 : px, pointerY: still ? 0 : py, reducedMotion: still,
        });
        const calloutOpacity = chapter
          ? (still ? Number(expanded) : curve(0.09, 0.195, delta) * (1 - curve(0.28, 0.32, delta)))
          : curve(0.51, 0.74, intro) * (1 - curve(0.025, 0.155, Math.abs(delta)));
        drawCallouts(chart, anchors, width, height, chapter, calloutOpacity);
      } catch {
        useStaticView();
      }
    }

    seek.current = jump;
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(surface);
    const invalidate = () => { dirty = true; };
    const mutations = new MutationObserver(invalidate);
    mutations.observe(chart, { childList: true, subtree: true });
    reduce.addEventListener("change", invalidate);
    surface.addEventListener("webglcontextlost", useStaticView);
    window.addEventListener("keydown", key);
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("pointerdown", start);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);

    async function initialize() {
      try {
        const { createWorld } = await import("@/world");
        if (disposed) return;
        world = createWorld(surface);
        resize();
        tick(performance.now());
        if (world) setStatus("ready");
      } catch {
        if (disposed) return;
        useStaticView();
        tick(performance.now());
      }
    }
    void initialize();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      mutations.disconnect();
      reduce.removeEventListener("change", invalidate);
      surface.removeEventListener("webglcontextlost", useStaticView);
      window.removeEventListener("keydown", key);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      world?.dispose();
    };
  }, []);

  return { stage, canvas, status, ...view, jump: (point: number) => seek.current(point) };
}
