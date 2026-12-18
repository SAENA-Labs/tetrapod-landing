import { company, contact, infoLinks } from "@/ui/company";
import { policies } from "./policies";
import PolicyActions from "./PolicyActions";
import s from "./PolicyReader.module.css";

type PolicySlug = "terms" | "privacy" | "guidelines";
const number = (index: number) => String(index + 1).padStart(2, "0");

// Each sheet in the illustration is a section of this document.
function Pages({ count }: { count: number }) {
  const pitch = 62 / Math.max(1, count - 1);
  return (
    <svg className={s.pages} viewBox="0 0 304 202" fill="none" aria-hidden="true">
      <g strokeLinejoin="round">
        {Array.from({ length: count }, (_, i) => (
          <path key={i} transform={`translate(0 ${(count - 1 - i) * pitch})`}
            d="M13 55 177 6l112 54-164 70Z" fill="var(--info-paper)"
            stroke="var(--info-violet)" strokeOpacity={.24 + .68 * (i + 1) / count} />
        ))}
        <path d="M13 55 177 6l112 54-164 70Z" stroke="var(--info-violet)" fill="#f0ebff"/>
        <path d="m177 6 112 54-51-5Z" fill="#ac8af5"/>
        <path d="m13 55 112 75 36-15Z" fill="#6d28d9"/>
        <path d="m65 52 85-27m-69 37 105-35m-89 44 104-36m-87 46 103-38m-86 48 80-31"
          stroke="var(--info-violet)" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

export default function PolicyReader({ slug }: { slug: PolicySlug }) {
  const policy = policies[slug];
  const office = company.en;
  return (
    <main id="content" tabIndex={-1} data-policy={slug} className={s.reader}>
      <article id="document" aria-labelledby="document-title">
        <header className={s.heading}>
          <div>
            <div className={s.tools}>
              <span className={s.draft}>Draft for review</span>
              <PolicyActions />
            </div>
            <h1 id="document-title">{policy.title}</h1>
            <p>{policy.intro}</p>
          </div>
          <Pages count={policy.sections.length} />
        </header>

        <div className={s.column}>
          <nav className={s.contents} id="contents" tabIndex={-1} aria-labelledby="contents-heading">
            <h2 id="contents-heading">Table of contents</h2>
            <ol>
              {policy.sections.map(({ id, heading }, i) => (
                <li key={id}>
                  <a href={"#" + id}>
                    <span className={s.number} aria-hidden="true">{number(i)}</span>
                    {heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {policy.sections.map(({ id, heading, paragraphs }, i) => (
            <section key={id} id={id} tabIndex={-1} className={s.section} aria-labelledby={id + "-title"}>
              <h2 id={id + "-title"}>
                <a href={"#" + id}>
                  <span className={s.number} aria-hidden="true">{number(i)}</span>
                  {heading}
                </a>
              </h2>
              {paragraphs.map((text, n) => <p key={n}>{text}</p>)}
            </section>
          ))}

          <section className={s.contact} aria-labelledby="policy-contact-title">
            <h2 id="policy-contact-title">General inquiries</h2>
            <address>
              <a href={"mailto:" + contact.email}>{contact.email}</a>
              <span>{policy.contact}</span>
              <span>{office.name}</span>
              <span>{office.address}</span>
            </address>
          </section>
          <a className={s.return} href="#contents">Back to contents <span aria-hidden="true">↑</span></a>
        </div>
      </article>

      <nav className={s.related} aria-labelledby="related">
        <h2 id="related">Related information</h2>
        <ul>
          {infoLinks.filter(entry => entry.slug !== "status" && entry.slug !== slug).map(entry => (
            <li key={entry.slug}>
              <a href={"/info/" + entry.slug}>{entry.title}<span aria-hidden="true">↗</span></a>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
