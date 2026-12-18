"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Ambience, useAmbience } from "./Ambience";
import { products, ui, type Locale } from "./catalog";
import { destinations, images, site } from "./content";
import { Decode } from "./Decode";
import { Expedition } from "./Expedition";
import { Hero, Registration } from "./Hero";
import { Orbit } from "./Orbit";
import { Overlay, Language, type Panel, type Show } from "./Overlay";
import { PageEffects, Ribbon } from "./PageEffects";
import { Wordmark } from "./Wordmark";

const cuts = ["server-detail", "gpu-installed", "ax", "server-installed", "erp", "gpu-detail"];

export function Landing() {
  const [lang, setLang] = useState<Locale>("en");
  const [panel, show] = useState<Panel | null>(null);
  const sound = useAmbience(panel === "reel");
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
        <Ambience sound={sound} lang={lang} />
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

        <section className="film gutter" id="film" aria-label={c.reel}>
          <Marquee label={c.reel} />
          <button className="play relative block w-full overflow-hidden" aria-label={c.reel}
            onClick={() => show("reel")} aria-haspopup="dialog">
            {cuts.map((name, i) => (
              <Image key={name} fill unoptimized alt="" src={"/photography/" + name + ".webp"}
                className="cut object-cover" style={{ animationDelay: i * 1.55 + "s" }} />
            ))}
            <span className="play-title absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <span>{lang === "en" ? "Watch" : "영상"}</span>
              <span className="play-icon grid place-items-center"><i /></span>
              <span>{lang === "en" ? "Film" : "보기"}</span>
            </span>
          </button>
          <Registration />
          <Marquee label={c.reel} />
        </section>

        <section className="gutter portfolio" id="products">
          <div className="portfolio-lead">
            <h2 className="title" data-rise="">{c.productTitle}</h2>
            <p className="eyeline" data-rise="">{c.productIntro}</p>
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
                      src={"/photography/" + product.asset + "-installed.webp"} />
                  )}
                  <span className="cover-focus grid place-items-center" aria-hidden="true">↗</span>
                </span>
                <span className="eyeline block">
                  {product[lang].field} &nbsp; / &nbsp; {product[lang].layers.join(" + ")}
                </span>
                <span className="product-title block"><span aria-hidden="true">→ </span>{product.name}</span>
              </button>
              <button className="entry-atlas eyeline" onClick={() => show({ atlas: i })} aria-haspopup="dialog">
                {c.atlas} ↗
              </button>
              </article>
            ))}
          </div>
          <a href="#tour" className="capsule"><i />{c.all}</a>
        </section>

        <section className="prelude relative gutter">
          <Ribbon aqua />
          <h2 className="title relative" data-rise="">{c.story}</h2>
          <div className="phone-copy">
            {c.storyDetail.map((line) => <p key={line}>{line}</p>)}
          </div>
        </section>
        <Expedition lang={lang} paused={panel !== null} inspect={show} atlas={(index) => show({ atlas: index })} />
        <Orbit lang={lang} open={() => show({ brief: 0 })} />
        <Footer lang={lang} show={show} toggle={toggle} />
      </main>
      {panel && <Overlay lang={lang} show={show} sound={sound} panel={panel} toggle={toggle} />}
    </>
  );
}

function Marquee({ label }: { label: string }) {
  return (
    <div className="marquee overflow-hidden" aria-hidden="true">
      <span className="eyeline flex">
        {Array.from({ length: 10 }, (_, i) => <span key={i}>▶ ▶ ▶ &nbsp; {label}</span>)}
      </span>
    </div>
  );
}

function Footer({ lang, toggle, show }: { lang: Locale; toggle: () => void; show: Show }) {
  const c = site[lang];
  return (
    <footer className="relative gutter">
      <div className="footer-grid grid">
        <div>
          <p className="footer-intro">{c.footer}</p>
          <button className="capsule dark" onClick={() => show({ brief: 0 })}>{c.plan}<span>↗</span></button>
        </div>
        <div className="links flex flex-col items-start">
          {c.sections.slice(0, -1).map((label, i) => <a key={label} href={"#" + destinations[i]}>{label}</a>)}
        </div>
        <div className="links flex flex-col items-start">
          <button onClick={() => show("prompt")}>{ui[lang].ai} ↗</button>
          <button onClick={() => show("reel")}>{c.reel} ↗</button>
          <Language lang={lang} toggle={toggle} />
        </div>
        <a className="capsule back" href="#home">{c.back}<span>↑</span></a>
      </div>
      <Wordmark className="signature w-full" />
      <div className="colophon eyeline flex justify-between">
        <span>© Saena Labs, Inc.</span><Decode value="TETRAPOD" />
      </div>
    </footer>
  );
}
