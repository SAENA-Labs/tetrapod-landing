import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Bouncy } from "ldrs/react";
import { clamp } from "./motion";
import { site } from "./content";
import type { Locale } from "./catalog";

type Kinetic = ReturnType<typeof import("@/world/kinetic").createKinetic>;

export function Registration({ children }: { children?: React.ReactNode }) {
  return (
    <div className="registration relative flex items-center justify-between">
      {[0, 1, 2, 3].map((i) => <span key={i} aria-hidden="true" />)}
      {children}
    </div>
  );
}

export function Hero({ lang, paused }: { lang: Locale; paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frozen = useRef(paused);
  const [loaded, setLoaded] = useState(0);
  const [fallback, setFallback] = useState(false);
  const content = site[lang];
  useEffect(() => { frozen.current = paused; }, [paused]);

  useEffect(() => {
    const element = canvas.current!;
    const intro = element.closest("section")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let scene: Kinetic | undefined;
    let id = 0, posX = 0, posY = 0, x = 0, y = 0, time = 0, prev = 0;
    let visible = false, closed = false, needsFrame = true;

    function resize() {
      scene?.resize(element.clientWidth, element.clientHeight, Math.min(1.75, devicePixelRatio));
      needsFrame = true;
    }
    function pointer(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const rect = element.getBoundingClientRect();
      x = clamp((event.clientX - rect.left) / rect.width) * 2 - 1;
      y = clamp((event.clientY - rect.top) / rect.height) * 2 - 1;
    }
    function leave() { x = y = 0; }
    function fail() {
      cancelAnimationFrame(id);
      scene?.dispose();
      scene = undefined;
      setFallback(true);
      setLoaded(100);
    }
    function tick(now: number) {
      if (!visible || !scene || closed) return;
      id = requestAnimationFrame(tick);
      const elapsed = prev ? Math.min(0.075, (now - prev) / 1000) : 0;
      prev = now;
      if (document.hidden || frozen.current || (reduce.matches && !needsFrame)) return;
      time += elapsed;
      const ease = 1 - Math.exp(-elapsed * 5.5);
      posX += (x - posX) * ease;
      posY += (y - posY) * ease;
      const rect = intro.getBoundingClientRect();
      try {
        scene.render({
          time: reduce.matches ? 0 : time, pointerX: reduce.matches ? 0 : posX,
          pointerY: reduce.matches ? 0 : posY, progress: reduce.matches ? 0 : clamp(-rect.top / rect.height),
          reducedMotion: reduce.matches,
        });
        needsFrame = false;
      } catch {
        fail();
      }
    }
    function resume() {
      cancelAnimationFrame(id);
      prev = 0;
      if (visible) id = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    const resizeObserver = new ResizeObserver(resize);
    observer.observe(element);
    resizeObserver.observe(element);
    reduce.addEventListener("change", resize);
    element.addEventListener("pointermove", pointer);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("webglcontextlost", fail);

    async function load() {
      try {
        const { createKinetic } = await import("@/world/kinetic");
        if (closed) return;
        setLoaded(33);
        await new Promise<void>((done) => requestAnimationFrame(() => done()));
        if (closed) return;
        scene = createKinetic(element);
        resize();
        setLoaded(67);
        await new Promise<void>((done) => requestAnimationFrame(() => done()));
        if (closed) return;
        scene.render({ time: 0, pointerX: 0, pointerY: 0, progress: 0, reducedMotion: reduce.matches });
        setLoaded(100);
        resume();
      } catch {
        if (!closed) fail();
      }
    }
    void load();
    return () => {
      closed = true;
      observer.disconnect();
      resizeObserver.disconnect();
      cancelAnimationFrame(id);
      reduce.removeEventListener("change", resize);
      element.removeEventListener("pointermove", pointer);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("webglcontextlost", fail);
      scene?.dispose();
    };
  }, []);

  return (
    <section className="opening gutter" id="home">
      <h1><span className="sr-only">TETRAPOD. </span>{content.opening}</h1>
      <div className="kinetic relative overflow-hidden">
        <canvas className="absolute inset-0 size-full" ref={canvas} aria-hidden="true" />
        {fallback && <Image fill unoptimized className="object-cover" alt="" src="/photography/server-detail.webp" />}
      </div>
      <Registration><a className="eyeline" href="#approach">{content.start}</a></Registration>
      <div className="boot fixed inset-0 grid place-items-center" aria-hidden={loaded === 100} role="status">
        {loaded < 100 && <Bouncy size={62} speed={1.45} color="#EFE8FD" />}
        <strong>{String(loaded).padStart(3, "0")}</strong>
        <span className="sr-only">TETRAPOD</span>
      </div>
    </section>
  );
}
