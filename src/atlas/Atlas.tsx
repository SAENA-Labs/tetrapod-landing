"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { chipSections, flows, illustrations, products, sections, specs, type Section } from "./copy";
import Figure, { type Lang } from "./Figure";
import Silicon from "./Silicon";
import ChipTour from "./ChipTour";
import ERP from "./plates/ERP";
import AX from "./plates/AX";
import Industries from "./plates/Industries";
import Inference from "./plates/Inference";
import Board from "./plates/Board";
import s from "./Atlas.module.css";

type Props = { lang: Lang; index: number; initial?: Section };
const views: Section[][] = [
  ["erp", "industries", "flow"],
  ["ax", "inference", "flow"],
  ["parts", "inference", "layers", "flow"],
  ["zoom", "board", "parts", "silicon", "layers", "flow"],
];
type Navigate = (next: Section, focus?: boolean) => void;

function Hardware({ lang, index, go }: Props & { go: Navigate }) {
  const ko = lang === "ko";
  const server = index === 2;
  const kind = server ? "server" : "card";
  const text = illustrations[kind][lang];
  const [selected, setSelected] = useState(server ? 1 : 2);
  const selectId = useId();

  return (
    <>
      <div className={s.split}>
        <div className={s.instrument}>
          <Figure lang={lang} kind={kind} active={selected} onSelect={setSelected}
            title={text.title} label={text.label} caption={text.caption} />
        </div>
        <div className={s.context}>
          <p className={s.code}>{products[index][lang]}</p>
          <h3>{text.headline}</h3>
          <p className={s.body}>{text.body}</p>
          <div className={s.parts} role="group" aria-label={ko ? "부품 선택" : "Select a component"}>
            {text.parts.map(([part, detail], i) =>
              <div key={part} data-current={i===selected}>
                <button type="button" aria-pressed={i===selected} aria-controls={selectId + i} onClick={() => setSelected(i)}>
                  <span>0{i+1}</span>{part}<span aria-hidden="true">{i===selected ? "−" : "+"}</span>
                </button>
                <p id={selectId + i} hidden={i!==selected} className={s.body}>{detail}</p>
              </div>)}
          </div>
          <p className={s.sr} aria-live="polite">{text.parts[selected].join(". ")}</p>
          <button type="button" className={s.jump} onClick={() => go(server ? "flow" : "silicon", true)}>
            {server ? ko ? "요청 처리 과정 보기" : "Follow a request" : ko ? "트랜지스터까지 확대해 보기" : "Explore the transistors"}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
      <div className={s.outro}>
        <div>
          <h4>{text.detail}</h4>
          {server && <dl className={s.specs}>
            {specs.map(row => <div key={row.en}>
              <dt>{row[lang]}</dt><dd>{row.value}{row.cores && (ko ? " · " + row.cores + "코어" : " · " + row.cores + " cores")}</dd>
            </div>)}
          </dl>}
          <p className={s.body}>{text.note}</p>
        </div>
        <figure>
          <div className={s.image}>
            <Image fill unoptimized src={server ? "/photography/server-installed.webp" : "/photography/gpu-studio.webp"}
              sizes="(max-width:800px) 94vw, 44vw" alt={server
                ? ko ? "사내 서버실의 랙에 장착한 sLLM Mini Box" : "The sLLM Mini Box mounted in a server rack"
                : ko ? "가로로 나란히 놓인 방열핀과 PCIe 접점이 보이는 GPU AC" : "GPU AC with parallel cooling fins and PCIe contacts"} />
          </div>
          <figcaption className={s.code}>{server
            ? ko ? "sLLM Mini Box  /  랙 장착 예시" : "sLLM Mini Box  /  Rack installation"
            : ko ? "GPU AC  /  방열판과 PCIe 접점" : "GPU AC  /  Heatsink and PCIe contacts"}</figcaption>
        </figure>
      </div>
    </>
  );
}

function Diagram({ lang, index, mode }: Props & { mode: "flow" | "layers" }) {
  const item = products[index];
  const src = '/diagrams/' + item.id + '-' + mode + '-' + lang + '.html';
  const name = item.name + " · " + sections[mode][lang];
  const ko = lang === "ko";
  return (
    <figure className={s.diagram}>
      <iframe key={src} src={src} title={name} allow="fullscreen" />
      <figcaption>
        <span>SeeCode</span>
        <a href={src} target="_blank" rel="noopener noreferrer">
          {ko ? "새 탭에서 크게 보기" : "Open full diagram"} ↗
        </a>
      </figcaption>
    </figure>
  );
}

function ReviewExample({ lang, index }: Props) {
  const ko = lang === "ko";
  const [alternate, setAlternate] = useState(false);
  const erp = index===0;
  const choices = erp
    ? ko ? ["원장 수량 22개", "원장 수량 24개"] : ["Ledger 22", "Ledger 24"]
    : ko ? ["결재 보류", "승인"] : ["Hold example", "Approval example"];
  let result: string;
  if (erp) {
    result = alternate
      ? ko ? "발주서와 원장 모두 24개입니다. 담당자가 대조 결과를 검토합니다." : "Difference of 0. Quantities match and the case goes to a reviewer."
      : ko ? "원장에 기록된 수량이 발주서보다 2개 적습니다. 구매 담당자가 입고 내역을 확인할 때까지 처리를 보류합니다." : "Difference of 2. The exception stays on hold while the buyer checks the delivery record.";
  } else {
    result = alternate
      ? ko ? "결재자가 보고서를 승인하고 근거를 남깁니다. 발주서와 원장의 수량은 그대로입니다." : "The review records approval and its supporting evidence. The order and ledger quantities stay unchanged."
      : ko ? "입고를 확인할 자료가 부족해 결재를 보류합니다. 결재자는 보류 사유와 필요한 서류를 기록합니다." : "The review records a hold. In this example the receiving team still needs to provide evidence.";
  }
  return (
    <div className={s.scenario}>
      <p className={s.code}>{ko ? "가상 사례  /  결과 비교" : "Fictional case  /  Compare outcomes"}</p>
      <div role="group" className={s.probes} aria-label={ko ? "예시 선택" : "Choose a scenario"}>
        {choices.map((option, i) => <button key={i} type="button" aria-pressed={Boolean(i)===alternate}
          onClick={() => setAlternate(Boolean(i))}>{option}</button>)}
      </div>
      <p className={s.body} aria-live="polite">{result}</p>
    </div>
  );
}

