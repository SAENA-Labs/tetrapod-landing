import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Bouncy } from "ldrs/react";
import { ServerDisplay } from "./ServerDisplay";
import { Prompt, Brief } from "./Brief";
import { products, ui, type Locale, type Product } from "./catalog";
import { infoLinks } from "./company";
import { angles, destinations, images, secondaryViews, site, srcFor } from "./content";
import type { Section } from "../atlas/copy";
import { seekChapter } from "./useFlight";

const Atlas = dynamic(() => import("@/atlas/Atlas"), {
  ssr: false,
  loading: () => <div className="grid h-dvh place-items-center"><Bouncy size={48} color="#EFE8FD" /></div>,
});

export type Panel = "menu" | "prompt" | Product | { brief: number } | { atlas: number; section?: Section };
export type Show = Dispatch<SetStateAction<Panel | null>>;

export function Language({ lang }: { lang: Locale }) {
  return (
    <Link className="language" href={lang === "en" ? "/ko" : "/"}
      prefetch={false} scroll={false} hrefLang={lang === "en" ? "ko" : "en"}
      aria-label={lang === "en" ? "한국어로 보기" : "View in English"}>
      <span aria-current={lang === "en"}>EN</span> / <span aria-current={lang === "ko"}>KO</span>
    </Link>
  );
}

