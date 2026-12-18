import { useEffect, useRef, useState } from "react";
import { drawCallouts } from "./Callouts";
import { clamp, curve, CYCLE, follower, OPEN_OFFSET, position } from "./motion";

type World = ReturnType<typeof import("@/world").createWorld>;
type Status = "loading" | "ready" | "static";

// Each unit is a measured sticky viewport. Links, camera, text and aperture
// all share its origin, including when backtracking or restoring history.
const APPROACH = 2.04;
const TRAVEL = 1.83;
const LENGTH = APPROACH + CYCLE * TRAVEL;
export const trackHeight = (LENGTH + 1) * 100 + "svh";

export function scrollMotion(): ScrollBehavior {
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}

export function seekChapter(n: number) {
  const rail = document.getElementById("tour");
  if (!rail?.firstElementChild) return;
  const range = rail.offsetHeight - rail.firstElementChild.clientHeight;
  window.scrollTo({
    top: scrollY + rail.getBoundingClientRect().top + range * (APPROACH + TRAVEL * n) / LENGTH,
    behavior: scrollMotion(),
  });
}

export function useFlight(paused: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frozen = useRef(paused);
  const wake = useRef<() => void>(() => {});
  const [status, setStatus] = useState<Status>("loading");
  const [view, setView] = useState({ chapter: 0, expanded: false, active: false, entered: false, pins: false });

  useEffect(() => {
    frozen.current = paused;
    if (!paused) wake.current();
  }, [paused]);

  useEffect(() => {
    const host = stage.current!;
    const rail = host.parentElement!;
    const surface = canvas.current!;
    const chart = host.querySelector<SVGSVGElement>(".callouts")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const cursor = follower(), gazeX = follower(), gazeY = follower();
    let disposed = false, visible = false, started = false, ready = false;
    let world: World | undefined;
    let width = 1, height = 1, frame = 0, range = 1;
    let aimX = 0, aimY = 0, clock = 0, previous = 0;
    let priorView = "", priorProgress = -1, target = 0;
    let measure = true, dirty = true, snap = true, lastUnit = -Infinity;
    const css = new Map<string,string>();

    function set(name: string, number: number, suffix = "") {
      const value = number.toFixed(5) + suffix;
      if (css.get(name) === value) return;
      css.set(name,value);
      host.style.setProperty(name,value);
    }
    function request() {
      if (!frame && visible && !disposed && !document.hidden && !frozen.current) frame = requestAnimationFrame(tick);
    }
    function invalidate() {
      dirty = true;
      request();
    }
    function scroll() {
      measure = true;
      request();
    }
    function resize() {
      width = Math.max(1,host.clientWidth);
      height = Math.max(1,host.clientHeight);
      range = Math.max(1,rail.offsetHeight - height);
      world?.resize(width,height,devicePixelRatio);
      measure = dirty = true;
      request();
    }
    function useStaticView() {
      if (disposed) return;
      world?.dispose();
      world = undefined;
      ready = false;
      setStatus("static");
      invalidate();
    }
    function move(event: PointerEvent) {
      if (!visible || frozen.current || reduce.matches || event.pointerType === "touch") return;
      aimX = clamp(event.clientX / width) * 2 - 1;
      aimY = clamp(event.clientY / height) * 2 - 1;
    }
    function leave() { aimX = aimY = 0; }

    function tick(now: number) {
      frame = 0;
      if (!visible || disposed || frozen.current || document.hidden) return;
      const dt = previous ? Math.min((now - previous) / 1000,.067) : 0;
      previous = now;
      if (measure) {
        target = -rail.getBoundingClientRect().top * LENGTH / range;
        measure = false;
      }
      const still = reduce.matches;
      // The viewport and all its contents move from one damped position.
      // A long fling gets a quicker response, without intercepting the wheel.
      const catchUp = curve(.18,1.71,Math.abs(target-cursor.value));
      const unit = still || snap ? cursor.reset(target) : cursor.follow(target,dt,16 + 8 * catchUp);
      snap = false;
      const progress = CYCLE * clamp((unit - APPROACH) / (CYCLE * TRAVEL));
      const state = position(progress);
      const { chapter, expanded, delta } = state;
      const fixed = still || (!world && started);
      const opacity = fixed ? 1 : state.opacity;
      const active = opacity > .18;
      const entered = unit >= 1.61;
      const pins = entered && progress <= .136 && ready;
      const viewKey = [chapter,expanded,active,entered,pins].join("/");
      if (priorView !== viewKey) {
        priorView = viewKey;
        dirty = true;
        setView({ chapter,expanded,active,entered,pins });
      }

      if (unit !== lastUnit || dirty) {
        const small = width < 741;
        const zoom = still ? Number(unit >= .52) : curve(-.076,1.16,unit);
        const scale = small ? .91 : .455;
        set("--aperture",scale + zoom * (1 - scale));
        set("--shift",(small ? 0 : -22.3) * (1 - zoom),"%");
        set("--raise",(small ? -6 : 0) * (1 - zoom),"%");
        set("--roll",still ? 0 : 6.6 * Math.sin(Math.PI * zoom),"deg");
        set("--rim",(1 - zoom) * 48,"px");
        set("--lift",1 - curve(.045,.51,zoom));
        set("--words",still ? 0 : curve(.74,1.13,unit) * (1 - curve(1.32,1.79,unit)));
        set("--spread",1 + .87 * curve(1.01,1.87,unit));
        set("--copy",opacity);
        set("--hud",curve(1.50,1.82,unit));
        set("--crop",24 * (1 - zoom),"%");
        set("--rise",fixed ? 0 : (1 - opacity) * Math.sign(-delta) * 15,"px");
        set("--exit",curve(4.795,5,progress) * .91);
        lastUnit = unit;
      }
      if (!still && (ready || unit !== target)) request();
      if (!world || !ready) return;
      const camera = still ? chapter + (expanded ? OPEN_OFFSET : 0) : progress;
      if (still && !dirty && priorProgress === camera) return;
      dirty = false;
      priorProgress = camera;
      if (!still) clock += dt;
      try {
        const anchors = world.render({
          progress: camera, intro: still ? 1 : curve(-.74,1.87,unit),
          time: still ? 0 : clock, reducedMotion: still,
          pointerX: still ? 0 : gazeX.follow(aimX,dt,10),
          pointerY: still ? 0 : gazeY.follow(aimY,dt,10),
        });
        if (pins) {
          anchors.forEach((tip,i) => {
            set("--pin-" + i + "-x",tip.x * 100,"%");
            set("--pin-" + i + "-y",tip.y * 100,"%");
          });
        }
        const alpha = chapter
          ? (still ? Number(expanded) : curve(.08,.185,delta) * (1 - curve(.274,.35,delta)))
          : curve(1.61,1.95,unit) * (1 - curve(.025,.155,Math.abs(delta)));
        drawCallouts(chart,anchors,width,height,chapter,alpha);
      } catch {
        useStaticView();
      }
    }
    function resume() {
      cancelAnimationFrame(frame);
      frame = previous = 0;
      measure = dirty = true;
      request();
    }
    wake.current = resume;

    async function initialize() {
      started = true;
      try {
        const { createWorld } = await import("@/world");
        if (disposed) return;
        world = createWorld(surface);
        resize();
        await world.prepare();
        if (disposed || !world) return;
        ready = true;
        invalidate();
        setStatus("ready");
      } catch {
        useStaticView();
      }
    }
    const proximity = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) {
        proximity.disconnect();
        void initialize();
      }
    }, { rootMargin: Math.max(1600,2.5 * innerHeight) + "px 0px" });
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      snap = true;
      resume();
    });
    const resizeObserver = new ResizeObserver(resize);
    const mutations = new MutationObserver(invalidate);
    mutations.observe(chart,{ childList: true, subtree: true });
    resizeObserver.observe(host);
    resizeObserver.observe(rail);
    resizeObserver.observe(document.body);
    proximity.observe(rail);
    visibility.observe(host);
    reduce.addEventListener("change",resume);
    surface.addEventListener("webglcontextlost",useStaticView);
    window.addEventListener("scroll",scroll,{ passive: true });
    window.addEventListener("pointermove",move,{ passive: true });
    window.addEventListener("blur",leave);
    document.addEventListener("visibilitychange",resume);
    return () => {
      disposed = true;
      wake.current = () => {};
      cancelAnimationFrame(frame);
      proximity.disconnect();
      visibility.disconnect();
      resizeObserver.disconnect();
      mutations.disconnect();
      reduce.removeEventListener("change",resume);
      surface.removeEventListener("webglcontextlost",useStaticView);
      window.removeEventListener("scroll",scroll);
      window.removeEventListener("pointermove",move);
      window.removeEventListener("blur",leave);
      document.removeEventListener("visibilitychange",resume);
      world?.dispose();
    };
  }, []);

  return { stage,canvas,status,...view };
}
