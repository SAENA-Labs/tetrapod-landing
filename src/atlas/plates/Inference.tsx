"use client";

import { useId, useState } from "react";
import s from "./Instrument.module.css";
import d from "./Inference.module.css";

type Props = { lang: "en" | "ko"; embedded?: boolean };
const source = "https://huggingface.co/moonshotai/Kimi-K3.1-Pro";
const card = "https://www.nvidia.com/en-us/data-center/rtx-pro-6000-blackwell-server-edition/";

const text = {
  en: {
    label: "Local inference",
    lead: "Which requests need a GPU?",
    body: "A buyer can check a quantity in one record. Explaining a discrepancy may take several documents. TETRAPOD’s scheduler design separates these jobs on a suitable existing server or an sLLM Mini Box.",
    profiles: ["Read a receipt", "Summarize a note", "Compare documents"],
    cases: [
      ["Record lookup", "How many parts arrived?", "Read the authorized receipt line. It shows 22 parts. No language model needs to generate that number.", "Order and line", "Recorded quantity"],
      ["Short interpretation", "What did receiving flag?", "Give the model one permitted note and a short reply limit. It can summarize the issue without loading the full order history.", "One receiving note", "A brief summary"],
      ["In-depth review", "Where are the other two parts?", "Compare an order for 24 parts with a receipt for 22 and the delivery note. This job joins a separate queue. The buyer reviews any unresolved difference.", "Three related records", "An explanation with evidence"],
    ],
    group: "Choose a request", input: "Input", output: "Expected result",
    busy: "Simulate a busy GPU", hold: "Waiting for resources",
    holdText: "Keep active jobs in memory. Defer this request and check its deadline again before it starts. Access rights stay the same.",
    location: "Where are the needed weights?", sources: ["GPU", "Host RAM", "Local NVMe"],
    transfer: [
      "Warm start. The GPU can reuse the weights already in its memory. The key–value cache holds context for the active request.",
      "The host has the weights in RAM. Copy them to the GPU before use and allow time for the transfer.",
      "Cold start. Read a model shard from NVMe, stage its weights in host RAM, then copy them to the GPU. Both transfers add delay.",
    ],
    aim: "The highlighted card shows one possible placement. Keeping dedicated workers and their weights resident is a design goal.",
    path: "Example memory path", weights: "Active weights", cache: "KV cache", parked: "Request queued", bypass: "Direct read",
    budget: "Before admitting a model request, the scheduler checks input and output limits, context length, concurrent jobs, GPU memory, RAM, storage traffic and the deadline.",
    model: "Model example", headline: "16 experts for one token",
    routing: "In Kimi K3.1 Pro, a mixture-of-experts router selects 16 of 896 specialized networks for each token in a routed layer. Two shared experts also contribute. The runtime has a separate job of finding their weights.",
    illustration: "Illustrative selection. The pattern changes with each step.", next: "Next token", token: "Token", common: "Shared",
    spec: "Proposed server", cards: "4 × 96 GB of GPU memory. Each card has its own memory, for a nominal 384 GB across four cards.",
    host: "Candidate host RAM", files: "Published files", total: "The repository size does not specify runtime memory. Local compatibility and performance remain unverified.",
    planning: "Planning example", demand: "A minute at peak demand", staff: "Employees", active: "Active during this minute",
    presets: ["Routine work", "More document reviews"], labels: ["Lookups", "Summaries", "Reviews"],
    assumptions: "Assume one request per active employee in this minute. Set the headcount and active share, then change the mix of work.",
    basis: "Example organization of 200–250 employees. These estimates describe incoming demand. Server throughput and simultaneous sessions require separate measurements.",
    unit: "requests / min", mix: "Work mix", modelJobs: "need generation", formula: "active",
  },
  ko: {
    label: "사내 서버 추론",
    lead: "어떤 요청에 GPU가 필요할까요?",
    body: "입고 수량은 원장 한 줄에서 확인할 수 있지만, 발주 수량과 다른 이유를 찾으려면 여러 문서를 대조해야 합니다. TETRAPOD은 업무에 따라 요청을 나눠 처리하는 방식을 설계했습니다. 적용 대상은 요건을 충족하는 기존 사내 서버와 sLLM Mini Box입니다.",
    profiles: ["입고 수량 조회", "메모 요약", "문서 대조"],
    cases: [
      ["원장 조회", "부품이 몇 개 들어왔나요?", "열람 권한이 있는 입고 내역에서 해당 발주 건을 조회합니다. 기록된 수량은 22개입니다. 이 값은 언어 모델을 거치지 않고 바로 읽습니다.", "발주 번호와 품목 행", "기록된 입고 수량"],
      ["짧은 해석", "입고팀은 무엇을 지적했나요?", "열람할 수 있는 메모 한 건만 모델에 전달하고 답변 길이를 제한합니다. 전체 발주 이력을 불러올 필요 없이 쟁점을 요약합니다.", "입고 메모 한 건", "핵심 내용 요약"],
      ["심층 검토", "나머지 두 개는 어디에 있나요?", "발주서의 24개, 입고 기록의 22개를 납품서와 함께 대조합니다. 여러 문서를 읽는 작업은 별도 대기열로 보냅니다. 차이가 남으면 구매 담당자가 확인합니다.", "서로 연결된 기록 세 건", "근거를 포함한 설명"],
    ],
    group: "요청 선택", input: "입력", output: "예상 결과",
    busy: "GPU가 사용 중인 상황 가정", hold: "자원 확보 대기",
    holdText: "실행 중인 작업은 메모리에 유지합니다. 새 요청은 보류하고 실행 전에 처리 기한을 다시 확인합니다. 접근 권한은 그대로입니다.",
    location: "필요한 가중치가 어디에 있나요?", sources: ["GPU", "호스트 RAM", "로컬 NVMe"],
    transfer: [
      "GPU 메모리에 이미 올라온 가중치를 재사용합니다. 키·값 캐시에는 처리 중인 요청의 문맥을 유지합니다.",
      "호스트 RAM에 있는 가중치를 GPU로 복사합니다. 복사하는 시간만큼 실행이 늦어집니다.",
      "NVMe에서 분할된 모델 파일을 읽고 호스트 RAM을 거쳐 GPU로 옮깁니다. 읽기와 복사에 각각 시간이 걸립니다.",
    ],
    aim: "강조한 카드는 배치 예시입니다. 작업별로 전용 실행 환경을 두고 가중치를 메모리에 유지하는 것이 설계 목표입니다.",
    path: "메모리 경로 예시", weights: "사용할 가중치", cache: "키·값 캐시", parked: "요청 대기", bypass: "직접 조회",
    budget: "모델에 요청을 보내기 전에 입출력 한도, 문맥 길이, 동시 작업 수, GPU 메모리, RAM, 저장 장치 입출력과 처리 기한을 확인합니다.",
    model: "모델 예시", headline: "토큰 하나에 전문가 16개",
    routing: "Kimi K3.1 Pro의 전문가 혼합 모델은 해당 계층에서 토큰마다 전문 신경망 896개 중 16개를 선택합니다. 공통 전문가 2개도 계산에 참여합니다. 선택된 가중치의 위치를 찾는 일은 실행 환경이 맡습니다.",
    illustration: "선택 예시입니다. 토큰을 바꾸면 표시되는 위치가 달라집니다.", next: "다음 토큰", token: "토큰", common: "공통",
    spec: "서버 구성안", cards: "카드마다 96GB씩, 네 장의 공칭 용량은 총 384GB입니다. 각 카드가 메모리를 따로 관리합니다.",
    host: "호스트 RAM 후보", files: "공개 파일 합계", total: "저장소 파일 용량만으로 실행에 필요한 메모리를 알 수 없습니다. 이 구성에서의 호환성과 성능은 검증 전입니다.",
    planning: "수요 산정 예시", demand: "요청이 몰리는 1분", staff: "직원 수", active: "해당 시간 이용 비율",
    presets: ["일상 업무", "문서 대조 증가"], labels: ["원장 조회", "메모 요약", "문서 대조"],
    assumptions: "이용자 한 명당 1분에 한 번 요청한다고 가정합니다. 직원 수와 이용 비율을 정한 뒤 업무 구성을 바꿔 보세요.",
    basis: "직원 200~250명 규모의 조직을 가정해 유입 요청 수를 추산한 값입니다. 서버 처리량과 동시 접속 가능 인원은 별도 측정이 필요합니다.",
    unit: "건 / 분", mix: "업무 구성", modelJobs: "건은 모델 생성 필요", formula: "이용",
  },
};

