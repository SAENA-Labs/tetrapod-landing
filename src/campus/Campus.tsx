import { useEffect, useRef, useState } from "react";
import { Bouncy } from "ldrs/react";
import type { Locale } from "../ui/catalog";
import { ATRIUM, captions, chapters, groupOf, span, stops } from "./route";
import { useCampus } from "./useCampus";
import { makeAxScreen } from "./screen";
import s from "./Campus.module.css";

type Props = { lang: Locale; paused: boolean; explore: (product: number) => void };

function FloorPlan() {
  return (
    <svg viewBox="0 0 128 82" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.1" opacity=".72">
        <path d="M2 2H126V80H90V67H38V80H2ZM37 2V35H91V2M37 80V50H91V80M2 52H26M101 52H126M19 2V20H2M112 2V20H126"/>
        <path d="M46 2V22H82V2M52 22V35M76 22V35M56 2V22M64 2V22M72 2V22" />
        <path d="M7 29H29V35H7ZM7 39H29V45H7ZM100 29H121V35H100ZM100 39H121V45H100Z" />
        <path d="M7 58H30V63H7ZM7 68H30V73H7ZM99 58H121V63H99ZM99 68H121V73H99Z" />
      </g>
      <path d="M37 50H91V67H37Z" fill="#f5be82" fillOpacity=".31" stroke="#f8d4aa" strokeWidth="1.3" />
      <circle cx="64" cy="58" r="3" fill="#ffdfbb" />
    </svg>
  );
}

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 21V3M4 11L12 3L20 11" stroke="currentColor" strokeWidth="1.55"
        transform={back ? undefined : "rotate(180 12 12)"} />
    </svg>
  );
}

function Draft({ lang, close }: { lang: Locale; close: () => void }) {
  const panel = useRef<HTMLDialogElement>(null);
  const texture = useRef<HTMLDivElement>(null);
  const t = captions[lang];
  useEffect(() => {
    const dialog = panel.current!;
    texture.current!.replaceChildren(makeAxScreen(lang));
    dialog.showModal();
    return () => dialog.close();
  }, [lang]);
  return (
    <dialog ref={panel} className={s.draft} aria-labelledby="ax-example"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <article>
        <header>
          <h3 id="ax-example">AX Software &nbsp; / &nbsp; P-017</h3>
          <button className="capsule dark" onClick={close}>{t.close}<span aria-hidden="true">×</span></button>
        </header>
        <div className={s.screen} ref={texture} aria-hidden="true" />
        <p>{lang === "ko"
          ? "가상 사례입니다. 발주서에는 24개, 원장에는 22개가 기록돼 있습니다. AI 에이전트는 담당자에게 결재 전에 입고 내역을 확인하라고 제안합니다."
          : "In this example, the order shows 24 units and the ledger shows 22. The agent recommends checking the receiving log before the buyer approves the request."}</p>
      </article>
    </dialog>
  );
}

