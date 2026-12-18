"use client";

import { useId, useState } from "react";
import s from "./Instrument.module.css";
import d from "./Board.module.css";

const copy = {
  en: {
    label: "GPU AC  /  Hardware research", title: "What belongs on the board?",
    intro: "GPU AC explores fanless inference with selected weights fixed in silicon. The evaluation setup lets engineers vary the control logic while the arithmetic stays fixed.",
    pick: "Inspect a function", parts: ["ASIC","Alpha PCB","FPGA","Firmware"],
    roles: [
      ["A fixed operation, a changing input", "The ASIC design represents selected learned coefficients with logic gates and their connections. Each new input can produce a different result.", "Selected coefficients", "Activations and the key–value cache still use memory."],
      ["A carrier for evaluation", "The Alpha printed circuit board brings power, host communication and control signals together. Engineers can observe status during an experiment.", "Power and host interface", "Telemetry helps distinguish a startup problem from a missing response."],
      ["Try the exchange before fixing it", "A field-programmable gate array can imitate the digital exchange between the host and the proposed chip. Engineers can change the logic and repeat an experiment.", "Configurable logic", "A delayed response can test whether the controller waits."],
      ["Decide when a job may start", "Firmware starts the system, checks readiness and handles commands. If the device reports a fault, it holds new work until recovery and a fresh check.", "Control software", "The program changes device state. It does not change the fixed coefficients."],
    ],
    role: "Role", boundary: "In practice",
    scope: "Functional illustration of a research setup. The placements are illustrative. The evaluation board and FPGA need not appear in a final card.",
    drawing: "Functional view", offset: "Separate layers", aligned: "Align layers",
    demo: "Control exercise", demoTitle: "Can the next job start?",
    demoText: "Step through a command or introduce a fault. Each column records one action, with no time scale.",
    states: ["Starting","Ready","Running","Fault","Recovering"],
    events: ["Check readiness","Submit a job","Finish job","Begin recovery","Recheck readiness"],
    descriptions: [
      "Power is present. Firmware must check the device before accepting a command.",
      "The device reports ready. Firmware can accept one example job.",
      "The operation is in progress. Wait for completion before issuing the next command.",
      "A fault blocks new commands. Clear the condition and run a fresh readiness check.",
      "The fault has cleared. A new readiness check is still required.",
    ],
    tracks: ["Ready","Running","Fault"], fault: "Simulate fault", reset: "Restart", trace: "Recent control states",
  },
  ko: {
    label: "GPU AC  /  하드웨어 연구", title: "보드에서 각 부품은 무엇을 할까요?",
    intro: "GPU AC는 선택한 가중치를 실리콘에 고정해 팬 없이 추론하는 방식을 연구합니다. 평가 환경에서는 연산 구조를 그대로 두고 제어 논리를 바꿔 볼 수 있습니다.",
    pick: "기능 선택", parts: ["ASIC","알파 PCB","FPGA","펌웨어"],
    roles: [
      ["연산은 고정해도 입력은 달라집니다", "ASIC 설계에서는 학습한 계수 중 일부를 논리 게이트와 연결 구조로 표현합니다. 입력이 바뀌면 계산 결과도 달라질 수 있습니다.", "선택한 계수의 연산", "활성값과 키·값 캐시를 저장하려면 여전히 메모리가 필요합니다."],
      ["초기 평가를 위한 기판", "알파 인쇄회로기판은 전원, 호스트 통신, 제어 신호를 연결합니다. 실험 중에 장치의 상태도 관찰할 수 있습니다.", "전원 및 호스트 연결", "상태 정보를 보면 기동 문제와 응답 지연을 구분하는 데 도움이 됩니다."],
      ["회로를 확정하기 전에 주고받는 신호를 시험합니다", "FPGA는 구성을 바꿀 수 있는 논리 회로입니다. 호스트와 설계 중인 칩이 신호를 주고받는 과정을 모사하고, 논리를 바꿔 실험을 반복합니다.", "변경 가능한 제어 논리", "응답을 늦춰 제어기가 기다리는지 확인할 수 있습니다."],
      ["작업을 시작할 시점을 정합니다", "펌웨어는 장치를 기동하고 준비 상태를 확인한 뒤 명령을 처리합니다. 오류가 발생하면 복구 후 준비 상태를 다시 확인할 때까지 새 작업을 보류합니다.", "장치 제어 프로그램", "장치 상태를 바꿔도 회로에 고정된 계수는 그대로입니다."],
    ],
    role: "역할", boundary: "확인할 점",
    scope: "연구용 평가 환경의 기능을 설명하기 위한 배치 예시입니다. 평가 기판과 FPGA가 최종 카드에 그대로 들어간다는 뜻은 아닙니다.",
    drawing: "기능별 구성", offset: "층 분리", aligned: "층 정렬",
    demo: "제어 실험", demoTitle: "다음 작업을 시작해도 될까요?",
    demoText: "명령을 한 단계씩 진행하거나 오류를 발생시켜 보세요. 한 칸은 동작 한 번을 나타내며 실제 소요 시간과는 무관합니다.",
    states: ["기동 중","준비 완료","실행 중","오류","복구 중"],
    events: ["준비 상태 확인","작업 요청","작업 완료","복구 시작","준비 상태 재확인"],
    descriptions: [
      "전원이 연결됐습니다. 명령을 받기 전에 펌웨어가 장치 상태를 확인해야 합니다.",
      "장치가 준비 신호를 보냈습니다. 예시 작업 한 건을 요청할 수 있습니다.",
      "연산 중입니다. 작업이 끝날 때까지 다음 명령을 기다립니다.",
      "오류가 발생해 새 명령을 보류합니다. 오류를 해소한 뒤 준비 상태를 다시 확인해야 합니다.",
      "오류가 해소됐습니다. 준비 상태를 다시 확인해야 작업을 시작할 수 있습니다.",
    ],
    tracks: ["준비","실행","오류"], fault: "오류 발생", reset: "처음부터", trace: "최근 제어 상태",
  },
};

