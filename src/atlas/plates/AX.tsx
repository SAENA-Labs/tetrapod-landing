"use client";

import { useState } from "react";
import type { Lang } from "../Figure";
import s from "./Instrument.module.css";
import a from "./AX.module.css";

type Props = { lang: Lang };
const issues = ["partial", "site", "revision", "missing", "matched"] as const;
type Issue = typeof issues[number];

function describe(issue: Issue, ko: boolean) {
  const wrong=issue==="site";
  const revised=issue==="revision";
  const empty=issue==="missing";
  const hold=issue!=="matched";
  const received=wrong || empty ? null : hold ? 22 : 24;
  const difference=received===null ? null : 24-received;
  const labels=ko ? ["부분 입고","다른 사업장","이전 개정본","입고 기록 없음","입고 완료"]
    : ["Partial receipt","Wrong site","Old revision","Missing receipt","Full receipt"];
  const records=ko ? [
    "발주 24개와 입고 22개가 같은 품목과 발주 행에 연결됩니다.",
    "다른 사업장의 입고 자료는 조회 대상에서 제외합니다.",
    "현재 발주와 입고 기록은 24개와 22개입니다. 인수증은 이전 개정본입니다.",
    "발주 행에 연결된 입고 기록이 없습니다. 수량을 0개로 가정할 수 없습니다.",
    "최신 발주와 입고 수량이 모두 24개입니다.",
  ] : [
    "The same order line records 24 units ordered and 22 received.",
    "The receipt belongs to another site and falls outside the permitted search.",
    "The current order and receipt show 24 and 22 units. The signed note refers to an earlier revision.",
    "No current receipt links to this line. The missing count stays unknown.",
    "The latest order and receipt both show 24 units.",
  ];
  const checks=ko ? [
    "공급사 메일은 24개 출고, 인수증은 22개 수령으로 되어 있습니다. 나머지 2개의 인수 근거가 필요합니다.",
    "같은 사업장에서 조회할 수 있는 입고 기록을 요청해야 합니다.",
    "현재 개정본에 해당하는 인수증을 요청해야 합니다.",
    "서명한 인수증이 있어도 원장의 입고 행을 확인해야 합니다.",
    "최신 인수증과 원장의 수량·단위·날짜가 일치합니다. 담당자가 최종 검토합니다.",
  ] : [
    "The supplier email says 24 shipped. The signed note confirms 22 received. Ask for proof of delivery for the other two.",
    "Ask for an accessible receipt from the site on the order.",
    "Ask for a signed delivery note for the current revision.",
    "The signed note alone cannot establish a ledger entry. Ask for the missing receipt row.",
    "The latest signed note and ledger agree on count, unit and date. A person makes the final decision.",
  ];
  const i=issues.indexOf(issue);
  return { labels, received, difference, hold, wrong, revised, empty, record:records[i], check:checks[i] };
}

type Case = ReturnType<typeof describe>;
type Controls = { ko: boolean; data: Case; issue: Issue; pick: (issue: Issue) => void };

function Cases({ ko, data, issue, pick }: Controls) {
  return <div className={a.cases} role="group" aria-label={ko ? "합성 사례 선택" : "Choose a synthetic case"}>
    {issues.map((key,i) =>
      <button type="button" key={key} aria-pressed={issue===key} onClick={()=>pick(key)}>{data.labels[i]}</button>)}
  </div>;
}

function Count({ value }: { value: number | null }) {
  return <span className={a.count} aria-hidden="true">
    {Array.from({ length:24 },(_,i)=>
      <i key={i} data-state={value===null ? "unknown":i<value ? "filled":"gap"} />)}
  </span>;
}

function Result({ data, ko }: { data: Case; ko: boolean }) {
  return <div className={a.result} data-hold={data.hold}>
    <span>{ko ? "검토 초안" : "Review draft"}</span>
    <strong>{data.hold ? (ko ? "보류" : "Hold") : (ko ? "담당자 검토" : "Ready for review")}</strong>
    <span>{data.difference===null ? (ko ? "차이 미확정" : "Difference unknown")
      : (ko ? "차이 "+data.difference+"개" : "Difference "+data.difference)}</span>
  </div>;
}