type Copy = typeof text.en;
const each = (count: number) => Array.from({length:count}, (_, index) => index);
type PathProps = { copy: Copy; profile: number; busy: boolean; tier: number };

function MemoryMap({ copy: t, profile, busy, tier }: PathProps) {
  const id = useId();
  const running = profile > 0 && !busy;
  const ram = running && tier > 0, disk = running && tier === 2;
  const state = !profile ? t.bypass : busy ? t.parked : t.sources[tier];
  const selected = profile === 1 ? 1 : 2;
  const cx = 84 + selected*156;
  return (
    <figure className={d.map}>
      <div className={d.toolbar}><span>{t.path}</span><strong>{state}</strong></div>
      <svg viewBox="0 0 636 374" role="img" aria-label={t.path + " · " + state}>
        <defs>
          <pattern id={id+"vent"} width="4" height="8" patternUnits="userSpaceOnUse">
            <path d="M1 0V8" stroke="#aba3c4" strokeWidth="1.35" />
          </pattern>
          <pattern id={id+"kv"} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(34)">
            <rect width="2" height="6" fill="currentColor"/>
          </pattern>
          <g id={id+"unit"} stroke="currentColor" fill="#15141e">
            <path d="M7 0H132L144 12V152L136 160H98V166H46V160H7L0 153V7Z"/>
            <path d="M8 8H125L135 18V41H8Z" fill={"url(#"+id+"vent)"} opacity=".6" />
            <path d="M5 47H139M5 133H139M9 138H48L55 144H87L94 138H135" fill="none" opacity=".62" />
            <rect x="46" y="65" width="52" height="52" rx="2" fill="#272333" />
            <rect x="53" y="72" width="38" height="38" rx="1"/>
            {each(8).map(i => <path key={i} d={"M"+(56+i*4.5)+" 76v30"} strokeWidth="2" opacity=".45"/>)}
            {each(5).map(i => <path key={i} d={"M"+(58+i*7)+" 65v-9l-5-5m5 66v8l5 5"} fill="none" opacity=".5"/>)}
            {each(4).map(i => <circle key={i} cx={i%2 ? 137:7} cy={i<2 ? 6:153} r="2" />)}
            <path d="M47 162H97" stroke="#dcc3a5" strokeWidth="5" strokeDasharray="2 2"/>
          </g>
        </defs>
        <path d="M8 204H628M8 257H628" stroke="var(--line)" strokeDasharray="3 5"/>
        {each(4).map(i => {
          const live = running && i===selected;
          return (
            <g key={i} transform={"translate("+(12+i*156)+" 32)"} color={live ? "var(--signal)" : "#736e87"}>
              <text x="72" y="-10" textAnchor="middle" fill={live ? "currentColor":"var(--muted)"}>GPU {i+1}</text>
              <use href={"#"+id+"unit"} />
              {each(4).map(j => <g key={j} transform={"translate(12 "+(54+j*19)+")"}>
                <rect width="25" height="14" rx="1" fill={live ? "currentColor":"#4b465a"} />
                <rect x="95" width="25" height="14" rx="1" fill={"url(#"+id+"kv)"} stroke="currentColor" />
              </g>)}
              {live && <path d="M56 91H89M72 75V107" stroke="currentColor" strokeWidth="1.5"/>}
            </g>
          );
        })}
        <g fill="none" stroke="#575268">
          {each(4).map(i => <path key={i} d={"M"+(84+i*156)+" 198V216l-13 13H53V272"}/>)}
          {each(5).map(i => <path key={i} d={"M"+(82+4*i)+" 271v-"+(10+4*i)+"H"+(304-4*i)+"V275"}/>)}
          <path d="M403 308H453"/>
        </g>
        <g transform="translate(12 272)" color={profile ? "#898198" : "var(--signal)"}>
          <rect width="112" height="69" rx="4" fill="#211e2b" stroke="currentColor"/>
          {each(7).map(i => <path key={i} d={"M12 "+(10+8*i)+"H100"} stroke="currentColor" strokeDasharray={i===2 ? "8 5 19 4 53":"17 4 9 5 56"} strokeWidth={i===2 ? 4:2}/>)}
          <text x="56" y="93" textAnchor="middle" fill="currentColor">CPU</text>
        </g>
        <g transform="translate(156 272)" color={ram ? "var(--signal)" : "#777189"}>
          {each(2).map(i => <g key={i} transform={"translate(0 "+i*37+")"}>
            <path d="M1 2H248V9H245V21H248V30H132L130 27L128 30H1Z" stroke="currentColor" fill="#1c1b26"/>
            <path d="M7 27H241" stroke="#ddbf94" strokeDasharray="2 2" strokeWidth="2" />
            {each(12).map(j => <rect key={j} x={9+19.2*j} y="6" width="16" height="17" fill={ram && i===1 && j>7 ? "currentColor":"#393446"} stroke="currentColor"/>)}
          </g>)}
          <text x="124" y="93" textAnchor="middle" fill="currentColor">RAM</text>
        </g>
        <g transform="translate(452 272)" color={disk ? "var(--signal)" : "#777189"}>
          <path d="M0 0H165V28Q154 34 165 40V68H0V44H5V37H0Z" stroke="currentColor" fill="#252230"/>
          <path d="M5 3V33M5 48V64" stroke="#ddbf94" strokeDasharray="2 2" strokeWidth="7"/>
          <rect x="20" y="13" width="42" height="42" fill="#191623" stroke="currentColor"/>
          {each(4).map(i => <rect key={i} x={75+(i%2)*39} y={9+Math.floor(i/2)*26} width="34" height="23" fill={disk && i===2 ? "currentColor":"#363244"} stroke="currentColor"/>)}
          <text x="82" y="93" textAnchor="middle" fill="currentColor">NVMe</text>
        </g>
        {ram && <path key={tier} className={d.motion} d={(disk ? "M452 307H404 ":"")+"M304 272V249L321 232H"+(cx-12)+"L"+cx+" 220V198"} />}
        {!profile && <path className={d.motion} d="M6 230H39L53 244V272"/>}
        {profile>0 && busy && <path d="M302 217V241M316 217V241" stroke="var(--signal)" strokeWidth="5"/>}
      </svg>
      <figcaption className={d.legend}><span>{t.weights}</span><span>{t.cache}</span></figcaption>
    </figure>
  );
}

