import { useEffect, useRef, useState } from "react";
import { drawCallouts } from "./Callouts";
import { clamp, curve, CYCLE, OPEN_OFFSET, position } from "./motion";

type World = ReturnType<typeof import("@/world").createWorld>;
type Status = "loading" | "ready" | "static";

// Units are fractions of the *measured* sticky viewport. The same coordinate
// map powers the scroll camera, links in the menu and the layer controls.
const APPROACH = 2.55;
const TRAVEL = 1.65;
const LENGTH = APPROACH + CYCLE * TRAVEL;
export const trackHeight = (LENGTH + 1) * 100 + "svh";

export function scrollMotion(): ScrollBehavior {
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

export function seekChapter(n: number) {
  const rail = document.getElementById("tour");
  if (!rail) return;
  const range = rail.offsetHeight - rail.firstElementChild!.clientHeight;
  window.scrollTo({
    top: scrollY + rail.getBoundingClientRect().top + range * (APPROACH + TRAVEL * n) / LENGTH,
    behavior: scrollMotion(),
  });
}

export function useFlight(paused: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frozen = useRef(paused);
  const [status, setStatus] = useState<Status>("loading");
  const [view, setView] = useState({ chapter: 0, expanded: false, active: false, entered: false, pins: false });

  useEffect(() => { frozen.current = paused; }, [paused]);

  useEffect(() => {
    const host = stage.current!;
    const rail = host.parentElement!;
    const surface = canvas.current!;
    const chart = host.querySelector<SVGSVGElement>(".callouts")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false, visible = false, started = false, dirty = true;
    let world: World | undefined;
    let width = 1, height = 1, frame = 0, range = 1;
    let px = 0, py = 0, aimX = 0, aimY = 0, clock = 0, previous = 0;
    let priorView = "", priorProgress = -1, cursor: number | undefined;

    function resize() {
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      range = Math.max(1, rail.offsetHeight - height);
      world?.resize(width, height, Math.min(devicePixelRatio, width < 800 ? 1.45 : 1.7));
      dirty = true;
    }

    function useStaticView() {
      world?.dispose();
      world = undefined;
      setStatus("static");
    }

    function move(event: PointerEvent) {
      if (!visible || frozen.current || event.pointerType !== "mouse") return;
      aimX = 2 * event.clientX / width - 1;
      aimY = 2 * event.clientY / height - 1;
    }

    function tick(now: number) {
      if (!visible || disposed) return;
      frame = requestAnimationFrame(tick);
      const dt = previous ? Math.min((now - previous) / 1000, 0.075) : 0;
      previous = now;
      if (frozen.current || document.hidden) return;
      clock += dt;
      const unit = -rail.getBoundingClientRect().top * LENGTH / range;
      const reduced = reduce.matches;
      const still = reduced || !world;
      const target = clamp((unit - APPROACH) / (CYCLE * TRAVEL)) * CYCLE;
      cursor = cursor === undefined || still || Math.abs(target - cursor) < 0.0003
        ? target : cursor + (target - cursor) * (1 - Math.exp(-dt * 10));
      const state = position(cursor);
      const { chapter, expanded, delta } = state;
      const progress = still ? chapter + (expanded ? OPEN_OFFSET : 0) : cursor;
      const intro = still ? 1 : curve(-0.65, 1.2, unit);
      const zoom = reduced ? Number(unit >= 0.56) : curve(0.02, 1.04, unit);
      const words = reduced ? 0 : curve(0.88, 1.17, unit) * (1 - curve(1.5, 1.93, unit));
      const opacity = still ? 1 : state.opacity;
      const active = opacity > 0.18;
      const entered = unit >= 1.86;
      const pins = entered && cursor <= 0.125 && Boolean(world);
      const viewKey = [chapter, expanded, active, entered, pins].join("/");
      if (priorView !== viewKey) {
        priorView = viewKey;
        dirty = true;
        setView({ chapter, expanded, active, entered, pins });
      }

      const scale = width < 741 ? 0.91 : 0.455;
      const shift = width < 741 ? 0 : -22.3;
      const raise = width < 741 ? -6 : 0;
      host.style.setProperty("--aperture", String(scale + zoom * (1 - scale)));
      host.style.setProperty("--shift", shift * (1 - zoom) + "%");
      host.style.setProperty("--raise", raise * (1 - zoom) + "%");
      host.style.setProperty("--roll", (reduced ? 0 : 8.5 * Math.sin(Math.PI * zoom)) + "deg");
      host.style.setProperty("--rim", (1 - zoom) * 48 + "px");
      host.style.setProperty("--lift", String(1 - curve(0.03, 0.42, zoom)));
      host.style.setProperty("--words", String(words));
      host.style.setProperty("--spread", String(1 + 1.15 * curve(1.34, 1.94, unit)));
      host.style.setProperty("--copy", String(opacity));
      host.style.setProperty("--hud", String(curve(1.61, 1.79, unit)));
      host.style.setProperty("--crop", 24 * (1 - zoom) + "%");
      host.style.setProperty("--rise", (still ? 0 : (1 - opacity) * Math.sign(-delta) * 19) + "px");
      host.style.setProperty("--exit", String(curve(4.78, 5, cursor) * 0.9));
      if (!world || (still && !dirty && priorProgress === progress)) return;
      priorProgress = progress;
      dirty = false;
      px += (aimX - px) * (1 - Math.exp(-dt * 4));
      py += (aimY - py) * (1 - Math.exp(-dt * 4));
      try {
        const anchors = world.render({
          progress, intro, time: reduced ? 0 : clock,
          pointerX: reduced ? 0 : px, pointerY: reduced ? 0 : py, reducedMotion: reduced,
        });
        // Reuse the world-space arm tips for both the projected leader
        // lines and the accessible, independently targetable hit areas.
        if (pins) {
          for (let i = 0; i < 4; i++) {
            const tip = anchors[i];
            if (!tip) continue;
            host.style.setProperty("--pin-" + i + "-x", tip.x * 100 + "%");
            host.style.setProperty("--pin-" + i + "-y", tip.y * 100 + "%");
          }
        }
        const calloutOpacity = chapter
          ? (still ? Number(expanded) : curve(0.09, 0.195, delta) * (1 - curve(0.28, 0.32, delta)))
          : curve(1.72, 1.98, unit) * (1 - curve(0.025, 0.155, Math.abs(delta)));
        drawCallouts(chart, anchors, width, height, chapter, calloutOpacity);
      } catch {
        useStaticView();
      }
    }

    function resume() {
      cancelAnimationFrame(frame);
      previous = 0;
      cursor = undefined;
      if (visible) frame = requestAnimationFrame(tick);
    }

    async function initialize() {
      started = true;
      try {
        const { createWorld } = await import("@/world");
        if (disposed) return;
        world = createWorld(surface);
        resize();
        setStatus("ready");
      } catch {
        if (disposed) return;
        useStaticView();
      }
      resume();
    }

    const proximity = new IntersectionObserver(([entry]) => {
      if (!started && entry.isIntersecting) {
        proximity.disconnect();
        void initialize();
      }
    }, { rootMargin: "1200px 0px" });
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    const resizeObserver = new ResizeObserver(resize);
    const invalidate = () => { dirty = true; };
    const mutations = new MutationObserver(invalidate);
    mutations.observe(chart, { childList: true, subtree: true });
    resizeObserver.observe(host);
    proximity.observe(rail);
    visibility.observe(host);
    reduce.addEventListener("change", invalidate);
    surface.addEventListener("webglcontextlost", useStaticView);
    window.addEventListener("pointermove", move, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      proximity.disconnect();
      visibility.disconnect();
      resizeObserver.disconnect();
      mutations.disconnect();
      reduce.removeEventListener("change", invalidate);
      surface.removeEventListener("webglcontextlost", useStaticView);
      window.removeEventListener("pointermove", move);
      world?.dispose();
    };
  }, []);

  return { stage, canvas, status, ...view };
}