function Evidence(props: Controls) {
  const {ko,data}=props;
  const [layer,setLayer]=useState(1);
  const names=ko ? ["조회 범위","원장 대조","문서 근거"] : ["Scope","Ledger","Documents"];
  const intro=ko ? [
    "사업장, 조회 권한, 품목과 질문 유형을 먼저 확인합니다. 입고 수량을 묻는 이 요청은 해당 사업장의 허용된 자료만 검색합니다.",
    "발주번호와 행을 기준으로 해당 입고 행을 찾습니다. 단위와 날짜를 확인한 뒤 같은 단위끼리 수량을 비교합니다.",
    "열람할 수 있는 최신 메일과 서명한 인수증을 확인합니다. 발송했다는 메일만으로 입고를 확정할 수 없습니다.",
  ] : [
    "Filter by site, access, item and question type. This question concerns receiving, so only authorized records for the order site enter the search.",
    "Follow the order and line to the receipt. Check dates and units before comparing quantities.",
    "Compare the latest permitted email and signed delivery note. A dispatch email alone cannot establish that a shipment arrived.",
  ];
  const scope=data.wrong ? (ko ? "사업장 불일치" : "Site excluded") : (ko ? "해당 사업장 · 조회 허용" : "Site in scope · read access");
  const document=data.wrong ? (ko ? "조회 제외" : "Out of scope")
    :data.revised ? (ko ? "이전 개정본 제외" : "Old revision excluded")
    : (ko ? "서명한 인수증 · "+(data.hold ? 22:24)+"개" : "Signed note · "+(data.hold ? 22:24)+" units");
  const selected=[scope,data.record,document][layer];

  return <>
    <Cases {...props}/>
    <div className={s.split}>
      <div className={s.drawing}>
        <div className={a.network}>
          <div className={a.source}>
            <span>MAS-RAG</span>
            <strong>{ko ? "주문한 부품 24개가 모두 도착했나요?" : "Did all 24 parts arrive?"}</strong>
          </div>
          <div className={a.layers} role="group" aria-label={ko ? "검색 단계 선택" : "Inspect a retrieval layer"}>
            {names.map((name,i) =>
              <button key={name} type="button" className={a.node} aria-pressed={layer===i} onClick={()=>setLayer(i)}>
                <span className={a.layer}><span>0{i+1}</span>{name}</span>
                {i===0 ? <span className={a.tags}>
                  <span>{scope}</span><span>{ko ? "부품 · 입고 확인" : "Parts · receipt check"}</span>
                </span> : i===1 ? (
                  <span className={a.ledger}>
                    <span>{ko ? "발주" : "Order"}</span><Count value={24}/><b>24</b>
                    <span>{ko ? "입고" : "Receipt"}</span><Count value={data.received}/>
                    <b>{data.received ?? "?"}</b>
                  </span>
                ) : (
                  <span className={a.docs}>
                    <svg width="26" height="32" viewBox="0 0 26 32" fill="none" stroke="currentColor" aria-hidden="true">
                      <path d="M1 1H17L25 9V31H1ZM17 1V9H25M6 12H19M6 17H18M6 22H12" />
                      <path d="m15 26 3-4 1.5 2 2.5-3" />
                    </svg>
                    <span>{document}{!data.wrong && <small>{ko ? "공급사 메일 · 24개 출고" : "Supplier email · 24 dispatched"}</small>}</span>
                  </span>
                )}
              </button>)}
          </div>
          <Result data={data} ko={ko}/>
        </div>
      </div>
      <div className={s.notes} aria-live="polite">
        <p className={s.kicker}>{ko ? "근거 검색" : "Evidence search"} / 0{layer+1}</p>
        <h4>{names[layer]}</h4>
        <p>{intro[layer]}</p>
        <dl className={s.facts}>
          <div><dt>{ko ? "검색 결과" : "Finding"}</dt><dd>{selected}</dd></div>
          <div><dt>{ko ? "다음 확인" : "Next check"}</dt><dd>{data.check}</dd></div>
          <div><dt>{ko ? "담당자" : "Reviewer"}</dt><dd>{ko
            ? "근거를 열어 확인한 뒤 보류 또는 결재를 결정합니다. 원장은 그대로 둡니다."
            : "Open the evidence and decide whether to hold or approve. The ledger stays unchanged."}</dd></div>
        </dl>
      </div>
    </div>
    <p className={s.note}>{ko
      ? "여러 에이전트가 나눠 찾은 근거를 오케스트레이터가 모으는 설계입니다. 단위와 날짜를 다시 확인하고 자료가 충돌하면 어떤 근거가 더 필요한지 초안에 남깁니다."
      : "In this multi-agent design, an orchestrator assigns the searches, combines the evidence and checks dates, units and contradictions. The draft identifies any proof the reviewer still needs."}</p>
  </>;
}