function Flow({ index, lang, go }: Props & { go: Navigate }) {
  const example = flows[index][lang];
  const ko = lang==="ko";
  return (
    <div className={s.split}>
      <Diagram index={index} lang={lang} mode="flow" />
      <div className={s.context}>
        <p className={s.code}>{ko ? "가상 사례  /  처리 과정" : "Fictional example  /  Proposed flow"}</p>
        <h3>{example.title}</h3>
        <ol className={s.flowSteps}>
          {example.steps.map(([step, detail], i) =>
            <li key={i}>
              <span>0{i+1}</span>
              <div><h4>{step}</h4><p className={s.body}>{detail}</p></div>
            </li>)}
        </ol>
        {index < 2
          ? <ReviewExample index={index} lang={lang} />
          : <button type="button" className={s.jump} onClick={() => go(index===3 ? "silicon" : "parts", true)}>
              {index===3 ? ko ? "고정 가중치로 계산해 보기" : "Try a fixed weight" : ko ? "서버 내부 보기" : "Inspect the server"}
              <span aria-hidden="true">↗</span>
            </button>}
      </div>
    </div>
  );
}

function Reader({ index, lang, initial }: Props) {
  const ko = lang==="ko";
  const product = products[index];
  const tabs = views[index];
  const [active, setActive] = useState<Section>(initial && tabs.includes(initial) ? initial : tabs[0]);
  // The close-up and the binary adder are two views of the same input.
  const [x, setX] = useState(5);
  const labels = index===3 ? { ...sections, ...chipSections } : sections;
  const scroller = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<Section, HTMLButtonElement | null>>>({});
  const uid = useId();
  useEffect(() => {
    const tab = tabRefs.current[active];
    const rail = tab?.parentElement;
    if (!tab || !rail) return;
    const bounds = rail.getBoundingClientRect();
    const item = tab.getBoundingClientRect();
    if (item.left < bounds.left) rail.scrollLeft += item.left-bounds.left-8;
    else if (item.right > bounds.right) rail.scrollLeft += item.right-bounds.right+8;
  }, [active, lang]);

  const go: Navigate = (next, focus = false) => {
    setActive(next);
    if (scroller.current) scroller.current.scrollTop = 0;
    if (focus) tabRefs.current[next]?.focus({ preventScroll: true });
  };

  return (
    <div ref={scroller} lang={lang} className={s.atlas} data-chip={index===3} data-zoom={active==="zoom"}>
      <div className={s.reader}>
        <header className={s.header}>
          <div className={s.identity}>
            <span className={s.code}>TETRAPOD  /  0{index+1}</span>
            <h2>{product.name}</h2>
          </div>
          <div className={s.tabs} role="tablist" aria-label={ko ? "상세 보기" : "Detail views"}
              onKeyDown={e => {
                const current = tabs.indexOf(active);
                const next = e.key==="ArrowRight" ? (current+1) % tabs.length
                  : e.key==="ArrowLeft" ? (current+tabs.length-1) % tabs.length
                  : e.key==="Home" ? 0 : e.key==="End" ? tabs.length-1 : -1;
                if (next===-1) return;
                e.preventDefault();
                e.stopPropagation();
                go(tabs[next], true);
              }}>
              {tabs.map(tab =>
                <button key={tab} ref={el => { tabRefs.current[tab] = el; }} type="button" role="tab"
                  id={uid+tab} aria-controls={uid+"pane-"+tab} aria-selected={active===tab}
                  tabIndex={active===tab ? 0 : -1} onClick={() => go(tab)}>{labels[tab][lang]}</button>)}
          </div>
        </header>
        {tabs.map(tab => (
          <section key={tab} id={uid+"pane-"+tab} className={s.panel}
            hidden={tab!==active} role="tabpanel" aria-labelledby={uid+tab}>
            {active===tab && (
              tab==="erp" ? <ERP lang={lang} />
                : tab==="industries" ? <Industries lang={lang} />
                : tab==="ax" ? <AX lang={lang} />
                : tab==="inference" ? <Inference lang={lang} embedded />
                : tab==="board" ? <Board lang={lang} />
                : tab==="zoom" ? <ChipTour lang={lang} x={x} setX={setX} inspect={()=>go("silicon",true)} />
                : tab==="parts" ? <Hardware index={index} lang={lang} go={go} />
                : tab==="silicon" ? <Silicon lang={lang} x={x} setX={setX} />
                : tab==="flow" ? <Flow index={index} lang={lang} go={go} />
                : <Diagram index={index} lang={lang} mode="layers" />
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

export default function Atlas({ lang, index, initial }: Props) {
  return <Reader key={index + (initial ?? "")} lang={lang} index={index} initial={initial} />;
}