// Exactly 16 distinct positions in a 64 × 14 field. These are illustrative
// selections for successive tokens, independent of the hardware example.
function ExpertField({copy:t}: {copy:Copy}) {
  const [step,setStep] = useState(0);
  const uid = useId();
  const chosen = each(16).map(i => i*56+((i*i*13+i*29+step*(7+i*2)+5)%56));
  return (
    <div className={d.experts}>
      <div className={d.toolbar}>
        <span aria-live="polite">{t.token} {String(step+1).padStart(2,"0")}</span>
        <button className={d.step} type="button" onClick={()=>setStep((step+1)%56)}>{t.next} <span aria-hidden="true">→</span></button>
      </div>
      <svg viewBox="0 0 680 156" width="100%" role="img" aria-label={t.headline+" · "+t.common+" 2"}>
        <defs>
          <pattern id={uid} width="10" height="10" patternUnits="userSpaceOnUse">
            <rect x="2" y="2" width="6" height="6" rx=".8" fill="#514c62" />
          </pattern>
        </defs>
        <g transform="translate(1 8)">
          <rect width="640" height="140" fill={"url(#"+uid+")"}/>
          {chosen.map(i => <rect className={d.pick} key={i} x={i%64*10+.4} y={Math.floor(i/64)*10+.4} width="9.2" height="9.2" rx="1.2" />)}
          <path d="M652 0V140" stroke="var(--line)" />
          <g fill="#f3edff"><circle cx="667" cy="60" r="6"/><circle cx="667" cy="80" r="6"/></g>
        </g>
      </svg>
      <div className={d.toolbar}><strong>16 / 896</strong><span>+ 2 {t.common}</span></div>
      <p>{t.illustration}</p>
    </div>
  );
}

