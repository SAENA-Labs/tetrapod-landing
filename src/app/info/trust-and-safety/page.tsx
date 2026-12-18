import { metadataFor } from "@/search/metadata";
import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { company, contact } from "@/ui/company";
import s from "./Trust.module.css";

export const metadata: Metadata = metadataFor(
  "/info/trust-and-safety",
  "Trust & Safety — TETRAPOD",
  "See how the TETRAPOD website handles prompts and pilot briefs, where a person reviews AI drafts, and how to tell Saena Labs about a concern.",
);

type Topic = {
  id: string;
  title: string;
  intro: string;
  entries: [string, ReactNode][];
};

const topics: Topic[] = [
  {
    id: "sharing",
    title: "Prompts & briefs",
    intro: "You can explore the products with a fictional task. Leave out customer names, account details and confidential records.",
    entries: [
      ["Ask AI", <>Read the prompt describing the four products. <strong>Copy prompt</strong> puts that text on your clipboard. You decide whether to paste it into an AI assistant.</>],
      ["Plan a pilot", <>Choose a product and describe one task. The page builds a brief in your browser. You can copy it or save a text file. Neither action submits the brief to {company.en.name}</>],
    ],
  },
  {
    id: "review",
    title: "Human review",
    intro: "An order for 24 parts and a ledger entry for 22 leave a question open. What happened to the other two?",
    entries: [
      ["Check the source", "In the ERP example, compare the order with the receipt and the ledger. A difference alone cannot tell you whether a delivery is pending or an entry is missing."],
      ["Make a decision", "In the AX example, a person checks the draft against the records. If evidence is missing, the reviewer can hold the request and record why. The demonstration uses fictional records."],
    ],
  },
  {
    id: "device",
    title: "Your device",
    intro: "On a shared device, check what you leave behind after exploring the site.",
    entries: [
      ["Copies and files", "After you close the page, copied text may still be on your clipboard and saved briefs may remain in Downloads. Remove any copies you no longer need."],
      ["Diagrams", <>The interactive diagrams can remember your theme and motion choices in browser storage. For more on site data, read the <a href="/info/privacy">Privacy Policy</a>.</>],
    ],
  },
  {
    id: "tools",
    title: "External tools",
    intro: "When you move from this site to another service, check how that service handles your information.",
    entries: [
      ["AI assistants", "Use a tool your organization approves. Review the prompt before sending it and check the answer against the product descriptions before relying on it."],
      ["Links and exports", "Research links open other sites. If you export a diagram as an animation, your browser may load the software that creates the file from jsDelivr."],
    ],
  },
  {
    id: "report",
    title: "Report a concern",
    intro: "If a demo shows something unexpected or a page appears to expose private information, please let us know.",
    entries: [
      ["What to include", "Give the page name, the action you took and what appeared instead of the result you expected. Leave out passwords, private records and screenshots that identify people."],
      ["Contact us", <>
        <a className={s.mail} href={"mailto:" + contact.email}>{contact.email} <Arrow /></a>
        <address>{company.en.name}<br />{company.en.address}</address>
      </>],
    ],
  },
];

function Arrow() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      <path d="M2.5 11.5l9-9m-9 0h9v9" />
    </svg>
  );
}

export default function TrustAndSafety() {
  return (
    <main className={s.trust} id="content" tabIndex={-1}>
      <div className={s.hero}>
        <div>
          <h1>Trust &amp; Safety</h1>
          <p>What stays in your browser, what you choose to share and where a person checks the work.</p>
          <a className={s.guidelines} href="/info/guidelines">Community Guidelines <Arrow /></a>
        </div>
        <Image
          className={s.sculpture}
          src="/photography/trust-crystal.webp"
          alt=""
          width={1536}
          height={1024}
          sizes="(max-width: 479px) 96vw, (max-width: 635px) 460px, (max-width: 820px) 52vw, (max-width: 1410px) 48vw, 678px"
          preload
        />
      </div>
      <nav className={s.topics} aria-label="Trust and safety topics">
        {topics.map(({id, title}) => <a key={id} href={"#" + id}>{title}</a>)}
      </nav>
      {topics.map(({ id, title, intro, entries }) => (
        <section className={s.topic} id={id} key={id} aria-labelledby={id + "-heading"}>
          <div className={s.lead}>
            <h2 id={id + "-heading"}>{title}</h2>
            <p>{intro}</p>
          </div>
          <dl className={s.entries}>
            {entries.map(([term, body]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{body}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </main>
  );
}