function Adapters({ ko }: { ko: boolean }) {
  const [role,choose]=useState(0);
  const [aligned,match]=useState(true);
  const names=ko ? ["구매","입고","결재"] : ["Buyer","Receiving","Approver"];
  const formats=ko ? ["납기 확인","실물 검수","보류 사유"] : ["Delivery query","Count check","Decision note"];
  const samples=ko ? [
    "발주 24개 중 22개를 받았습니다. 남은 2개의 분할 출고 여부와 도착 예정일을 확인해 주세요.",
    "입고 기록은 22개입니다. 서명한 인수증과 실물을 다시 대조하고 미확인 2개에 대한 별도 입고가 있었는지 확인해 주세요.",
    "2개에 대한 입고 근거가 없어 결재 보류를 제안합니다. 입고 담당자가 추가 증빙을 확인한 뒤 다시 검토해 주세요.",
  ] : [
    "We received 22 of 24 units. Please check whether the other two shipped separately and when they are due.",
    "The receipt shows 22 units. Recount the parts against the signed note and check for a separate receipt for the other two.",
    "Proposed hold. Two units lack proof of receipt. Review again when the receiving team confirms the missing evidence.",
  ];

  return <>
    <div className={s.split}>
      <div className={s.drawing}>
        <div className={a.network}>
          <div className={a.source}>
            <span>{ko ? "기본 모델" : "Base model"}</span>
            <strong>{ko ? "발주 24개 · 입고 22개" : "24 ordered · 22 received"}</strong>
          </div>
          <div className={a.common}>
            <strong>{ko ? "공통 고랭크 LoRA" : "Shared high-rank LoRA"}</strong>
            <span>{ko ? "입고 → 수령 기록  ·  차이 → 수량 대조" : "“Arrived” → receipt    /    “short” → compare counts"}</span>
            <small>{ko ? "조회 조건  /  사업장 · 발주 행 · 단위" : "Lookup fields  /  site · order line · unit"}</small>
          </div>
          <div className={a.branch} role="group" aria-label={ko ? "역할별 LoRA 선택" : "Select a role adapter"}>
            <svg viewBox="0 0 300 30" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true">
              {[50,150,250].map((x,i)=><path key={x} d={"M150 0V12H"+x+"V30"} data-active={role===i && aligned}/>)}
            </svg>
            {names.map((name,i)=>
              <button type="button" key={name} onClick={()=>choose(i)} aria-pressed={role===i}>
                {name}<small>{formats[i]}</small>
              </button>)}
          </div>
          <div className={a.gate}>
            <span>{ko ? "어댑터와 기본 모델 버전" : "Adapter and base version"}</span>
            <button type="button" onClick={()=>match(!aligned)} aria-pressed={aligned}>
              {aligned ? ko ? "일치" : "Match" : ko ? "불일치" : "Mismatch"} <span aria-hidden="true">⇄</span>
            </button>
          </div>
        </div>
      </div>
      <div className={s.notes} aria-live="polite">
        <p className={s.kicker}>{names[role]} / {ko ? "역할별 LoRA" : "Role LoRA"}</p>
        <h4>{aligned ? formats[role] : ko ? "버전을 확인하세요" : "Check the model version"}</h4>
        <p>{aligned ? samples[role] : ko
          ? "이 역할의 어댑터와 기본 모델 버전이 맞지 않아 초안 생성을 보류합니다. 같은 버전에 맞춘 어댑터가 필요합니다."
          : "Draft paused. The active role needs an adapter trained for this version of the base model."}</p>
        <dl className={s.facts}>
          <div><dt>{ko ? "공통 보정" : "Shared"}</dt><dd>{ko
            ? "사내 용어, 질문 의도, 도구에 전달할 항목의 형식을 일관되게 맞춥니다."
            : "Interpret company terms, intent and conventions for tool arguments."}</dd></div>
          <div><dt>{ko ? "역할 보정" : "Role"}</dt><dd>{ko
            ? "검토 관점과 문서 형식을 조정합니다. 조회 권한은 별도로 확인합니다."
            : "Change the review perspective and format. Access checks run separately."}</dd></div>
        </dl>
      </div>
    </div>
    <p className={s.note}>{ko
      ? "LoRA는 기본 모델의 동작을 소폭 보정하는 어댑터입니다. 이 설계에서 재고, 사용자 권한, 결재 상태는 매번 허용된 원본 시스템에서 확인합니다."
      : "A LoRA adapter makes targeted adjustments to a base model. In this design, current stock, access grants and approval status stay in the source systems and are checked at request time."}</p>
  </>;
}

