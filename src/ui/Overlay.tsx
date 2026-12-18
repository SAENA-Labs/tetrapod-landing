import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { makePrompt, products, ui, type Locale, type Product } from "./catalog";

export type Panel = "index" | "prompt" | Product;

type OverlayProps = {
  panel: Panel;
  lang: Locale;
  chapter: number;
  close: () => void;
  jump: (point: number) => void;
};

export function Overlay({ panel, lang, chapter, close, jump }: OverlayProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const text = ui[lang];
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  const gallery = typeof panel === "object";

  return (
    <dialog
      ref={dialog}
      aria-labelledby="panel-title"
      className={gallery ? "overlay gallery" : "overlay"}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <button className="micro exit flex items-center gap-2" onClick={close}>
        {text.close}
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M2 2L14 14M14 2L2 14" />
        </svg>
      </button>

      {gallery ? (
        <Gallery product={panel} lang={lang} />
      ) : panel === "index" ? (
        <nav className="index-menu">
          <h2 id="panel-title" className="micro eyebrow">{text.index}</h2>
          {[text.home, ...products.map((p) => p.name)].map((title, i) => (
            <button
              key={title}
              className="flex w-full items-center text-left"
              aria-current={i === chapter ? "location" : undefined}
              onClick={() => { close(); jump(i); }}
            >
              <span className="micro">0{i}</span>
              {title}
              <span className="index-arrow ml-auto" aria-hidden="true">↗</span>
            </button>
          ))}
        </nav>
      ) : (
        <Prompt lang={lang} />
      )}
    </dialog>
  );
}

function Prompt({ lang }: { lang: Locale }) {
  const input = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState<"copy" | "copied" | "manual">("copy");
  const text = ui[lang];
  const prompt = makePrompt(lang);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied("copied");
    } catch {
      input.current?.focus();
      input.current?.select();
      setCopied("manual");
    }
  };

  return (
    <section className="prompt">
      <p className="micro eyebrow">{text.ai}</p>
      <h2 className="display" id="panel-title">{text.promptTitle}</h2>
      <p>{text.promptIntro}</p>
      <textarea ref={input} aria-label={text.promptTitle} readOnly value={prompt} />
      <div className="flex flex-wrap items-center gap-4" aria-live="polite">
        <button className="bracket micro" onClick={copy}>
          {copied === "copied" ? text.copied : text.copy}
        </button>
        {copied === "manual" && <small>{text.manual}</small>}
      </div>
    </section>
  );
}

const angles = ["orbit", "front", "detail"];
function Gallery({ product, lang }: { product: Product; lang: Locale }) {
  const [slide, setSlide] = useState(0);
  const start = useRef<number | null>(null);
  const text = ui[lang];
  function advance(by: number) {
    setSlide((current) => (current + by + angles.length) % angles.length);
  }
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") advance(1);
      if (event.key === "ArrowLeft") advance(-1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <figure
      className="gallery-frame absolute inset-0 select-none"
      onPointerDown={(event) => { start.current = event.clientX; }}
      onPointerUp={(event) => {
        if (start.current === null) return;
        const dx = event.clientX - start.current;
        if (Math.abs(dx) > 44) advance(dx < 0 ? 1 : -1);
        start.current = null;
      }}
    >
      <div className="photo absolute inset-0">
        {angles.map((angle, i) => (
          <Image
            key={angle}
            src={"/renders/" + product.asset + "-" + angle + ".webp"}
            alt={product.name + " / " + text.views[i]}
            aria-hidden={slide !== i}
            fill unoptimized draggable={false}
            className={slide === i ? "photo-active" : ""}
          />
        ))}
      </div>
      <figcaption className="absolute" aria-live="polite">
        <h2 className="display" id="panel-title">{product.name}</h2>
        <p className="micro">0{slide + 1} / 0{angles.length} &nbsp; {text.views[slide]}</p>
      </figcaption>
      <div className="gallery-controls absolute flex items-center justify-center gap-4">
        <button className="arrow" aria-label={text.prev} onClick={() => advance(-1)}>←</button>
        {angles.map((angle, i) => (
          <button
            className="thumb"
            key={angle}
            onClick={() => setSlide(i)}
            aria-label={text.views[i]}
            aria-pressed={slide === i}
          >
            <Image unoptimized width={84} height={56} src={"/renders/" + product.asset + "-" + angle + ".webp"} alt="" />
          </button>
        ))}
        <button className="arrow" aria-label={text.next} onClick={() => advance(1)}>→</button>
      </div>
    </figure>
  );
}