export function Campus({ lang, paused, explore }: Props) {
  const [draft, setDraft] = useState(false);
  const { frame, canvas, status, index, jump } = useCampus(lang, paused || draft);
  const t = captions[lang];
  const p = stops[index], group = groupOf(p);
  const [kicker, title, body] = t.paragraphs[index];
  const [destination, arrival, welcome] = t.paragraphs[stops.indexOf(0)];
  const subviews = stops.filter(stop => groupOf(stop) === group);
  const loading = status === "loading";
  if (status === "unavailable") {
    return (
      <section id="campus" className={s.rail+" "+s.fallback} aria-labelledby="campus-title">
        <div className={s.summary}>
          <p role="status">{t.unavailable}</p>
          <h2 id="campus-title">{t.title}</h2>
          <p>{t.summary}</p>
          <button className={s.link} onClick={() => setDraft(true)} aria-haspopup="dialog">{t.draft} ↗</button>
          <a href="#review">{t.continue} <span aria-hidden="true">↘</span></a>
        </div>
        {draft && <Draft lang={lang} close={() => setDraft(false)} />}
      </section>
    );
  }
  const last = index === stops.length - 1;
  const next = () => {
    if (!last) jump(stops[index + 1]);
    else document.getElementById("review")?.scrollIntoView();
  };
  const back = () => { if (index > 0) jump(stops[index - 1]); };
  const detail = p === 1 || p === 2 ? 0 : p === 5 || p === 6 ? 2 : p >= 7 ? 3 : null;
  return (
    <section id="campus" className={s.rail} style={{ height: (span + 1) * 100 + "svh" }}
      aria-labelledby="campus-title">
      <h2 id="campus-title" className="sr-only">{t.title}</h2>
      <div ref={frame} className={s.stage} data-loading={loading} data-district={group}
        data-hero={p === 0} data-screen={p === 3} data-atrium={p === ATRIUM}
        onKeyDown={event => {
          if (event.ctrlKey || event.metaKey || event.altKey || draft) return;
          if (event.key === "ArrowRight") { event.preventDefault(); next(); }
          if (event.key === "ArrowLeft") { event.preventDefault(); back(); }
        }}>
        {loading && (
          <div className={s.loading} role="status">
            <Bouncy size={34} color="#efe8fd"/>
            {t.loading}
          </div>
        )}
        <canvas ref={canvas} className={s.world} aria-hidden="true" />
        <div className={s.graduation} aria-hidden="true"><i /></div>

        <div className={s.welcome} inert={loading || p !== 0}>
          <div className={s.intro}>
            <p className={s.kicker}><i />{destination}</p>
            <h3>{arrival}</h3>
            <p className={s.excerpt}>{welcome}</p>
            <button className="capsule" onClick={next}>{t.enter} <Arrow /></button>
          </div>
          <aside className={s.card}>
            <div className={s.destination}>
              <span>{t.destination}</span>
              <span>15F</span>
            </div>
            <div className={s.plan}>
              <span>15</span>
              <FloorPlan />
            </div>
            <p>{t.department}</p>
            <div className={s.deck}>
              <span>ERP Connector</span>
              <span>AX Software</span>
            </div>
            <svg className={s.leader} viewBox="0 0 180 42" fill="none" aria-hidden="true">
              <path d="M0 40H97L135 2H180" stroke="white" strokeOpacity=".68"/>
              <circle cx="4" cy="40" r="3" fill="#fff4dc"/>
            </svg>
          </aside>
        </div>

        {!loading && p === -4 && (
          <button className={s.start} onClick={next}>{t.start} <Arrow /></button>
        )}
        {!loading && p > 0 && (
          <div className={s.caption} key={p}>
            <p className={s.kicker}><i />{kicker}</p>
            <h3>{title}</h3>
            {body && <p className={s.excerpt}>{body}</p>}
            {p === 3 && (
              <button className={s.link} onClick={() => setDraft(true)} aria-haspopup="dialog">{t.draft} ↗</button>
            )}
            {detail !== null && (
              <button className={s.link} onClick={() => explore(detail)} aria-haspopup="dialog">
                {detail === 3 ? t.research : t.details} ↗
              </button>
            )}
          </div>
        )}

        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {title}. {body}
        </div>
        <div className={s.controls}>
          <nav className={s.path} aria-label={t.title}>
            {chapters.map((point, i) => (
              <button key={point} onClick={() => jump(point)} aria-label={t.menu[i]}
                aria-current={group === i ? "step" : undefined}>
                <span>0{i + 1}</span>
                <span className={s.tooltip} aria-hidden="true">{t.menu[i]}</span>
              </button>
            ))}
          </nav>
          <div className={s.move}>
            <a href="#review">{last ? t.continue : t.skip} <span aria-hidden="true">↘</span></a>
            <button disabled={index === 0} aria-label={t.back} onClick={back}><Arrow back /></button>
            <button onClick={next} aria-label={last ? t.continue : t.next}><Arrow /></button>
          </div>
        </div>
        {subviews.length > 1 && (
          <div role="group" aria-label={t.sub} className={s.subviews}>
            {subviews.map(stop => <button key={stop} aria-pressed={p === stop}
              aria-label={t.paragraphs[stops.indexOf(stop)][1]}
              onClick={() => jump(stop)}><i /></button>)}
          </div>
        )}
      </div>
      {draft && <Draft lang={lang} close={() => setDraft(false)} />}
    </section>
  );
}
