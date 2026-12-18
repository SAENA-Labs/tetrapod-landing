import type { ReactNode } from "react";
import { Wordmark } from "@/ui/Wordmark";
import { company, contact } from "@/ui/company";
import InfoNav from "./InfoNav";
import s from "./Info.module.css";

export default function InfoLayout({ children }: { children: ReactNode }) {
  const office = company.en;
  return (
    <div className={s.paper} lang="en">
      <a className={s.skip} href="#content">Skip to content</a>
      <header className={s.masthead}>
        <a className={s.brand} href="/" aria-label="TETRAPOD home">
          <Wordmark />
        </a>
        <InfoNav />
      </header>
      {children}
      <footer className={s.foot}>
        <div className={s.colophon}>
          <p><strong>{office.name}</strong> <span>Representative {office.representative}</span></p>
          <address>
            <span>{office.address}</span>
            <div className={s.contact}>
              <a href={"mailto:" + contact.email}>{contact.email}</a>
              <a href={"tel:" + contact.tel}>{contact.phone.en}</a>
            </div>
          </address>
          <a href="/" className={s.back}>
            <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M18 10H2m7-7-7 7 7 7" />
            </svg>
            Back to TETRAPOD
          </a>
        </div>
      </footer>
    </div>
  );
}
