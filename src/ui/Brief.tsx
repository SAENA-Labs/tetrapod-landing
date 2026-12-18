import { useRef, useState } from "react";
import { makePrompt, products, ui, type Locale } from "./catalog";
import { company } from "./company";
import { site } from "./content";

function CopyText({ value, lang, prompt = false }: { value: string; lang: Locale; prompt?: boolean }) {
  const input = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState("");
  const [manual, setManual] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setManual(false);
    } catch {
      setManual(true);
      requestAnimationFrame(() => { input.current?.focus(); input.current?.select(); });
    }
  }
  function save() {
    const url = URL.createObjectURL(new Blob([value], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.download = "tetrapod-pilot-" + lang + ".txt";
    link.href = url;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2500);
  }
  const text = ui[lang];
  const content = site[lang];
  return (
    <>
      {(prompt || manual) && (
        <textarea
          className="copy-box" ref={input} value={value} readOnly
          aria-label={prompt ? text.promptTitle : content.briefTitle}
        />
      )}
      <div className="actions flex flex-wrap items-center gap-3" aria-live="polite">
        <button className="capsule dark" onClick={copy}>
          {copied === value ? text.copied : prompt ? text.copy : content.copy}
          <span aria-hidden="true">{copied === value ? "✓" : "↗"}</span>
        </button>
        {!prompt && <button className="capsule" onClick={save}>{content.save}<span aria-hidden="true">↓</span></button>}
        {manual && <small>{text.manual}</small>}
      </div>
    </>
  );
}

export function Prompt({ lang }: { lang: Locale }) {
  const text = ui[lang];
  return (
    <section className="sheet prompt">
      <p className="eyeline">{text.ai}</p>
      <h2 id="panel-title">{text.promptTitle}</h2>
      <p>{text.promptIntro}</p>
      <CopyText lang={lang} value={makePrompt(lang)} prompt />
    </section>
  );
}

export function Brief({ lang, start }: { lang: Locale; start: number }) {
  const [index, setIndex] = useState(start);
  const [goal, setGoal] = useState("");
  const c = site[lang];
  const value = [
    c.briefTitle,
    c.choose + " — " + products[index].name,
    ...(goal.trim() ? [c.goal + "\n" + goal.trim()] : []),
    c.briefAsk + "\n" + c.steps[index],
    products[index][lang].body,
    c.briefPlan,
  ].join("\n\n");

  return (
    <section className="sheet brief">
      <p className="eyeline">TETRAPOD / <span className="normal-case">{company[lang].name}</span></p>
      <h2 id="panel-title">{c.plan}</h2>
      <p>{c.planIntro}</p>
      <label className="field">
        <span className="eyeline">{c.choose}</span>
        <select value={index} onChange={(event) => setIndex(Number(event.target.value))}>
          {products.map((product, i) => <option key={product.name} value={i}>{product.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span className="eyeline">{c.goal}</span>
        <textarea value={goal} onChange={(event) => setGoal(event.target.value)} placeholder={c.steps[index]} maxLength={1000} />
      </label>
      <small>{c.private}</small>
      <CopyText lang={lang} value={value} />
    </section>
  );
}
