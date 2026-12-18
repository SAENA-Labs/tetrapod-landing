"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { infoLinks } from "@/ui/company";
import s from "./Info.module.css";

export default function InfoNav() {
  const path = usePathname().replace(/\/$/, "");
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function dismiss(event: Event) {
      const list = menu.current;
      if (list?.open && event.target instanceof Node && !list.contains(event.target)) list.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  const links = infoLinks.map(({ slug, title }) => {
    const href = "/info/" + slug;
    return (
      <a key={slug} aria-current={path === href ? "page" : undefined} href={href}>
        {title}
      </a>
    );
  });

  return (
    <nav className={s.nav} aria-label="TETRAPOD information">
      <div className={s.wide}>{links}</div>
      <a href="/#products" className={s.explore}>
        <span>Products</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M2 10l8-8M2 2h8v8" />
        </svg>
      </a>
      <details className={s.narrow} ref={menu} onKeyDown={(event) => {
        if (event.key !== "Escape" || !event.currentTarget.open) return;
        event.currentTarget.open = false;
        event.currentTarget.querySelector("summary")?.focus();
      }}>
        <summary aria-label="Information menu">
          <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M2 8h18" /><path d="M2 14h18" />
          </svg>
        </summary>
        <div className={s.menu}>{links}</div>
      </details>
    </nav>
  );
}
