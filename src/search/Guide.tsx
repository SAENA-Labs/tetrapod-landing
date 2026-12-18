import Image from "next/image";
import { notFound } from "next/navigation";
import { Wordmark } from "@/ui/Wordmark";
import { products, type Locale } from "@/ui/catalog";
import { images } from "@/ui/content";
import { company } from "@/ui/company";
import { guides } from "./copy";
import { pathFor, slugs } from "./paths";
import { StructuredData } from "./metadata";
import s from "./Guide.module.css";

export function productIndex(slug: string) {
  const index = slugs.findIndex(value => value === slug);
  if (index < 0) notFound();
  return index;
}

export function Guide({ lang, index }: {lang: Locale; index: number}) {
  const ko = lang === "ko";
  const other = ko ? "en" : "ko";
  const home = pathFor(lang);
  const product = products[index];
  const copy = product[lang];
  const guide = guides[lang][index];
  const next = (index + 1) % products.length;
  return (
    <div className={s.page} lang={lang}>
      <StructuredData lang={lang} index={index} />
      <header className={s.nav}>
        <a href={home} aria-label="TETRAPOD"><Wordmark /></a>
        <a href={pathFor(other,index)} hrefLang={other} lang={other}>{ko ? "English" : "한국어"} ↗</a>
      </header>
      <main className={s.main}>
        <article>
          <div className={s.lead}>
            <div>
              <p className={s.label}>0{index + 1} / 04 &nbsp; · &nbsp; {copy.field}</p>
              <h1>{product.name}</h1>
              <h2>{guide.heading}</h2>
              <p>{copy.body}</p>
              <a className="capsule dark" href={home + "#product-" + slugs[index]}>
                {ko ? "인터랙티브 제품 보기" : "Explore the interactive view"} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <Image src={"/photography/" + images[index] + ".webp"} alt={guide.alt} width={1536} height={1024} unoptimized preload />
          </div>
          <section className={s.parts}>
            <h2>{ko ? "구성 요소와 역할" : "How the parts fit together"}</h2>
            <dl>{copy.layers.map((layer,i) => (
              <div key={layer}><dt>{layer}</dt><dd>{copy.details[i]}</dd></div>
            ))}</dl>
          </section>
          <section className={s.questions}>
            <h2>{ko ? "자주 묻는 질문" : "Common questions"}</h2>
            <div>{guide.questions.map(([q,a]) => (
              <div key={q}><h3>{q}</h3><p>{a}</p></div>
            ))}</div>
          </section>
        </article>
        <nav className={s.next} aria-label={ko ? "제품 탐색" : "Explore the products"}>
          <a href={home + "#products"}>← {ko ? "전체 제품" : "All products"}</a>
          <a href={pathFor(lang,next)}>{products[next].name} →</a>
        </nav>
      </main>
      <footer className={s.foot}>
        <span>© {company[lang].name}</span>
        <a href="/info/trust-and-safety" lang="en">Trust &amp; Safety</a>
        <a href={home + "#pilot"}>{ko ? "도입 검토 준비" : "Plan a pilot"} ↗</a>
      </footer>
    </div>
  );
}
