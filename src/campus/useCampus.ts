import { useEffect, useRef, useState } from "react";
import type { Locale } from "../ui/catalog";
import { clamp, curve, follower } from "../ui/motion";
import { distanceAt, nearest, positionAt, span, stops } from "./route";
import { makeSequence } from "./stills";

type World = ReturnType<typeof import("./world").createCampus>;
type Status = "loading" | "ready" | "unavailable";

export function useCampus(lang: Locale, paused: boolean) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stills = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [index, setIndex] = useState(0);
  const [photos, setPhotos] = useState(false);
  const flags = useRef({ lang, paused, photos });
  const wake = useRef<() => void>(() => {});

  function jump(p: number) {
    const view = frame.current;
    const rail = view?.parentElement;
    if (!rail || !view) return;
    const range = rail.offsetHeight - view.clientHeight;
    window.scrollTo({
      top: scrollY + rail.getBoundingClientRect().top + distanceAt(p) * range / span,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  useEffect(() => {
    flags.current = { lang, paused, photos };
    wake.current();
  }, [lang, paused, photos]);

  useEffect(() => {
    const view = frame.current!;
    const surface = canvas.current!;
    const rail = view.parentElement!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const cursor = follower(), eyeX = follower(), eyeY = follower();
    const sequence = makeSequence(stills.current!, invalidate);
    let world: World | undefined;
    let gone = false, live = false, warmed = false, ready = false;
    let visible = false, measure = true, dirty = true, snap = true;
    let width = 1, height = 1, range = 1;
    let target = 0, time = 0, gazeX = 0, gazeY = 0;
    let raf = 0, previous = 0, previousStep = -1, previousPos = -Infinity;
    let uncover = 0;

    function request() {
      if (!raf && !gone && visible && !flags.current.paused && !document.hidden) raf = requestAnimationFrame(draw);
    }
    function invalidate() {
      dirty = true;
      request();
    }
    function measureSoon() {
      measure = true;
      request();
    }
    function resize() {
      width = Math.max(1, view.clientWidth);
      height = Math.max(1, view.clientHeight);
      range = Math.max(1, rail.offsetHeight - height);
      world?.resize(width, height, devicePixelRatio);
      measure = true;
      invalidate();
    }
    function fallback() {
      if (gone) return;
      const scene = world;
      world = undefined;
      ready = false;
      setStatus("unavailable");
      invalidate();
      scene?.dispose();
    }
    function resume() {
      cancelAnimationFrame(raf);
      raf = previous = 0;
      measure = true;
      invalidate();
    }
    function look(event: PointerEvent) {
      if (motion.matches || event.pointerType === "touch") return;
      gazeX = clamp(event.clientX / width) * 2 - 1;
      gazeY = clamp(event.clientY / height) * 2 - 1;
    }
    function center() { gazeX = gazeY = 0; }

    function draw(now: number) {
      raf = 0;
      if (gone || !visible || flags.current.paused || document.hidden) return;
      const { lang: language, photos } = flags.current;
      const dt = previous ? Math.min((now - previous) / 1000, .067) : 0;
      previous = now;
      if (measure) {
        measure = false;
        target = span * clamp(-rail.getBoundingClientRect().top / range);
      }
      const still = motion.matches;
      const fast = curve(.2, 2.1, Math.abs(target - cursor.value));
      const distance = still || snap ? cursor.reset(target) : cursor.follow(target, dt, 14 + fast * 9);
      snap = false;
      const p = positionAt(distance);
      const step = nearest(p);
      const position = still ? stops[step] : p;
      if (step !== previousStep) {
        previousStep = step;
        setIndex(step);
      }
      const changed = position !== previousPos || dirty;
      if (changed) {
        const tower = still ? Number(position === 0) : curve(-.41,-.1,p) * (1 - curve(.21,.62,p));
        view.style.setProperty("--tower", tower.toFixed(4));
        view.style.setProperty("--arrive", (still ? Number(position < -3.5) : 1 - curve(-3.99,-3.59,p)).toFixed(4));
        view.style.setProperty("--travel", (100 * distance / span).toFixed(3) + "%");
        previousPos = position;
        dirty = false;
      }
      const showWorld = !photos && ready && !!world;
      if (live !== showWorld) {
        live = showWorld;
        clearTimeout(uncover);
        if (showWorld) {
          // Preserve the preceding frame until the first WebGL frame is visible.
          uncover = window.setTimeout(sequence.release, 540);
        }
      }
      if (showWorld && world) {
        if (!still || changed) {
          if (!still) time += dt;
          try {
            world.render({
              progress: position,
              language,
              time: still ? 0 : time,
              reducedMotion: still,
              pointerX: still ? 0 : eyeX.follow(gazeX, dt, 8.5),
              pointerY: still ? 0 : eyeY.follow(gazeY, dt, 8.5),
            });
          } catch {
            fallback();
          }
        }
      } else if (changed) {
        sequence.render(position, language, still);
      }
      if (!still && (showWorld || distance !== target)) request();
    }

    async function prepare() {
      warmed = true;
      try {
        const { createCampus } = await import("./world");
        if (gone) return;
        world = createCampus(surface);
        resize();
        await world.prepare();
        if (gone || !world) return;
        ready = true;
        setStatus("ready");
        invalidate();
      } catch {
        fallback();
      }
    }

    const nearby = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !warmed) {
        nearby.disconnect();
        void prepare();
      }
    }, { rootMargin: Math.max(1200, 2 * innerHeight) + "px 0px" });
    const observing = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      snap = true;
      resume();
    });
    const dimensions = new ResizeObserver(resize);
    dimensions.observe(view);
    dimensions.observe(rail);
    dimensions.observe(document.body);
    nearby.observe(rail);
    observing.observe(view);
    wake.current = resume;
    window.addEventListener("scroll", measureSoon, { passive: true });
    window.addEventListener("blur", center);
    document.addEventListener("visibilitychange", resume);
    motion.addEventListener("change", resume);
    surface.addEventListener("webglcontextlost", fallback);
    view.addEventListener("pointermove", look, { passive: true });
    view.addEventListener("pointerleave", center);
    return () => {
      gone = true;
      wake.current = () => {};
      cancelAnimationFrame(raf);
      clearTimeout(uncover);
      nearby.disconnect();
      observing.disconnect();
      dimensions.disconnect();
      window.removeEventListener("scroll", measureSoon);
      window.removeEventListener("blur", center);
      document.removeEventListener("visibilitychange", resume);
      motion.removeEventListener("change", resume);
      surface.removeEventListener("webglcontextlost", fallback);
      view.removeEventListener("pointermove", look);
      view.removeEventListener("pointerleave", center);
      sequence.release();
      world?.dispose();
    };
  }, []);

  return { frame, canvas, stills, status, index, photos: photos || status === "unavailable", setPhotos, jump };
}