function Training(props: Controls) {
  const {ko,data}=props;
  const [include,setInclude]=useState(false);
  const [hold,setHold]=useState(true);
  const correct=hold===data.hold;
  const decision=hold ? (ko ? "보류" : "Hold") : (ko ? "검토로 전달" : "Submit for review");
  const reason=include ? data.record+" "+data.check : ko ? "근거 미기재" : "No evidence cited";
  const grade=(pass: boolean)=>pass ? ko ? "충족" : "Pass" : ko ? "다시 확인" : "Revise";
  return <>
    <Cases {...props}/>
    <div className={s.split}>
      <div className={s.drawing}>
        <div className={a.network}>
          <div className={a.source}>
            <span>{ko ? "학습용 합성 쌍" : "Synthetic training pair"}</span>
            <strong>{ko ? "발주 10개" : "10 ordered"}</strong>
          </div>
          <div className={a.pair}>
            <span>{ko ? "10개 입고 + 서명" : "10 received + signature"}<b>{ko ? "검토로 전달" : "Submit for review"}</b></span>
            <span>{ko ? "8개 입고 + 서명" : "8 received + signature"}<b>{ko ? "2개 확인 전 보류" : "Hold for two units"}</b></span>
          </div>
          <div className={a.test}>
            <span className={s.kicker}>{ko ? "별도 평가 사례" : "Held-out case"}</span>
            <p>{data.record}</p>
            <div className={a.answer}>
              <button type="button" aria-pressed={include} onClick={()=>setInclude(!include)}>
                {ko ? "근거 첨부" : "Cite evidence"} {include ? "✓":"+"}
              </button>
              <button type="button" aria-pressed={hold} onClick={()=>setHold(!hold)}>{decision} ⇄</button>
            </div>
          </div>
          <div className={a.score}>
            <span data-pass={include}>{ko ? "근거 완전성" : "Evidence"} <b>{grade(include)}</b></span>
            <span data-pass={correct}>{ko ? "보류 판단" : "Hold decision"} <b>{grade(correct)}</b></span>
          </div>
        </div>
      </div>
      <div className={s.notes} aria-live="polite">
        <p className={s.kicker}>{ko ? "합성 예시 / 평가 기준" : "Synthetic example / rubric"}</p>
        <h4>{ko ? "근거와 판단을 따로 평가합니다" : "Score the evidence and the decision separately"}</h4>
        <p>{ko ? "근거 첨부와 보류 여부를 바꿔 보세요. 보류 판단이 맞아도 근거가 빠지면 검토자가 이유를 확인할 수 없습니다."
          : "Toggle the citations and the proposed decision. A correct hold can still leave the reviewer without an explanation."}</p>
        <dl className={s.facts}>
          <div><dt>{ko ? "답안" : "Answer"}</dt><dd>{decision} · {reason}</dd></div>
          <div><dt>{ko ? "기대 판단" : "Expected"}</dt><dd>{data.hold ? ko ? "추가 근거 확인 전 보류" : "Hold for evidence" : ko ? "담당자 검토로 전달" : "Submit for review"}</dd></div>
        </dl>
      </div>
    </div>
    <p className={s.note}>{ko
      ? "여러 에이전트가 역할을 나눠 연습하는 MAS 학습 설계안입니다. 입력과 정답 초안을 쌍으로 만들고, 사업장이나 문서 개정본이 다른 사례도 포함합니다. 평가는 학습에서 제외한 사례로 진행합니다. 여기 표시된 결과는 선택한 답안에 대한 예시입니다."
      : "The proposed multi-agent system (MAS) training pairs synthetic requests with reference drafts and includes wrong sites, stale revisions and missing receipts. Evaluation uses separate cases. The results here score your choices in this example."}</p>
  </>;
}

