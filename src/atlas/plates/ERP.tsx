"use client";

import { useState } from "react";
import s from "./Instrument.module.css";
import v from "./Reconciliation.module.css";

type Language = "en" | "ko";
type Reading = "partial" | "full" | "site" | "return" | "pack";
type Translate = (en:string,ko:string)=>string;

// These are labels for fictional records. They describe the questions
// an implementation team would ask, without prescribing a vendor schema.
function sources(t:Translate) {
  const purchase=t("Purchase order","발주서");
  const receipt=t("Goods receipt","입고 전표");
  const site=t("Site","사업장");
  const plant=t("Plant","공장");
  const line=t("Order · line","발주 번호 · 행");
  const base=t("Order reference","참조 발주 내역");
  const scope=t("Unit / receiving org.","사업부 / 입고 조직");
  const schedule=t("Line · schedule","발주 행 · 납기 차수");
  const order="P-017 · 10";
  return [
    {
      family:t("DOUZONE","더존"),
      editions:[{
        name:"Amaranth 10",
        pair:[t("Purchase form","발주 품의서"),t("Receipt journal","입고 원장")],
        scope:site, keys:[t("Form · line","문서 번호 · 행"),t("Source form","원문서 · 행")], id:order,
        headline:t("Which entry records arrival?","어느 기록이 실제 입고를 보여 주나요?"),
        detail:t("An approved form records intent. Find the receipt posting for the same site and line before counting delivered units.","결재한 품의서는 구매 의사를 보여 줍니다. 같은 사업장과 품의 행에 연결된 실제 입고 내역을 찾아 수량을 셉니다."),
        verify:t("Confirm which form reference survives in the receipt journal. Check posting status separately from approval.","입고 원장에 남는 품의서 참조 항목을 확인합니다. 결재 여부와 입고 반영 여부를 따로 봅니다."),
      }],
    },
    {
      family:t("Younglimwon","영림원"),
      editions:[{
        name:"K-System Ace",pair:[purchase,t("Plant receipt","공장 입고 내역")],scope:plant,keys:[line,base],id:order,
        headline:t("How many units fit a carton?","한 상자에 몇 개가 들어가나요?"),
        detail:t("One plant orders bearings by the piece and receives them in cartons. Match the site, plant and item before looking up the pack size.","베어링을 낱개로 발주하고 상자 단위로 받는 공장입니다. 사업장과 공장, 품목을 먼저 대조한 뒤 포장 수량을 확인합니다."),
        verify:t("Use the conversion approved for this item at this plant on the receipt date. Another plant may pack it differently.","입고일 기준으로 해당 공장과 품목에 승인된 환산 기준을 씁니다. 다른 공장에서는 포장 수량이 다를 수 있습니다."),
      }],
    },
    {
      family:"SAP",
      editions:[
        {
          name:"S/4HANA",pair:[purchase,receipt],scope:plant,keys:[t("PO · item","발주 번호 · 품목 행"),base],id:order,
          headline:t("What became of the requisition?","구매 요청이 어떤 발주로 이어졌나요?"),
          detail:t("Trace requisition item 20 to purchase order P-017, item 10. Use the posted goods receipts that refer to that order item.","구매 요청의 20번 행에서 발주서 P-017의 10번 행을 찾습니다. 해당 발주 행을 참조하는 입고 전표만 집계합니다."),
          verify:t("Keep the requested and ordered quantities separate. Check reversals against the original receipt.","요청 수량과 발주 수량을 구분합니다. 입고 취소 내역은 원래 입고 전표와 대조합니다."),
        },
        {
          name:"Business One",pair:[purchase,t("Receipt PO","구매 입고 전표")],scope:t("Warehouse","창고"),
          keys:[t("Internal key · line","내부 키 · 행"),t("Base key · line","원문서 키 · 행")],id:"A7 · 10",
          headline:t("Which order does this line reference?","이 입고 행은 어느 발주를 참조하나요?"),
          detail:t("The buyer sees P-017. In this example the receipt refers to internal key A7 and line 10. Follow that pair through each partial receipt.","구매 담당자에게 보이는 번호는 P-017입니다. 이 예시에서는 입고 행이 내부 키 A7과 10번 행을 참조합니다. 분할 입고마다 두 값을 확인합니다."),
          verify:t("Exclude cancelled entries. Deduct a linked return once, even if it appears in a second export.","취소한 전표는 제외합니다. 같은 반품이 여러 파일에 있어도 한 번만 차감합니다."),
        },
        {
          name:"ECC",pair:[purchase,t("Material document","자재 전표")],scope:plant,keys:[line,base],id:order,
          headline:t("Does the movement count as a receipt?","이 자재 이동을 입고로 볼 수 있나요?"),
          detail:t("Check the permitted purchasing and material records together. A transfer between storage locations may leave the order quantity unchanged.","조회가 허용된 구매 기록과 자재 전표를 대조합니다. 저장 위치 간 이동으로는 발주에 대한 입고 수량이 늘지 않을 수 있습니다."),
          verify:t("Confirm the approved read interface, plant scope and treatment of reversals for this deployment.","해당 환경에서 허용한 조회 경로와 공장 범위, 취소 전표 처리 방식을 확인합니다."),
        },
        {
          name:"Business ByDesign",pair:[purchase,t("Receipt record","입고 기록")],scope:site,keys:[line,base],id:order,
          headline:t("Which receipt lines are visible?","어떤 입고 행을 조회할 수 있나요?"),
          detail:t("Compare the order and receipt references available to the reviewer through an approved interface. An incomplete view can look like a shortage.","승인된 조회 경로에서 담당자에게 보이는 발주·입고 참조 정보를 대조합니다. 조회 범위가 좁으면 일부 입고가 누락된 것처럼 보일 수 있습니다."),
          verify:t("Confirm that the permitted view includes the receiving site, line references and all relevant dates.","허용된 조회 범위에 입고 사업장과 발주 행, 필요한 기간이 포함되는지 확인합니다."),
        },
      ],
    },
    {
      family:"Oracle",
      editions:[
        {
          name:"Fusion Cloud Procurement",pair:[t("PO schedule","발주 납기 내역"),receipt],
          scope,keys:[schedule,t("Schedule reference","참조 납기 내역")],id:"10 · 02",unit:"BU 1 / ",
          headline:t("Which delivery was due?","이번 납기에 몇 개를 받기로 했나요?"),
          detail:t("Line 10 has two delivery dates. Compare the second scheduled quantity with receipts for the same business unit and receiving organization.","발주 10번 행을 두 차례로 나누어 받습니다. 두 번째 납기 수량을 같은 사업부와 입고 조직이 받은 수량과 대조합니다."),
          verify:t("A three-way match also needs the supplier invoice. This comparison covers the order and receipt only.","3자 대조에는 공급사 청구서도 필요합니다. 이 예시에서는 발주와 입고만 대조합니다."),
        },
        {
          name:"E-Business Suite",pair:[t("PO shipment","발주 납품 일정"),t("Receiving record","수령 내역")],
          scope:t("Operating unit / org.","운영 단위 / 입고 조직"),keys:[schedule,t("Shipment reference","참조 납품 일정")],id:"10 · 02",unit:"OU 1 / ",
          headline:t("Which receiving event counts?","어느 시점의 입고를 집계하나요?"),
          detail:t("Follow the shipment schedule into the receiving organization. A delivery to stock after receipt can describe the same physical units.","납품 일정과 입고 조직을 연결합니다. 수령 후 창고에 옮긴 수량은 이미 받은 물량과 같을 수 있습니다."),
          verify:t("Choose one counting point. Confirm how corrections and returns appear in the approved extract.","집계 시점을 하나로 정합니다. 승인된 추출 자료에서 정정과 반품을 어떻게 구분하는지 확인합니다."),
        },
      ],
    },
    {
      family:t("In-house ERP","자체 개발 ERP"),
      editions:[{
        name:t("Approved export","승인된 내보내기 파일"),pair:[t("Order export","발주 파일"),t("Receipt export","입고 파일")],
        scope:site,keys:[t("Order · row","발주 번호 · 행"),t("Source row","원본 발주 행")],id:order,
        headline:t("Which fields survive an export?","파일에 어떤 기준값이 남나요?"),
        detail:t("Start with an approved read interface or export. Identify stable site, order, line and item fields in the organization’s own vocabulary.","승인된 읽기 전용 조회 경로나 내보내기 파일에서 시작합니다. 사내 용어에 맞춰 사업장, 발주 번호, 행, 품목을 식별할 기준을 정합니다."),
        verify:t("Check sample rows after a second export. Row positions can change. Look for stable references and an extraction time.","두 번 추출한 예시 행을 대조합니다. 행 순서가 달라져도 유지되는 참조값과 추출 시각을 확인합니다."),
      }],
    },
  ];
}

