"use client";

import { useEffect, useRef } from "react";
import s from "./PolicyReader.module.css";

export default function PolicyActions() {
  const meter = useRef<HTMLProgressElement>(null);
  useEffect(() => {
    const bar = meter.current;
    const article = bar?.closest("article");
    if (!bar || !article) return;

    let pending = 0;
    const measure = () => {
      pending = 0;
      const { top, height } = article.getBoundingClientRect();
      const distance = height - window.innerHeight;
      bar.value = distance > 0 ? Math.min(1, Math.max(0, -top / distance)) : 1;
    };
    const queue = () => {
      if (!pending) pending = window.requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(queue);
    observer.observe(article);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    measure();
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(pending);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <>
      <progress ref={meter} className={s.meter} aria-label="Reading progress" value={0} max={1} />
      <button type="button" className={s.print} onClick={() => window.print()}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
          <path d="M6.5 8V3h11v5M6.5 17H3V8h18v9h-3.5m-11-4h11v8h-11zM16 10.5h2" />
        </svg>
        Print
      </button>
    </>
  );
}
