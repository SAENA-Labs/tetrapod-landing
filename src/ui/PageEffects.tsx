import { useEffect, useRef } from "react";
import { clamp, curve } from "./motion";

// Read document positions in one batch per requested frame. The browser owns
// scrolling, including touch momentum, link navigation and history restoration.
export function PageEffects() {
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const ribbons = Array.from(document.querySelectorAll<SVGSVGElement>(".ribbon"));
    const orbit = document.getElementById("pilot")!;
    const footer = document.querySelector("footer")!;
    const page = document.querySelector("main")!;
    let frame = 0, timer = 0;
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.setAttribute("data-visible", "");
        reveal.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -3% 0px" });
    const preview = new IntersectionObserver(([entry]) => {
      entry.target.toggleAttribute("data-running", entry.isIntersecting);
    });
    const film = document.getElementById("film")!;
    preview.observe(film);
    document.querySelectorAll("[data-rise]").forEach((node) => reveal.observe(node));
    page.setAttribute("data-motion", "");

    function paint() {
      frame = 0;
      const height = innerHeight;
      const total = document.documentElement.scrollHeight - height;
      const paths = ribbons.map((line) => line.getBoundingClientRect());
      const orbitTop = orbit.getBoundingClientRect().top;
      const footerTop = footer.getBoundingClientRect().top;
      const progress = clamp(scrollY / Math.max(total, 1));
      rail.current!.style.setProperty("--percent", progress * 400 + "%");
      paths.forEach((bounds, i) => {
        const end = i ? -0.7 : -0.35;
        const offset = reduced.matches ? 0 : 1 - curve(0.79, end, bounds.top / height);
        ribbons[i].style.setProperty("--path", String(offset));
      });
      const flyIn = reduced.matches ? 1 : curve(0.84, -0.02, orbitTop / height);
      orbit.style.setProperty("--orbit", String(flyIn));
      orbit.style.setProperty("--recede", String(reduced.matches ? 0 : curve(0.98, 0.3, footerTop / height)));
    }
    function invalidate() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function scroll() {
      invalidate();
      rail.current!.setAttribute("data-moving", "");
      clearTimeout(timer);
      timer = window.setTimeout(() => rail.current?.removeAttribute("data-moving"), 750);
    }
    const resize = new ResizeObserver(invalidate);
    resize.observe(document.body);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", invalidate);
    reduced.addEventListener("change", invalidate);
    invalidate();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      reveal.disconnect();
      preview.disconnect();
      resize.disconnect();
      page.removeAttribute("data-motion");
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", invalidate);
      reduced.removeEventListener("change", invalidate);
    };
  }, []);
  return <div className="progress fixed" aria-hidden="true" ref={rail}><span /></div>;
}

export function Ribbon({ aqua = false }: { aqua?: boolean }) {
  return (
    <svg className={aqua ? "ribbon aqua" : "ribbon violet"} viewBox="0 0 800 720" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={aqua ? "aqua-line" : "purple-line"} x1="0" y1=".2" x2="1" y2=".7">
          <stop stopColor={aqua ? "#8ef6ea" : "#5430ca"} />
          <stop offset=".5" stopColor={aqua ? "#60e7f3" : "#6142ff"} />
          <stop offset="1" stopColor={aqua ? "#46adc9" : "#a999fd"} />
        </linearGradient>
      </defs>
      <path d={aqua
        ? "M886 60C590 142 520-10 287 36C-42 101-4 451 219 491C387 522 564 413 498 247C423 60 116 267 574 646"
        : "M-45 33C296 65 537 310 436 539C325 791-73 606 101 389C217 244 542 373 648 659"}
        pathLength="1" stroke={aqua ? "url(#aqua-line)" : "url(#purple-line)"} strokeWidth="31" strokeLinecap="round" />
    </svg>
  );
}