type Copy = typeof copy.en;
const each = (n:number) => Array.from({length:n},(_,i)=>i);
const phases = [1,2,1,4,1];

function Package({id,programmable}:{id:string; programmable:boolean}) {
  return (
    <g>
      <path d="M0 0H122V119H0Z" fill="#191726" stroke="currentColor"/>
      <path d="M0 119H122V126H0Z" fill="#353046" stroke="currentColor"/>
      <rect x="7" y="7" width="108" height="104" fill="#2a2539" stroke="currentColor"/>
      <rect x="20" y="20" width="82" height="78" fill="#110f1c" stroke="currentColor"/>
      <rect x="25" y="25" width="72" height="68" fill={"url(#"+id+(programmable?"fabric":"fixed")+")"}/>
      {each(4).map(i=><path key={i} transform={"rotate("+90*i+" 61 59)"}
        d="M14 14H102" stroke="currentColor" strokeWidth="6" strokeDasharray="2 3"/>)}
      <circle cx="4" cy="4" r="1.6" fill="currentColor"/>
    </g>
  );
}

function Assembly({t,active,state}: {t:Copy;active:number;state:number}) {
  const [spread,setSpread] = useState(true);
  const id = useId();
  const lift = spread ? -79 : -7;
  const color = (i:number) => active===i ? "var(--signal)" : "#8b849e";
  return (
    <figure className={d.figure}>
      <div className={d.ribbon}>
        <span>{t.drawing}</span>
        <button type="button" onClick={()=>setSpread(!spread)}>
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>
          </svg>
          {spread?t.aligned:t.offset}
        </button>
      </div>
      <svg className={d.view} viewBox="0 0 678 405" role="img" aria-label={t.drawing+" · "+t.parts[active]}>
        <defs>
          <pattern id={id+"fixed"} width="12" height="16" patternUnits="userSpaceOnUse">
            <path d="M0 1H9V9H1V15H10M3 4H6V7H0" stroke="currentColor" strokeWidth="1.4" fill="none"/>
          </pattern>
          <pattern id={id+"fabric"} width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M0 4H12M4 0V12" stroke="currentColor"/>
            <rect x="1" y="1" width="6" height="6" fill="#1b1929" stroke="currentColor"/>
          </pattern>
          <pattern id={id+"pad"} width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="4.5" cy="4.5" r="2.2" fill="#dcbf91"/>
          </pattern>
        </defs>
        <g transform="matrix(1 .27 -.58 .52 174 133)" color={color(1)}>
          <path d="M0 224H392V235H0Z" fill="#322e41" stroke="currentColor"/>
          <path d="M392 0V235L397 226V-9Z" fill="#4e455e" stroke="currentColor"/>
          <path d="M0 11L11 0H387L397 10V222L389 230H8L0 222Z" stroke="currentColor" fill="#211d2e" strokeWidth="1.8"/>
          <rect x="7" y="8" width="381" height="212" rx="4" stroke="currentColor" fill="none" opacity=".52"/>
          {each(4).map(i=><g key={i} transform={"translate("+(i%2?379:17)+" "+(i<2?18:209)+")"}>
            <circle r="7.4" fill="#100e19" stroke="#d8c492" strokeWidth="2.7"/>
            <circle r="3" fill="currentColor"/>
          </g>)}
          {each(14).map(i=><path key={i} fill="none" stroke="currentColor" opacity=".6" strokeWidth="1.28"
            d={"M"+(55+i*6)+" 215v-26l30-30V90M155 "+(77+i*5)+"h39l21 21h55M269 "+(80+i*5)+"h75l23 23"}/>)}
          {each(2).map(i=><g key={i} transform={"translate("+(47+i*184)+" 51)"}>
            <rect width="126" height="122" fill={"url(#"+id+"pad)"} stroke="currentColor"/>
            {each(12).map(k=><rect key={k} x={5+10*k} y="132" width="6" height="10" fill="#93899c" stroke="#c8bbc6" />)}
          </g>)}
          {each(12).map(i=><g key={i} transform={"translate("+(40+i*26)+" 14)"}>
            <rect width="19" height="24" fill="#11111b" stroke="currentColor"/>
            <path d="M3 5H16M3 18H16" stroke="#bbaf9d" strokeWidth="3"/>
          </g>)}
          {each(2).map(i=><g key={i} transform={"translate("+(22+i*353)+" 57)"}>
            {each(6).map(k=><circle key={k} cy={k*22} r="7.5" fill="#474359" stroke="#d1c9d9" strokeWidth="2"/>)}
          </g>)}
          <path d="M46 222H185V238H46ZM192 222H225V238H192Z" fill={"url(#"+id+"pad)"} stroke="#d1ad72"/>
        </g>
        {[0,2].map((part,i)=>{
          const x = 193+184*i, y = 173+49.68*i;
          return <g key={part} color={color(part)}>
            {spread && [[0,0],[122,33],[-69,62],[53,95]].map(([u,v],n)=>
              <path key={n} d={"M"+(x+u)+" "+(y+v)+"v"+lift} stroke="currentColor" strokeDasharray="4 5" opacity=".76"/>)}
            <g className={d.layer} style={{transform:"translateY("+lift+"px)"}}>
              <g transform={"matrix(1 .27 -.58 .52 "+x+" "+y+")"}>
                <Package id={id} programmable={i===1}/>
              </g>
            </g>
          </g>;
        })}
        <g color={color(3)}>
          <path d="M407 324H458L486 296H526" stroke="currentColor" fill="none" strokeDasharray="4 4"/>
          <rect x="473" y="280" width="189" height="76" fill="#12101e" stroke="currentColor"/>
          {each(8).map(i=><path key={i} d={"M"+(485+i*23)+" 286V350"} stroke="currentColor" opacity=".23"/>)}
          <path d="M483 307h18v-13h24v13h48v-13h23v13h56" fill="none" stroke="currentColor" strokeWidth="2"/>
          <path d={state===3?"M483 341h36v-18h133":state===2?"M483 341h36v-18h73v18h60":"M483 341h169"}
            fill="none" stroke={state===3?"#ffd19d":"currentColor"} strokeWidth="2.5"/>
        </g>
        {[
          [14,37,"M25 47V87H104L143 "+(224+lift)],
          [14,384,"M28 355V327H91L119 299"],
          [663,37,"M649 47V101H511L429 "+(250+lift)],
          [663,384,"M648 361V356"],
        ].map(([x,y,path],i)=><g key={i} color={color(i)}>
          <path d={String(path)} stroke="currentColor" strokeWidth="1.45" fill="none"/>
          <text x={x} y={y} textAnchor={i>1?"end":"start"} fill="currentColor">0{i+1} {t.parts[i]}</text>
        </g>)}
      </svg>
    </figure>
  );
}