function reading(mode:Reading,conversion:boolean,t:Translate) {
  const each=(n:number)=>t(n+" units",n+"개");
  if(mode==="site") return {
    raw:each(24),net:null,math:t("Site A ≠ site B","A 사업장 ≠ B 사업장"),
    next:t("The receiving location differs. Ask the site owner to confirm the destination before comparing counts.","입고 장소가 다릅니다. 사업장 담당자가 실제 납품처를 확인할 때까지 수량 대조를 보류합니다."),
  };
  if(mode==="pack" && !conversion) return {
    raw:t("11 cartons","11상자"),net:null,math:"11 × ?",
    next:t("The pack size is missing. Ask the item owner for the approved conversion before subtracting.","포장 수량이 없습니다. 품목 담당자가 승인된 환산 기준을 확인해야 차이를 계산할 수 있습니다."),
  };
  if(mode==="full") return {
    raw:each(24),net:24,math:"24 − 24 = 0",
    next:t("Quantities agree. The reviewer still checks the documents and decides whether to close the line.","수량이 일치합니다. 담당자가 증빙을 확인하고 발주 행을 마감할지 결정합니다."),
  };
  return {
    raw:mode==="pack" ? t("11 cartons","11상자") : mode==="return" ? t("24 in · 2 back","입고 24 · 반품 2") : each(22),
    net:22,math:mode==="pack" ? "24 − (11 × 2) = 2" : mode==="return" ? "24 − (24 − 2) = 2" : "24 − 22 = 2",
    next:mode==="return"
      ? t("Two units went back. The buyer checks the return receipt and decides whether replacements are due.","2개를 반품했습니다. 구매 담당자가 반품 확인서를 보고 대체 납품이 필요한지 판단합니다.")
      : t("Two units remain open. Receiving checks for a second delivery or an unposted receipt before anyone closes the line.","2개가 미결 상태입니다. 마감 전에 입고 담당자가 추가 납품이나 아직 반영하지 않은 입고 전표가 있는지 확인합니다."),
  };
}