export default function AX({ lang }: Props) {
  const ko=lang==="ko";
  const [mode,select]=useState(0);
  const [issue,pick]=useState<Issue>("partial");
  const data=describe(issue,ko);
  const options=ko ? ["근거 검색 · MAS-RAG","역할별 LoRA","MAS 학습"]
    : ["Evidence · MAS-RAG","Role adapters · LoRA","MAS training"];
  const titles=ko ? ["발주 24개, 입고 22개. 나머지 2개는요?", "같은 거래를 세 역할로 검토합니다", "언제 판단을 보류해야 할까요?"]
    : ["24 ordered. 22 received. Where are the other two?", "One order, three review roles", "When should a draft recommend a hold?"];
  const leads=ko ? [
    "사례를 바꾸고 검색 단계를 선택해 보세요. 세 단계의 근거를 모아 누락된 자료와 담당자가 확인할 내용을 정리하는 설계입니다.",
    "구매·입고·결재 역할을 바꾸면 같은 기록을 바탕으로 초안이 달라집니다. 기본 모델 버전이 맞지 않는 경우도 확인해 보세요.",
    "한 가지 조건이 다른 합성 사례를 짝지어 연습하고, 별도 사례에서 근거와 보류 판단을 따로 확인하는 방식입니다.",
  ] : [
    "Change the case and select a search layer. The proposed agents combine three kinds of evidence and flag gaps for a human reviewer.",
    "Switch between buyer, receiving and approver drafts for the same records. Try a version mismatch to see when drafting should stop.",
    "Pair examples that differ in one detail. Use a separate case to check whether the draft cites its evidence and pauses when it should.",
  ];
  if (issue!=="partial") {
    titles[0]=ko ? "주문한 부품 24개가 모두 도착했나요?" : "Did all 24 parts arrive?";
  }
  return (
    <article className={s.sheet} lang={lang}>
      <header className={s.lead}>
        <p className={s.kicker}>AX Software / {ko ? "설계안 · 가상 거래" : "Proposed design · fictional order"}</p>
        <h3>{titles[mode]}</h3>
        <p>{leads[mode]}</p>
      </header>
      <div className={s.controls} role="group" aria-label={ko ? "작동 원리 선택" : "Explore AX Software"}>
        {options.map((option,i)=><button type="button" key={option} aria-pressed={mode===i} onClick={()=>select(i)}>{option}</button>)}
      </div>
      {mode===0 ? <Evidence ko={ko} data={data} issue={issue} pick={pick} />
        :mode===1 ? <Adapters ko={ko} />:<Training ko={ko} data={data} issue={issue} pick={pick} />}
    </article>
  );
}
