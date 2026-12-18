import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Bouncy } from "ldrs/react";
import type { Locale } from "./catalog";

const ServerViewer = dynamic(() => import("@/showroom/ServerViewer"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center">
    <Bouncy size={42} color="#efe8fd" />
  </div>,
});

export function ServerDisplay({ lang, display = "feature", paused = false }: {
  lang: Locale;
  display?: "profile" | "feature";
  paused?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(display === "profile");
  useEffect(() => {
    if (reached) return;
    const near = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setReached(true); near.disconnect(); }
    }, { rootMargin: "400px" });
    near.observe(host.current!);
    return () => near.disconnect();
  }, [reached]);
  return (
    <div ref={host} className="server-display relative overflow-hidden" data-display={display}>
      {reached && !paused
        ? <ServerViewer lang={lang} />
        : <Image src="/photography/server-studio.webp" fill unoptimized alt="" className="object-cover" />}
    </div>
  );
}