export default function ERP({lang}:{lang:Language}) {
  const t:Translate=(en,ko)=>lang==="ko" ? ko:en;
  const [family,setFamily]=useState(0);
  const [edition,setEdition]=useState(0);
  const [mode,setMode]=useState<Reading>("partial");
  const [conversion,setConversion]=useState(false);
  const vendors=sources(t);
  const vendor=vendors[family];
  const source=vendor.editions[edition];
  const result=reading(mode,conversion,t);
  const scope="unit" in source ? (source.unit??"") : "";
  const receiptOptions:[Reading,string][]=[
    ["partial",t("Partial","부분 입고")],["full",t("Full","전량 입고")],["site",t("Other site","다른 사업장")],
    ["return",t("Return","반품")],["pack",t("Cartons","상자 단위")],
  ];
  const rows=[
    [source.scope,scope+"A",source.scope,scope+(mode==="site"?"B":"A"),mode==="site"],
    [source.keys[0],source.id,source.keys[1],source.id,false],
    [t("Item","품목"),t("Bearing","베어링"),t("Item","품목"),t("Bearing","베어링"),false],
    [t("Ordered","발주 수량"),t("24 units","24개"),t("Recorded","기록된 수량"),result.raw,result.net!==24],
  ] as const;
  const status=result.net===null ? t("Comparison on hold","대조 보류")
    : result.net===24 ? t("Ready for review","담당자 검토 대기") : t("2 units unresolved","미결 수량 2개");
  return (
    <article className={s.sheet}>
      <header className={s.lead}>
        <p className={s.kicker}>{t("ERP Connector  /  Record matching","ERP Connector  /  거래 기록 대조")}</p>
        <h3>{t("Do these receipts belong to this order?","이 입고가 해당 발주 건이 맞을까요?")}</h3>
        <p>{t("Choose a system, then change the receipt for a fictional order of 24 bearings. See which fields a buyer needs before counting a delivery.","시스템을 선택하고 베어링 24개를 발주한 가상 사례의 입고 조건을 바꿔 보세요. 구매 담당자가 수량을 집계하기 전에 확인할 항목이 보입니다.")}</p>
      </header>
      <div className={s.controls} role="group" aria-label={t("ERP family","ERP 종류")}>
        {vendors.map(({family:name},i)=><button type="button" key={name} aria-pressed={i===family}
          onClick={()=>{setFamily(i);setEdition(0);}}>{name}</button>)}
      </div>
      <div className={s.split}>
        <div className={s.drawing}>
          <section className={v.ledger} aria-label={t("Fictional purchase and receipt","가상 발주·입고 기록")}>
            <div className={v.ribbon}>
              <span>{t("System","시스템")}</span>
              {vendor.editions.length===1 ? <strong>{source.name}</strong> :
                <select aria-label={t("Product edition","제품 선택")} value={edition} onChange={e=>setEdition(Number(e.target.value))}>
                  {vendor.editions.map(({name},i)=><option key={name} value={i}>{name}</option>)}
                </select>}
            </div>
            <div className={v.binding}>
              {source.pair.map((name,i)=><div key={i}>
                <span>{name}</span><b>{i ? "R-042":"P-017"}</b>
              </div>)}
            </div>
            <div className={v.records}>
              {rows.map(([a,x,b,y,diff],i)=>
                <div key={i} className={v.entry} data-diff={diff}>
                  <div><span>{a}</span><b>{x}</b></div>
                  <span aria-hidden="true" className={v.pin}>{diff ? i===3 && result.net===null ? "?" : "≠":"="}</span>
                  <div><span>{b}</span><b>{y}</b></div>
                </div>)}
            </div>
            <div className={v.probe} role="group" aria-label={t("Change the receipt","입고 조건 변경")}>
              {receiptOptions.map(([id,name])=><button type="button" aria-pressed={mode===id} key={id}
                onClick={()=>setMode(id)}>{name}</button>)}
            </div>
            {mode==="pack" && <label className={v.conversion}>
              <input type="checkbox" checked={conversion} onChange={e=>setConversion(e.target.checked)}/>
              {t("Use the confirmed pack size of 2 units","확인한 환산 기준 적용 · 1상자에 2개")}
            </label>}
            <div className={v.count} aria-hidden="true">
              <span>{t("Order","발주")}</span>
              <div>{Array.from({length:24},(_,i)=><i key={i}/>)}</div>
              <b>24</b>
              <span>{t("Net","순입고")}</span>
              <div>{Array.from({length:24},(_,i)=><i key={i}
                data-state={result.net===null ? "unknown" : i<result.net ? "counted":"open"}/>)}</div>
              <b>{result.net??"—"}</b>
            </div>
            <div className={v.balance} role="status" aria-atomic="true" data-ready={result.net===24}>
              <strong>{result.math}</strong><span>{status}</span>
            </div>
          </section>
        </div>
        <div className={s.notes}>
          <p className={s.kicker}>{vendor.family}  /  {source.name}</p>
          <h4>{source.headline}</h4><p>{source.detail}</p>
          <dl className={s.facts}>
            <div><dt>{t("Field check","대조 기준")}</dt><dd>{source.verify}</dd></div>
            <div><dt>{t("Next decision","담당자 판단")}</dt><dd>{result.next}</dd></div>
          </dl>
        </div>
      </div>
      <p className={s.note}>{t("Illustrative mappings only. Confirm the edition, deployment, available fields and read permissions with the system owner. This example neither connects to an ERP nor changes records.","가상의 항목 대응 예시입니다. 실제 연동 범위는 시스템 관리자와 제품 버전, 구축 환경, 제공 항목, 조회 권한을 확인한 뒤 정합니다. 이 화면은 ERP에 접속하거나 원본을 변경하지 않습니다.")}</p>
    </article>
  );
}
