import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Bouncy } from "ldrs/react";
import { clamp, follower } from "./motion";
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
    let visible = false, closed = false, ready = false, needsFrame = true;
    let pointerPresent = false, strength = 0, measuring = true, target = 0;
    const scroll = follower();

    function request() {
      if (!id && visible && ready && !closed && !document.hidden) id = requestAnimationFrame(tick);
    }
    function measure() { measuring = true; }
    function resize() {
      scene?.resize(element.clientWidth, element.clientHeight, devicePixelRatio);
      needsFrame = measuring = true;
      request();
    }
    function pointer(event: PointerEvent) {
      if (!event.isPrimary || reduce.matches || frozen.current) return;
      x = clamp(event.offsetX / Math.max(1,element.clientWidth)) * 2 - 1;
      y = clamp(event.offsetY / Math.max(1,element.clientHeight)) * 2 - 1;
      pointerPresent = true;
    }
    function leave() { pointerPresent = false; }
    function fail() {
      ready = false;
      cancelAnimationFrame(id);
      scene?.dispose();
      scene = undefined;
      setFallback(true);
      setLoaded(100);
    }
    function tick(now: number) {
      id = 0;
      if (!visible || !scene || closed || document.hidden) return;
      const elapsed = prev ? Math.min(.066, (now - prev) / 1000) : 0;
      prev = now;
      const still = reduce.matches;
      if (!still) request();
      if (frozen.current || (still && !needsFrame)) return;
      if (measuring) {
        const rect = intro.getBoundingClientRect();
        target = clamp(-rect.top / Math.max(1,rect.height));
        measuring = false;
      }
      if (elapsed === 0) scroll.reset(target);
      if (!still) time += elapsed;
      const ease = 1 - Math.exp(-elapsed * 7.8);
      posX += (x - posX) * ease;
      posY += (y - posY) * ease;
      strength += (Number(pointerPresent) - strength) * ease;
      try {
        scene.render({
          time, pointerX: posX, pointerY: posY, pointerStrength: strength,
          progress: still ? 0 : scroll.follow(target,elapsed,18), reducedMotion: still,
        });
        needsFrame = false;
      } catch {
        fail();
      }
    }
    function resume() {
      cancelAnimationFrame(id);
      id = prev = 0;
      measuring = true;
      request();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    const resizeObserver = new ResizeObserver(resize);
    observer.observe(element);
    resizeObserver.observe(element);
    reduce.addEventListener("change", resize);
    window.addEventListener("scroll", measure, { passive: true });
    document.addEventListener("visibilitychange", resume);
    element.addEventListener("pointerdown", pointer, { passive: true });
    element.addEventListener("pointermove", pointer, { passive: true });
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointercancel", leave);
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
        await scene.prepare();
        if (closed || !scene) return;
        scene.render({ time: 0, pointerX: 0, pointerY: 0, progress: 0, reducedMotion: reduce.matches });
        ready = true;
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
      window.removeEventListener("scroll", measure);
      document.removeEventListener("visibilitychange", resume);
      element.removeEventListener("pointerdown", pointer);
      element.removeEventListener("pointercancel", leave);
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
