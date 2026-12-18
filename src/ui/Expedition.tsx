"use client";

import Image from "next/image";
import { Bouncy } from "ldrs/react";
import { useEffect, useState } from "react";
import { Ambience } from "./Ambience";
import { Callouts } from "./Callouts";
import { products, ui, type Locale } from "./catalog";
import { Decode } from "./Decode";
import { OPEN_OFFSET } from "./motion";
import { Overlay, type Panel } from "./Overlay";
import { useFlight } from "./useFlight";
import { Wordmark } from "./Wordmark";

export function Expedition() {
  const [lang, setLang] = useState<Locale>("en");
  const [panel, setPanel] = useState<Panel | null>(null);
  const { stage, canvas, status, chapter, active, expanded, jump } = useFlight(panel !== null);
  const text = ui[lang];
  const product = products[chapter - 1];
  const loading = status === "loading";
  const next = products[chapter]?.name ?? text.home;
  const toggleLayers = () => jump(chapter + (expanded ? 0 : OPEN_OFFSET));
  const toggleLabel = expanded ? text.assemble : text.layers;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <main ref={stage} className="stage fixed inset-0 isolate overflow-hidden" data-status={status}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <Callouts lang={lang} chapter={chapter} />
      {status === "static" && <Still chapter={chapter} lang={lang} expanded={expanded} />}

      <div className="hud absolute inset-0" inert={loading}>
        <header className="brand absolute">
          <h1>
            <button onClick={() => jump(0)} aria-label={"TETRAPOD / " + text.home}>
              <Wordmark className="wordmark" />
            </button>
          </h1>
          {!product && (
            <div className="readout byline">
              <p className="micro soft">/ &nbsp; Enterprise AI</p>
              <p className="micro"><Decode value="Saena Labs, Inc." /></p>
            </div>
          )}
        </header>

        {!product && (
          <section className="mission readout absolute text-right">
            <h2 className="micro eyebrow">{text.mission}</h2>
            <p>{text.summary}</p>
          </section>
        )}

        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {product ? product.name + ". " + product[lang].body : text.home}
        </div>
        {product && (
          <section
            className="product readout absolute"
            inert={!active}
            key={chapter}
            aria-labelledby="product-name"
          >
            <p className="micro eyebrow">0{chapter} &nbsp; / &nbsp; {product[lang].field}</p>
            <h2 id="product-name" className="display">{product.name}</h2>
            <p className="body">{product[lang].body}</p>
            <div className="product-actions micro flex flex-wrap items-center">
              <button className="bracket" onClick={toggleLayers} aria-pressed={expanded}>
                {toggleLabel}
              </button>
              {product.asset && (
                <button className="open-gallery flex items-center gap-2" onClick={() => setPanel(product)} aria-haspopup="dialog">
                  <Image unoptimized width={56} height={37} src={"/renders/" + product.asset + "-orbit.webp"} alt="" />
                  {text.gallery} ↗
                </button>
              )}
            </div>
          </section>
        )}

        {product && active && status === "ready" && (
          <button
            className="object-target absolute"
            aria-label={toggleLabel}
            tabIndex={-1}
            onClick={toggleLayers}
          />
        )}

        <div className="ambience absolute flex flex-col items-start">
          <button className="discover micro text-left" onClick={() => jump(chapter + 1)}>
            {product ? next : text.start}
            <svg aria-hidden="true" width="12" height="15" viewBox="0 0 12 15" stroke="currentColor" fill="none">
              <path d="M6 0V14M1 9L6 14L11 9" />
            </svg>
          </button>
          <Ambience lang={lang} chapter={chapter} />
        </div>

        <nav className="utilities micro absolute flex items-center" aria-label={text.index}>
          <button
            className="lang"
            onClick={() => setLang(lang === "en" ? "ko" : "en")}
            aria-label={lang === "en" ? "한국어로 보기" : "View in English"}
          >
            <span className={lang === "en" ? "chosen" : ""}>EN</span>
            <span aria-hidden="true"> / </span>
            <span className={lang === "ko" ? "chosen" : ""}>KO</span>
          </button>
          <button onClick={() => setPanel("prompt")} aria-haspopup="dialog">{text.ai}</button>
          <button className="index-open flex items-center gap-2" onClick={() => setPanel("index")} aria-haspopup="dialog">
            {text.index}
            <span aria-hidden="true" className="slashes" />
          </button>
        </nav>
      </div>

      {loading && (
        <div className="loading absolute inset-0 grid place-items-center" role="status">
          <Bouncy size={49} speed={1.55} color="#EFE8FD" />
          <span className="sr-only">Loading TETRAPOD</span>
        </div>
      )}
      {panel && (
        <Overlay
          panel={panel} lang={lang} chapter={chapter}
          jump={jump} close={() => setPanel(null)}
        />
      )}
    </main>
  );
}

// Retain the same controls and product data if WebGL creation or drawing fails.
function Still({ chapter, lang, expanded }: { chapter: number; lang: Locale; expanded: boolean }) {
  const product = products[chapter - 1];
  return (
    <div className="still absolute inset-0">
      {!product ? (
        <svg className="still-mark" viewBox="0 0 240 240" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} transform={"translate(120 120) scale(" + (1 - i / 30) + ") rotate(" + i + ")"}
              d="M-38-100H38L25-17L103 16L65 82L0 34L-65 82L-103 16L-25-17Z" />
          ))}
        </svg>
      ) : product.asset && !expanded ? (
        <div className="still-photo absolute">
          <Image unoptimized fill src={"/renders/" + product.asset + "-orbit.webp"} alt={product.name} />
        </div>
      ) : (
        <div className="still-stack absolute" data-open={expanded}>
          {product[lang].layers.map((layer) => <p key={layer} className="micro">{layer}</p>)}
        </div>
      )}
    </div>
  );
}
