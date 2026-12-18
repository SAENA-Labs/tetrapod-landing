import { useEffect, useRef } from "react";

// Announce only the final string. Substitute a few visible glyphs as text resolves.
export function Decode({ value }: { value: string }) {
  const slot = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const glyphs = "XHRTKJEVQ0794/+-";
    const start = performance.now();
    let id = 0;
    const update = (now: number) => {
      const p = Math.min((now - start) / 650, 1);
      const cursor = Math.floor(p * (value.length + 5));
      slot.current!.textContent = value.split("").map((c, i) => {
        if (i < cursor - 4 || i > cursor || c === " ") return c;
        return glyphs[(Math.floor(now / 64) + i * 3) % glyphs.length];
      }).join("");
      if (p < 1) id = requestAnimationFrame(update);
    };
    id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={slot} aria-hidden="true">{value}</span>
    </>
  );
}