function ControlTrace({t,state,history,advance,reset}: {
  t:Copy; state:number; history:number[]; advance:(n:number)=>void; reset:()=>void;
}) {
  return (
    <section className={d.demo}>
      <div className={s.split}>
        <div className={s.notes}>
          <p className={s.kicker}>{t.demo}</p>
          <h4>{t.demoTitle}</h4>
          <p>{t.demoText}</p>
          <div className={d.scope} role="img" aria-label={t.trace+" · "+history.map(v=>t.states[v]).join(", ")}>
            {t.tracks.map((name,i)=>{
              const on = (v:number)=>v===i+1;
              const path = history.map((v,j)=>(j===0?"M0 ":"V")+(on(v)?9:33)+"H"+((j+1)*50)).join("");
              return <div key={name}>
                <span>{name}</span>
                <svg viewBox="0 0 400 42" preserveAspectRatio="none" aria-hidden="true">
                  <rect x={(history.length-1)*50} width="50" height="42" fill="#c0a0ff14"/>
                  {each(9).map(n=><path key={n} d={"M"+n*50+" 0V42"} stroke="var(--line)" strokeDasharray="2 3"/>)}
                  <path d={path} fill="none" stroke={i===2?"#eaba93":"var(--signal)"} strokeWidth="2" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>;
            })}
          </div>
        </div>
        <div className={s.notes}>
          <div role="status" aria-atomic="true">
            <p className={s.kicker}>{t.parts[3]}</p>
            <h4>{t.states[state]}</h4>
            <p>{t.descriptions[state]}</p>
          </div>
          <div className={d.actions}>
            <button type="button" onClick={()=>advance(phases[state])}>{t.events[state]} <span aria-hidden="true">→</span></button>
            <button type="button" disabled={state===3} onClick={()=>advance(3)}>{t.fault}</button>
            <button type="button" onClick={reset}>{t.reset}</button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Board({lang}:{lang:"en"|"ko"}) {
  const t = copy[lang];
  const [active,setActive] = useState(0);
  const [history,setHistory] = useState([0]);
  const state = history[history.length-1];
  const [title,body,role,boundary] = t.roles[active];
  return (
    <article className={s.sheet} lang={lang}>
      <header className={s.lead}>
        <p className={s.kicker}>{t.label}</p>
        <h3>{t.title}</h3>
        <p>{t.intro}</p>
      </header>
      <div className={s.controls} role="group" aria-label={t.pick}>
        {t.parts.map((name,i)=><button key={i} type="button" aria-pressed={i===active} onClick={()=>setActive(i)}>{name}</button>)}
      </div>
      <div className={s.split}>
        <div className={s.drawing}><Assembly t={t} active={active} state={state}/></div>
        <div className={s.notes} aria-live="polite">
          <p className={s.kicker}>0{active+1} &nbsp; / &nbsp; {t.parts[active]}</p>
          <h4>{title}</h4>
          <p>{body}</p>
          <dl className={s.facts}>
            <div><dt>{t.role}</dt><dd>{role}</dd></div>
            <div><dt>{t.boundary}</dt><dd>{boundary}</dd></div>
          </dl>
        </div>
      </div>
      <p className={s.note}>{t.scope}</p>
      <ControlTrace t={t} history={history} state={state} advance={n=>setHistory(values=>[...values.slice(-7),n])} reset={()=>setHistory([0])}/>
    </article>
  );
}
