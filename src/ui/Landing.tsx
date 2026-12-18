"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { products, ui, type Locale } from "./catalog";
import { company, contact } from "./company";
import { destinations, images, site } from "./content";
import Inference from "../atlas/plates/Inference";
import { Campus } from "../campus/Campus";
import { Decode } from "./Decode";
import { Expedition } from "./Expedition";
import { Hero } from "./Hero";
import { ServerDisplay } from "./ServerDisplay";
import { Orbit } from "./Orbit";
import { Overlay, ProductLinks, Language, InfoLinks, type Panel, type Show } from "./Overlay";
import { PageEffects, Ribbon } from "./PageEffects";
import { Wordmark } from "./Wordmark";

export function Landing() {
  const [lang, setLang] = useState<Locale>("en");
  const [panel, show] = useState<Panel | null>(null);
  const text = ui[lang];
  const c = site[lang];
  const toggle = () => setLang(lang === "en" ? "ko" : "en");
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return (
    <>
      <PageEffects />
      <a className="home-link fixed" href="#home" aria-label={"TETRAPOD / " + text.home}>
        <Wordmark />
      </a>
      <nav className="toolbar fixed flex items-center" aria-label={c.nav}>
        <Language lang={lang} toggle={toggle} />
        <button className="capsule dark ask" onClick={() => show("prompt")} aria-haspopup="dialog">
          {text.ai}<i />
        </button>
        <button className="capsule burger" onClick={() => show("menu")} aria-label={c.nav} aria-haspopup="dialog">
          <span>{c.nav}</span><i />
        </button>
      </nav>
      <main>
        <Hero paused={panel !== null} lang={lang} />
        <section id="approach" className="approach gutter relative">
          <Ribbon />
          <h2 className="giant">
            {c.claim.map((line, i) => <span key={i} data-rise="">{line}</span>)}
          </h2>
          <div className="approach-grid">
            <div className="process relative overflow-hidden" data-rise="">
              <Image fill unoptimized alt="" src="/photography/assembly.webp" className="object-cover" />
            </div>
            <div className="paragraph" data-rise="">
              <p>{c.approach}</p>
              <a className="capsule" href="#products"><i />{c.toProducts}</a>
            </div>
          </div>
        </section>

        <section className="gutter portfolio" id="products">
          <div className="portfolio-lead">
            <h2 className="title" data-rise="">{c.productTitle}</h2>
            <div className="portfolio-guide" data-rise="">
              <p className="eyeline">{c.productIntro}</p>
              <a className="entry-atlas eyeline" href="#inference">{c.inferenceLink} ↓</a>
            </div>
          </div>
          <div className="product-grid grid">
            {products.map((product, i) => (
              <article key={product.name} data-rise="">
              <button className="entry text-left"
                onClick={() => show(product)} aria-haspopup="dialog">
                <span className="cover relative block overflow-hidden">
                  <Image fill unoptimized alt="" className="object-cover"
                    src={"/photography/" + images[i] + ".webp"} />
                  {product.asset && (
                    <Image fill unoptimized alt="" className="alternate object-cover"
                      src={product.asset === "gpu" ? "/photography/gpu-exploded.webp" : "/photography/server-detail.webp"} />
                  )}
                  <span className="cover-focus grid place-items-center" aria-hidden="true">↗</span>
                </span>
                <span className="eyeline block">
                  {product[lang].field} &nbsp; / &nbsp; {product[lang].layers.join(" + ")}
                </span>
                <span className="product-title block"><span aria-hidden="true">→ </span>{product.name}</span>
              </button>
              <ProductLinks lang={lang} index={i} show={show} />
              </article>
            ))}
          </div>
        </section>

        <section id="inference" className="gutter inference-section" aria-labelledby="inference-title">
          <h2 className="sr-only" id="inference-title">{c.inferenceTitle}</h2>
          <div className="inference-content">
            <Inference lang={lang} />
          </div>
        </section>

        <section id="server" className="gutter viewer-section" aria-labelledby="server-title">
          <div className="viewer-lead">
            <div>
              <p className="eyeline" lang="en">sLLM Mini Box</p>
              <h2 id="server-title" data-rise="">{c.serverIntro}</h2>
            </div>
            <button className="capsule" onClick={() => show({ atlas: 2 })} aria-haspopup="dialog">
              {c.serverOpen}<span>↗</span>
            </button>
          </div>
          <ServerDisplay lang={lang} paused={panel !== null} />
        </section>

        <Campus lang={lang} paused={panel !== null} explore={atlas => show({ atlas })} />

        <section id="review" tabIndex={-1} className="prelude relative gutter">
          <Ribbon aqua />
          <h2 className="title relative" data-rise="">{c.story}</h2>
          <div className="phone-copy">
            {c.storyDetail.map((line) => <p key={line}>{line}</p>)}
          </div>
        </section>
        <Expedition lang={lang} paused={panel !== null} inspect={show} atlas={(index) => show({ atlas: index })} />
        <Orbit lang={lang} paused={panel !== null} open={() => show({ brief: 0 })} />
        <Footer lang={lang} show={show} toggle={toggle} />
      </main>
      {panel && <Overlay lang={lang} show={show} panel={panel} toggle={toggle} />}
    </>
  );
}

function Footer({ lang, toggle, show }: { lang: Locale; toggle: () => void; show: Show }) {
  const c = site[lang];
  const business = company[lang];
  return (
    <footer className="site-footer relative gutter">
      <div className="footer-grid grid">
        <div>
          <p className="footer-intro">{c.footer}</p>
          <button className="capsule dark" onClick={() => show({ brief: 0 })}>{c.plan}<span>↗</span></button>
        </div>
        <div className="links flex flex-col items-start">
          {c.sections.slice(0, -1).map((label, i) => <a key={label} href={"#" + destinations[i]}>{label}</a>)}
        </div>
        <div className="footer-contact">
          <div className="links flex flex-col items-start">
            <button onClick={() => show("prompt")}>{ui[lang].ai} ↗</button>
            <Language lang={lang} toggle={toggle} />
          </div>
          <address className="footer-company" aria-label={lang === "ko" ? "기업 정보" : "Company information"}>
            <strong>{business.name}</strong>
            <span className="footer-officer">
              <span>{lang === "ko" ? "대표" : "Representative"}</span> {business.representative}
            </span>
            <span>{business.address}</span>
            <span className="footer-reach">
              <a href={"tel:" + contact.tel}>
                <span>{lang === "ko" ? "전화" : "Phone"}</span> {contact.phone[lang]}
              </a>
              <a href={"mailto:" + contact.email}>
                <span>{lang === "ko" ? "이메일" : "Email"}</span> {contact.email}
              </a>
            </span>
          </address>
        </div>
        <a className="capsule back" href="#home">{c.back}<span>↑</span></a>
      </div>
      <InfoLinks />
      <Wordmark className="signature w-full" />
      <div className="colophon eyeline flex justify-between">
        <span>© {business.name}</span><Decode value="TETRAPOD" />
      </div>
    </footer>
  );
}
