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

const serverAngles = [
  {
    image:"detail", en:"Open chassis", ko:"서버 내부",
    alt:{ en:"The open Mini Box with four gold GPU modules beside the CPU cooler", ko:"상판을 열어 금색 GPU 네 장과 CPU 냉각기가 보이는 미니박스" },
  },
  {
    image:"cooling", en:"CPU cooling", ko:"CPU 냉각기",
    alt:{ en:"Two fans on the CPU cooler, copper heat pipes and the adjacent memory banks", ko:"CPU 냉각기의 양쪽 팬과 구리 히트파이프, 주변 메모리 뱅크" },
  },
  {
    image:"card", en:"GPU module", ko:"GPU 모듈",
    alt:{ en:"One GPU lifted to show the ribbed gold heatsink and bracket", ko:"금색 방열판의 결을 볼 수 있도록 한 장만 들어 올린 GPU와 브래킷" },
  },
  {
    image:"memory", en:"DDR5 memory", ko:"DDR5 메모리",
    alt:{ en:"A raised DDR5 module with its memory chips and gold edge contacts exposed", ko:"메모리 칩과 금색 접점이 보이도록 들어 올린 DDR5 모듈" },
  },
  {
    image:"io", en:"Rear I/O", ko:"후면 입출력 단자",
    alt:{ en:"Rear motherboard connectors and GPU brackets", ko:"메인보드 후면 단자와 GPU 브래킷" },
  },
  {
    image:"installed", en:"In the rack", ko:"랙 장착 예시",
    alt:{ en:"An sLLM Mini Box mounted in a server rack", ko:"서버 랙에 장착한 sLLM Mini Box" },
  },
];

function ServerAngles({ lang }: { lang:Lang }) {
  const [angle,setAngle] = useState(0);
  const gallery = useId();
  const item = serverAngles[angle];
  const ko = lang==="ko";
  const url = "/photography/server-"+item.image+".webp";
  return (
    <figure className={s.serverAngles}>
      <div className={s.image} id={gallery}>
        <Image fill unoptimized src={url} alt={item.alt[lang]} sizes="(max-width:900px) 94vw, 44vw" />
      </div>
      <div className={s.angleStrip} role="group" aria-label={ko ? "미니박스 부품별 이미지":"Mini Box component views"}>
        {serverAngles.map((view,i)=>
          <button key={view.image} type="button" aria-controls={gallery} aria-pressed={angle===i}
            onClick={()=>setAngle(i)} aria-label={view[lang]} title={view[lang]}>
            <Image width={120} height={80} unoptimized alt="" src={"/photography/server-"+view.image+".webp"}/>
          </button>)}
      </div>
      <figcaption className={s.code}>
        <span aria-live="polite" aria-atomic="true">0{angle+1} / 0{serverAngles.length} &nbsp; {item[lang]}</span>
        <a href={url} target="_blank" rel="noopener noreferrer">{ko ? "크게 보기":"Full size"} ↗</a>
      </figcaption>
    </figure>
  );
}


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
        {server ? <ServerAngles lang={lang}/> : (
          <figure>
            <div className={s.image}>
              <Image fill unoptimized src="/photography/gpu-studio.webp" sizes="(max-width:800px) 94vw, 44vw"
                alt={ko ? "가로로 나란히 놓인 방열핀과 PCIe 접점이 보이는 GPU AC" : "GPU AC with parallel cooling fins and PCIe contacts"} />
            </div>
            <figcaption className={s.code}>{ko ? "GPU AC  /  방열판과 PCIe 접점" : "GPU AC  /  Heatsink and PCIe contacts"}</figcaption>
          </figure>
        )}
      </div>
    </>
  );
}

// The standalone viewer sizes its SVG to 82vh and puts its controls and
// caption outside it. Base that limit on the Atlas viewport so growing the
// frame to fit the whole page cannot grow the graphic again.
function fitLayerViewer(frame: HTMLIFrameElement) {
  const doc = frame.contentDocument;
  const page = doc?.querySelector(".sc-page");
  if (!doc || !page) return;
  const style = doc.createElement("style");
  style.textContent = `
    body { min-height: 0; }
    .sc-page:not(.sc-full) .sc-stage:not(.is-sized) > .sc-svg {
      max-height: var(--atlas-canvas-height);
    }
    .sc-page:not(.sc-full) .sc-stage:not(.is-zoomed) { touch-action: pan-y pinch-zoom; }
    @media (max-width: 760px) {
      .sc-page:not(.sc-full) .sc-stage.is-sized:has(> .sc-panel:not([hidden])) {
        overflow-y: auto;
        touch-action: pan-y;
      }
    }
  `;
  doc.head.append(style);

  const setLimit = () => {
    const height = Math.max(660, Math.min(1120, Math.round(window.innerHeight * .82)));
    doc.documentElement.style.setProperty("--atlas-canvas-height", height + "px");
  };
  setLimit();
  window.addEventListener("resize", setLimit);
  // Include wrapped toolbar rows, translated captions and the mobile
  // inspector, which opens beneath the drawing on narrow screens.
  const fit = () => {
    if (page.classList.contains("sc-full")) return;
    const border = frame.offsetHeight - frame.clientHeight;
    frame.style.height = Math.ceil(doc.body.getBoundingClientRect().height + border) + "px";
  };
  const observer = new ResizeObserver(fit);
  observer.observe(doc.body, { box: "border-box" });
  fit();
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", setLimit);
    style.remove();
    doc.documentElement.style.removeProperty("--atlas-canvas-height");
    frame.style.removeProperty("height");
  };
}

function Diagram({ lang, index, mode }: Props & { mode: "flow" | "layers" }) {
  const item = products[index];
  const src = '/diagrams/' + item.id + '-' + mode + '-' + lang + '.html';
  const name = item.name + " · " + sections[mode][lang];
  const ko = lang === "ko";
  const viewer = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const frame = viewer.current;
    if (!frame || mode !== "layers") return;
    let detach: ReturnType<typeof fitLayerViewer>;
    const load = () => {
      detach?.();
      detach = fitLayerViewer(frame);
    };
    frame.addEventListener("load", load);
    if (frame.contentDocument?.readyState === "complete") load();
    return () => {
      frame.removeEventListener("load", load);
      detach?.();
    };
  }, [mode, src]);
  return (
    <figure className={s.diagram} data-mode={mode}>
      <iframe ref={viewer} key={src} src={src} title={name} allow="fullscreen" />
      <figcaption>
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