function Demand({copy:t}: {copy:Copy}) {
  const [staff,setStaff] = useState(200);
  const [active,setActive] = useState(20);
  const [mode,setMode] = useState(0);
  const mix = mode ? [55,25,20] : [70,25,5];
  const requests = staff*active/100;
  const format = (n:number) => Number(n.toFixed(2));
  return (
    <section className={d.section}>
      <div className={s.split}>
        <div className={s.notes}>
          <p className={s.kicker}>{t.planning}</p>
          <h4>{t.demand}</h4>
          <p>{t.assumptions}</p>
          <div className={d.range}>
            <label>{t.staff}<strong>{staff}</strong>
              <input type="range" min={200} max={250} step={10} value={staff}
                aria-label={t.staff} onChange={e=>setStaff(e.currentTarget.valueAsNumber)} />
            </label>
            <label>{t.active}<strong>{active}%</strong>
              <input type="range" min={0} max={100} step={10} value={active} aria-label={t.active}
                aria-valuetext={active+"%"} onChange={e=>setActive(e.currentTarget.valueAsNumber)} />
            </label>
          </div>
          <div className={d.choice} role="group" aria-label={t.mix}>
            {t.presets.map((label,i)=><button key={i} type="button" aria-pressed={mode===i} onClick={()=>setMode(i)}>{label}</button>)}
          </div>
        </div>
        <div className={d.results} aria-live="polite" aria-atomic="true">
          <p className={s.kicker}>{staff} × {active}% {t.formula}</p>
          <div className={d.total}>{requests} <span>{t.unit}</span></div>
          <div className={d.bar} aria-hidden="true">
            {mix.map((percent,i)=><i key={i} style={{width:percent+"%"}}/>)}
          </div>
          {t.labels.map((item,i)=><div key={i} className={d.row}>
            <span>{item}</span><span>{mix[i]}%</span><strong>{format(requests*mix[i]/100)}</strong>
          </div>)}
          <p className={d.subtotal}>{format(requests*(100-mix[0])/100)} {t.modelJobs}</p>
        </div>
      </div>
      <p className={s.note}>{t.basis}</p>
    </section>
  );
}

