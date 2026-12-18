import { metadataFor } from "@/search/metadata";
import type { Metadata } from "next";
import { contact } from "@/ui/company";
import BrowserCheck from "./BrowserCheck";
import s from "./Status.module.css";

export const metadata: Metadata = metadataFor(
  "/info/status",
  "Service Status — TETRAPOD",
  "See what TETRAPOD publishes about service availability and check browser support for 3D tours and pilot briefs on your device.",
);

function Signal() {
  return (
    <svg className={s.signal} aria-hidden="true" viewBox="0 0 324 90" fill="none" stroke="currentColor" strokeWidth="1.3">
      {Array.from({ length: 19 }, (_, i) => {
        const left = 32 + i * 2;
        const middle = 81 - i * 4;
        const right = 21 + i * 2;
        return (
          <path key={i} d={`M6 45 C38 45 57 ${left} ${68 + i} ${left}
            C125 ${left} 113 ${middle} ${149 + i} ${middle}
            S198 ${right} ${222 + i} ${right} C273 ${right} 275 45 318 45`} />
        );
      })}
      <circle cx="5" cy="45" r="3.5" fill="currentColor" />
      <circle cx="319" cy="45" r="3.5" fill="var(--info-paper)" />
    </svg>
  );
}

export default function StatusPage() {
  return (
    <main id="content" tabIndex={-1} className={s.page}>
      <div className={s.title}>
        <h1>Service Status</h1>
        <Signal />
      </div>
      <section className={s.notice} aria-labelledby="notices">
        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="13" cy="13" r="11" />
          <path d="M8 13h10" />
        </svg>
        <div>
          <h2 id="notices">Service notices</h2>
          <p>TETRAPOD doesn’t publish live availability or incident history here.</p>
        </div>
        <a href={"mailto:" + contact.email}>
          Email Saena Labs
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M3 13 13 3M3 3h10v10" />
          </svg>
        </a>
      </section>
      <BrowserCheck />
    </main>
  );
}
