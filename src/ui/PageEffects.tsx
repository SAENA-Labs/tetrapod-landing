import { useEffect, useRef } from "react";
import { clamp, curve, follower } from "./motion";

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
    let frame = 0, timer = 0, previous = 0;
    let measure = true;
    const channels = [
      ...ribbons.map((node) => ({ node, name: "--path", target: 0, spring: follower() })),
      { node: orbit, name: "--orbit", target: 0, spring: follower() },
      { node: orbit, name: "--recede", target: 0, spring: follower() },
    ];
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.setAttribute("data-visible", "");
        reveal.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -3% 0px" });
    document.querySelectorAll("[data-rise]").forEach((node) => reveal.observe(node));
    page.setAttribute("data-motion", "");

    function paint(now: number) {
      frame = 0;
      const dt = previous ? Math.min(.064, (now - previous) / 1000) : 0;
      previous = now;
      if (measure) {
        measure = false;
        const height = Math.max(1,innerHeight);
        const total = Math.max(document.documentElement.scrollHeight - height,1);
        const orbitTop = orbit.getBoundingClientRect().top;
        const footerTop = footer.getBoundingClientRect().top;
        ribbons.forEach((line, i) => {
          const top = line.getBoundingClientRect().top / height;
          channels[i].target = reduced.matches ? 0 : 1 - curve(.79, i ? -.7 : -.35, top);
        });
        channels[ribbons.length].target = reduced.matches ? 1 : curve(.84,-.02,orbitTop / height);
        channels[ribbons.length+1].target = reduced.matches ? 0 : curve(.98,.3,footerTop / height);
        rail.current!.style.setProperty("--percent", clamp(scrollY / total) * 400 + "%");
      }
      let moving = false;
      for (const { node, name, spring, target } of channels) {
        const old = spring.value;
        const value = reduced.matches || !dt ? spring.reset(target) : spring.follow(target,dt,21);
        if (old !== value || !dt) node.style.setProperty(name, String(value));
        moving ||= value !== target;
      }
      if (moving) frame = requestAnimationFrame(paint);
    }
    function invalidate() {
      measure = true;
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