export default function Inference({ lang,embedded=false }:Props) {
  const t = text[lang];
  const [profile,setProfile] = useState(2);
  const [tier,setTier] = useState(2);
  const [busy,setBusy] = useState(false);
  const [label,title,description,input,output] = t.cases[profile];
  const blocked = busy && profile!==0;
  return (
    <article lang={lang} className={s.sheet} data-embedded={embedded}>
      <header className={s.lead}>
        <p className={s.kicker}>TETRAPOD &nbsp; / &nbsp; {t.label}</p>
        <h3>{t.lead}</h3>
        <p>{t.body}</p>
      </header>
      <div className={s.controls} role="group" aria-label={t.group}>
        {t.profiles.map((name,i)=><button key={i} type="button" aria-pressed={profile===i} onClick={()=>setProfile(i)}>{name}</button>)}
      </div>
      <div className={s.split}>
        <div className={s.drawing}>
          <MemoryMap profile={profile} tier={tier} busy={busy} copy={t}/>
          {profile>0 && <div className={d.placement}>
            <p>{t.location}</p>
            <div className={d.choice} role="group" aria-label={t.location}>
              {t.sources.map((name,i)=><button key={i} type="button" disabled={busy} aria-pressed={tier===i} onClick={()=>setTier(i)}>{name}</button>)}
            </div>
            <p className={d.readout} aria-live="polite">{blocked ? t.holdText : t.transfer[tier]}</p>
          </div>}
        </div>
        <div className={s.notes}>
          <div aria-live="polite">
            <p className={s.kicker}>{blocked ? t.hold : label}</p>
            <h4>{title}</h4>
            <p>{description}</p>
            <dl className={s.facts}>
              <div><dt>{t.input}</dt><dd>{input}</dd></div>
              <div><dt>{t.output}</dt><dd>{blocked ? t.parked : output}</dd></div>
            </dl>
          </div>
          <label className={d.toggle}>
            <input type="checkbox" checked={busy} onChange={e=>setBusy(e.currentTarget.checked)} />{t.busy}
          </label>
          <p className={s.note}>{t.budget} {profile>0 && !busy && t.aim}</p>
        </div>
      </div>
      <section className={d.section}>
        <div className={s.split}>
          <div className={s.notes}>
            <p className={s.kicker}>{t.model} &nbsp; / &nbsp; <a href={source} target="_blank" rel="noopener noreferrer">Kimi K3.1 Pro ↗</a></p>
            <h4>{t.headline}</h4>
            <p>{t.routing}</p>
            <ExpertField copy={t}/>
          </div>
          <div className={s.notes}>
            <p className={s.kicker}>{t.spec}</p>
            <h4><a className={d.hardware} href={card} target="_blank" rel="noopener noreferrer">4 × NVIDIA RTX PRO 6000 Blackwell Server Edition ↗</a></h4>
            <p>{t.cards}</p>
            <dl className={s.facts}>
              <div><dt>{t.host}</dt><dd>512 GB</dd></div>
              <div><dt>{t.files}</dt><dd><a href={source+"/tree/main"} target="_blank" rel="noopener noreferrer">Kimi K3.1 Pro ≈ 1.56 TB ↗</a></dd></div>
            </dl>
            <p className={s.note}>{t.total}</p>
          </div>
        </div>
      </section>
      <Demand copy={t}/>
    </article>
  );
}

