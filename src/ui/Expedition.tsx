import Image from "next/image";
import { Bouncy } from "ldrs/react";
import { Callouts } from "./Callouts";
import { products, ui, type Locale, type Product } from "./catalog";
import { destinations, site } from "./content";
import { OPEN_OFFSET } from "./motion";
import { seekChapter, trackHeight, useFlight } from "./useFlight";

type Props = { lang: Locale; paused: boolean; inspect: (product: Product) => void; atlas: (index: number) => void };

export function Expedition({ lang, paused, inspect, atlas }: Props) {
  const { stage, canvas, status, chapter, active, expanded, entered, pins } = useFlight(paused);
  const text = ui[lang];
  const page = site[lang];
  const title = page.sections[destinations.indexOf("tour")];
  const product = products[chapter - 1];
  const toggle = () => seekChapter(chapter + (expanded ? 0 : OPEN_OFFSET));
  const toggleLabel = expanded ? text.assemble : text.layers;

  return (
    <section id="tour" aria-label={title} style={{ height: trackHeight }}>
      <div className="stage sticky top-0 isolate overflow-hidden" ref={stage} data-status={status}>
        <div className="door-copy absolute">
          {page.storyDetail.map((line) => <p key={line}>{line}</p>)}
        </div>
        <div className="aperture absolute inset-0 overflow-hidden">
          <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
          {status === "loading" && (
            <div className="absolute inset-0 grid place-items-center" role="status">
              <Bouncy size={50} speed={1.55} color="#EFE8FD" />
              <span className="sr-only">TETRAPOD</span>
            </div>
          )}
          {status === "static" && <Still chapter={chapter} lang={lang} expanded={expanded} />}
        </div>
        <div className="arrival pointer-events-none absolute inset-0 grid place-content-center" aria-hidden="true">
          {page.sceneTitle.map((line) => <span key={line}>{line}</span>)}
        </div>
        <Callouts lang={lang} chapter={chapter} />
        <div className="hud absolute inset-0" inert={!entered || status === "loading"}>
          <div aria-live="polite" aria-atomic="true" className="sr-only">
            {product ? product.name + ". " + product[lang].body : text.home}
          </div>
          {product && (
            <section className="product absolute" inert={!active} key={chapter} aria-labelledby="product-name">
              <p className="micro eyebrow">0{chapter} &nbsp; / &nbsp; {product[lang].field}</p>
              <h2 id="product-name">{product.name}</h2>
              <p className="body">{product[lang].body}</p>
              <div className="product-actions micro flex flex-wrap items-center">
                {product.asset === "gpu" ? (
                  <>
                    <button className="bracket" onClick={() => atlas(3)} aria-haspopup="dialog">{page.chipLink} ↗</button>
                    <button className="tour-atlas" onClick={toggle} aria-pressed={expanded}>{toggleLabel}</button>
                  </>
                ) : (
                  <>
                    <button className="bracket" onClick={toggle} aria-pressed={expanded}>{toggleLabel}</button>
                    <button className="tour-atlas" onClick={() => atlas(chapter - 1)} aria-haspopup="dialog">{page.actions[chapter - 1]} ↗</button>
                  </>
                )}
                <button className="open-gallery flex items-center gap-2" onClick={() => inspect(product)} aria-haspopup="dialog">
                  {product.asset && (
                    <Image unoptimized width={56} height={37} src={"/photography/" + product.asset + "-studio.webp"} alt="" />
                  )}
                  {product.asset === "server" ? page.serverViews : product.asset ? text.gallery : page.detail} ↗
                </button>
              </div>
            </section>
          )}
          {product && active && status === "ready" && (
            <button className="object-target absolute" aria-label={toggleLabel} tabIndex={-1} onClick={toggle} />
          )}
          {pins && products.map((part, i) => (
            <button
              key={part.name} className="pod-pin absolute" aria-haspopup="dialog" onClick={() => atlas(i)}
              aria-label={part.name + " / " + page.atlas}
              title={part.name}
              style={{ left: "var(--pin-" + i + "-x)", top: "var(--pin-" + i + "-y)" }}
            />
          ))}
          {!product && active && (
            <div className="tour-quick">
              <p className="eyeline">{page.atlas}</p>
              {products.map((part, i) => (
                <button key={part.name} onClick={() => atlas(i)} aria-haspopup="dialog">{part.name} ↗</button>
              ))}
            </div>
          )}
          <nav aria-label={title} className="tour-bar absolute flex items-center justify-between">
            <div className="flex items-center">
              {products.map((part, i) => (
                <button key={part.name} onClick={() => seekChapter(i + 1)} aria-label={part.name}
                  aria-current={chapter === i + 1 ? "step" : undefined}>
                  0{i + 1}
                </button>
              ))}
            </div>
            <a href="#pilot">{chapter === 0 || chapter === 4 ? page.exit : page.skip} ↓</a>
          </nav>
        </div>
      </div>
    </section>
  );
}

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
          <Image unoptimized fill src={"/photography/" + product.asset + "-studio.webp"} alt={product.name} />
        </div>
      ) : (
        <div className="still-stack absolute" data-open={expanded}>
          {product[lang].layers.map((layer) => <p key={layer} className="micro">{layer}</p>)}
        </div>
      )}
    </div>
  );
}