export function InfoLinks() {
  return (
    <section className="site-info" lang="en" aria-label="Info">
      <h3>Info</h3>
      <ul>
        {infoLinks.map(({ slug, title }) => (
          <li key={slug}>
            <a href={"/info/" + slug} hrefLang="en">
              {title}<span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

type Props = { panel: Panel; lang: Locale; show: Show };

export function Overlay({ panel, lang, show }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const c = site[lang];
  const text = ui[lang];
  const kind = typeof panel === "string" ? panel : "brief" in panel ? "brief" : "atlas" in panel ? "atlas" : "details";
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => { dialog.current!.scrollTop = 0; }, [kind]);
  return (
    <dialog
      ref={dialog} aria-labelledby="panel-title" data-kind={kind} className="overlay"
      onCancel={(event) => { event.preventDefault(); show(null); }}
      onClick={(event) => { if (event.target === event.currentTarget) show(null); }}
    >
      <button className="capsule dismiss" onClick={() => show(null)}>
        {text.close}
        <svg width="13" height="13" aria-hidden="true" stroke="currentColor" strokeWidth="1.5">
          <path d="M1 1L12 12M12 1L1 12" />
        </svg>
      </button>
      {panel === "menu" ? (
        <nav className="sheet menu">
          <h2 id="panel-title" className="sr-only">{c.nav}</h2>
          {c.sections.map((label, i) => (
            <a key={i} className="menu-entry" href={"#" + destinations[i]} onClick={() => show(null)}>
              {label}<span>↗</span>
            </a>
          ))}
          <section className="menu-atlas">
            <p className="eyeline">{c.atlas}</p>
            <div className="grid grid-cols-2">
              {products.map((product, i) => (
                <button key={product.name} onClick={() => show({ atlas: i })}>{product.name} ↗</button>
              ))}
            </div>
          </section>
          <InfoLinks />
          <div className="menu-tools flex flex-wrap items-center justify-between gap-3">
            <Language lang={lang} />
            <button className="capsule dark" onClick={() => show("prompt")}>{text.ai}<i /></button>
          </div>
        </nav>
      ) : panel === "prompt" ? <Prompt lang={lang} /> : "atlas" in panel ? (
        <>
          <h2 className="sr-only" id="panel-title">{products[panel.atlas].name} · {c.atlasTitle}</h2>
          <Atlas lang={lang} index={panel.atlas} initial={panel.section} />
        </>
      ) : "brief" in panel ? <Brief lang={lang} start={panel.brief} /> : (
        <ProductProfile key={panel.name} product={panel} show={show} lang={lang} />
      )}
    </dialog>
  );
}

export function ProductLinks({ index, lang, show }: { index: number; lang: Locale; show: Show }) {
  const c = site[lang];
  return (
    <div className="product-links">
      <button onClick={() => show({ atlas: index })} aria-haspopup="dialog">
        {c.actions[index]} <span aria-hidden="true">↗</span>
      </button>
      <button onClick={() => show({ atlas: index, section: secondaryViews[index] })} aria-haspopup="dialog">
        {c.secondary[index]} <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}

function ProductProfile({ product, lang, show }: { product: Product; lang: Locale; show: Show }) {
  const [slide, setSlide] = useState(0);
  const [part, setPart] = useState(0);
  const touch = useRef<number | null>(null);
  const c = site[lang];
  const text = ui[lang];
  const index = products.indexOf(product);
  const hasGallery = product.asset === "gpu";
  function navigate(step: number) {
    setSlide((current) => (current + step + angles.length) % angles.length);
  }
  useEffect(() => {
    if (!hasGallery) return;
    function key(event: KeyboardEvent) {
      if (event.key === "ArrowRight") navigate(1);
      if (event.key === "ArrowLeft") navigate(-1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [hasGallery]);
  return (
    <div className="profile sheet">
      <figure className="profile-image">
        {product.asset === "server" ? <ServerDisplay lang={lang} display="profile" /> : (
        <div className="photo relative overflow-hidden"
          onPointerDown={(e) => { touch.current = e.clientX; }}
          onPointerUp={(e) => {
            if (touch.current === null || !hasGallery) return;
            const distance = e.clientX - touch.current;
            if (Math.abs(distance) > 36) navigate(distance < 0 ? 1 : -1);
            touch.current = null;
          }}
        >
          <Image
            src={hasGallery ? srcFor(product, slide) : "/photography/" + images[index] + ".webp"}
            alt={hasGallery ? product.name + " / " + angles[slide][lang] : c.softwareAlt[index]}
            fill unoptimized draggable={false} className="object-contain"
          />
        </div>
        )}
        {hasGallery && (
          <>
            <div className="thumbs flex items-center justify-between">
              {angles.map((view, i) => (
                <button key={i} onClick={() => setSlide(i)} aria-label={view[lang]} aria-pressed={slide === i}
                  className="min-w-0" style={{ maxWidth: "calc((100% - 36px) / 4)" }}>
                  <Image width={96} height={64} unoptimized src={srcFor(product, i)} alt="" />
                </button>
              ))}
            </div>
            <figcaption className="flex items-center justify-between eyeline">
              <button aria-label={text.prev} onClick={() => navigate(-1)}>←</button>
              <span aria-live="polite">{angles[slide][lang]} &nbsp; / &nbsp; 0{slide + 1}</span>
              <button aria-label={text.next} onClick={() => navigate(1)}>→</button>
            </figcaption>
          </>
        )}
      </figure>
      <section className="profile-copy">
        <p className="eyeline">0{index + 1} / {product[lang].field}</p>
        <h2 id="panel-title">{product.name}</h2>
        <p>{product[lang].body}</p>
        <ProductLinks lang={lang} index={index} show={show} />
        <div className="profile-parts" role="group" aria-label={c.profilePart}>
          {product[lang].layers.map((layer, i) =>
            <button key={layer} aria-pressed={i===part} onClick={() => setPart(i)}>{layer}</button>)}
        </div>
        <p className="profile-detail" aria-live="polite">{product[lang].details[part]}</p>
        {hasGallery && <p className="profile-detail">{c.chipMemory}</p>}
        <div className="flex flex-wrap gap-3">
          <button className="capsule" onClick={() => {
            show(null);
            requestAnimationFrame(() => seekChapter(index + 1));
          }}>{hasGallery ? c.mainTour : c.all}<span>↓</span></button>
          <button className="capsule" onClick={() => show({ brief: index })}>{c.plan}<span>↗</span></button>
        </div>
      </section>
    </div>
  );
}
