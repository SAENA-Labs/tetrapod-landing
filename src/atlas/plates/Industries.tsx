"use client";

import { useState } from "react";
import s from "./Instrument.module.css";
import v from "./Sectors.module.css";
import IndustryPlate from "./IndustryPlate";

type Translate = (en:string,ko:string)=>string;
type Case = {
  name:string;
  question:string;
  source:[string,string];
  check:string;
  owner:string;
  versions:[{
    label:string;
    evidence:string;
    result:string;
    reason:string;
    decision:string;
  },{
    label:string;
    evidence:string;
    result:string;
    reason:string;
    decision:string;
  }];
};

function plans(t:Translate):Case[] {
  return [
    {
      name:t("Precision assembly","정밀 조립"),
      question:t("Can the next build start?","다음 조립을 시작해도 될까요?"),
      source:[t("Production reservation","생산 예약"),t("24 bearings for the next shift","다음 교대조에 베어링 24개 배정")],
      check:t("Compare the reservation with available stock and posted arrivals. Keep supplier promises separate from inventory.","생산 예약 수량을 가용 재고와 실제 입고 수량에 대조합니다. 공급사가 약속한 물량은 따로 표시합니다."),
      owner:t("Production planner","생산 계획 담당자"),
      versions:[
        {
          label:t("Delay notice","납품 지연 통보"),evidence:t("22 on hand · 2 due tomorrow","현재 22개 · 2개는 내일 도착 예정"),
          result:t("2 short","2개 부족"),
          reason:t("The supplier moved two bearings to tomorrow. Starting this shift would leave the last two assemblies unfinished.","공급사가 베어링 2개의 납기를 내일로 미뤘습니다. 지금 작업을 시작하면 마지막 두 제품을 완성할 수 없습니다."),
          decision:t("Ask purchasing to confirm the new arrival time before moving the shift.","구매팀이 새 입고 시각을 확인하면 작업 순서를 조정할지 결정합니다."),
        },
        {
          label:t("Receipt posted","추가 입고 반영"),evidence:t("22 on hand + 2 received","기존 재고 22개 + 추가 입고 2개"),
          result:t("24 available","24개 확보"),
          reason:t("A receipt documents both missing bearings at the assembly site. The reservation now has enough stock.","조립 사업장의 입고 기록에서 부족했던 베어링 2개를 확인했습니다. 생산 예약에 필요한 수량을 확보했습니다."),
          decision:t("Review the reservation and choose whether to keep the original shift.","생산 예약을 검토하고 기존 작업 일정을 유지할지 결정합니다."),
        },
      ],
    },
    {
      name:t("Plant engineering","플랜트·엔지니어링"),
      question:t("Will this flange fit the pump?","이 플랜지를 펌프에 장착할 수 있나요?"),
      source:[t("Released drawing","승인 도면"),t("Revision C · 8 bolt holes","개정 C · 볼트 구멍 8개")],
      check:t("Match the equipment tag and effective drawing revision to the proposed maintenance part.","설비 식별 번호와 현재 유효한 도면 개정본을 교체 부품 사양에 대조합니다."),
      owner:t("Maintenance engineer","설비 정비 담당자"),
      versions:[
        {
          label:t("Old quotation","이전 견적서"),evidence:t("Quoted revision B · 6 holes","견적 부품은 개정 B · 구멍 6개"),
          result:t("Different pattern","가공 형상 불일치"),
          reason:t("The quote references the earlier flange. Its six holes cannot line up with the eight on the released drawing.","견적서는 이전 규격의 플랜지를 가리킵니다. 구멍 6개로는 승인 도면의 8개 체결 위치를 맞출 수 없습니다."),
          decision:t("Hold the substitution and request a quote against revision C.","대체품 사용을 보류하고 개정 C 기준으로 다시 견적을 요청할지 판단합니다."),
        },
        {
          label:t("Revised quotation","수정 견적서"),evidence:t("Quoted revision C · 8 holes","견적 부품은 개정 C · 구멍 8개"),
          result:t("8 holes align","체결 위치 8곳 일치"),
          reason:t("The quote now names revision C and shows the correct bolt pattern. The drawing still calls for a separate material check.","수정 견적서의 개정 번호와 체결 위치가 도면과 일치합니다. 도면에 명시된 재질은 별도로 확인해야 합니다."),
          decision:t("Check material and pressure requirements before accepting the part.","재질과 사용 압력 조건을 검토한 뒤 부품 채택 여부를 결정합니다."),
        },
      ],
    },
    {
      name:t("Food production","식품 제조"),
      question:t("Which lot can ship on the 12th?","12일에 출하할 수 있는 로트는 어느 쪽인가요?"),
      source:[t("Dispatch plan","출하 계획"),t("Ship on the 12th after quality release","12일 출하 예정 · 품질 승인 필요")],
      check:t("Read the lot’s expiry date and quality status together. Compare the remaining shelf life with the customer’s order terms.","로트별 소비기한과 품질 승인 상태를 함께 보고 남은 기한이 납품 조건을 충족하는지 대조합니다."),
      owner:t("Quality manager","품질 책임자"),
      versions:[
        {
          label:t("Lot A","로트 A"),evidence:t("Expires on the 10th · quality hold","소비기한 10일 · 품질 보류"),
          result:t("2 days past expiry","기한 2일 경과"),
          reason:t("Lot A expires two days before dispatch. The quality team also has an open hold against this lot.","로트 A는 출하 이틀 전에 소비기한이 끝납니다. 품질팀의 출하 보류도 해제되지 않았습니다."),
          decision:t("Keep this lot out of the dispatch plan and review a replacement lot.","해당 로트를 출하 대상에서 제외하고 대체 로트를 검토합니다."),
        },
        {
          label:t("Lot B","로트 B"),evidence:t("Expires on the 19th · quality released","소비기한 19일 · 품질 승인"),
          result:t("7 days remaining","기한 7일 남음"),
          reason:t("Lot B has a recorded quality release and seven days left at dispatch. The customer may require a longer window.","로트 B는 품질 승인을 받았고 출하일에 소비기한이 7일 남습니다. 고객사가 요구한 잔여 기한을 확인해야 합니다."),
          decision:t("Compare the seven-day window with the order terms before choosing the lot.","납품 조건과 남은 7일을 대조한 뒤 출하 로트를 결정합니다."),
        },
      ],
    },
    {
      name:t("Construction","건설"),
      question:t("Did the panels reach the right site?","자재가 지정한 현장에 도착했나요?"),
      source:[t("Site budget","현장 예산"),t("Site A · provision for 24 panels","A 현장 · 패널 24장 예산 반영")],
      check:t("Compare the site and budget line on the order with the signed delivery record. Review actual quantities separately from the budget.","발주서의 현장과 예산 항목을 서명된 인수증과 대조합니다. 실제 수령 수량은 예산과 구분해 봅니다."),
      owner:t("Site supervisor","현장 책임자"),
      versions:[
        {
          label:t("Unsigned slip","서명 없는 인수증"),evidence:t("24 dispatched · signature missing","24장 발송 · 인수 서명 누락"),
          result:t("Unconfirmed","인수 미확인"),
          reason:t("The supplier lists 24 panels against the right budget. The slip has no signature from the site, so delivery remains unconfirmed.","공급사는 지정 예산 항목으로 패널 24장을 발송했습니다. 현장 인수 서명이 없어 도착 여부는 확인되지 않습니다."),
          decision:t("Ask the field team for a dated receipt before recognizing the delivery.","현장 담당자에게 인수일이 적힌 증빙을 확인한 뒤 수령 여부를 판단합니다."),
        },
        {
          label:t("Signed receipt","서명한 인수증"),evidence:t("Site A · 24 panels signed for","A 현장 · 패널 24장 인수 서명"),
          result:t("24 documented","24장 인수 확인"),
          reason:t("The signed receipt identifies site A, the delivery date and all 24 panels. A reviewer can now tie them to the budget line.","서명된 인수증에 A 현장과 납품일, 패널 24장이 명시됐습니다. 담당자가 해당 예산 항목에 연결해 검토할 수 있습니다."),
          decision:t("Check whether the receipt was already counted before accepting the cost.","같은 인수증을 이미 반영했는지 확인한 뒤 비용을 인정할지 판단합니다."),
        },
      ],
    },
    {
      name:t("Distribution","물류·유통"),
      question:t("Does the warehouse need another delivery?","창고에 물량을 더 받아야 할까요?"),
      source:[t("Replenishment order","보충 발주"),t("24 units · split into 14 and 10","24개 · 14개와 10개로 나눠 입고")],
      check:t("Group both receipts by order line. Subtract linked returns once and track replacement receipts separately.","같은 발주 행의 분할 입고를 합칩니다. 연결된 반품은 한 번만 빼고 대체품 수령은 별도로 확인합니다."),
      owner:t("Inventory planner","재고 관리 담당자"),
      versions:[
        {
          label:t("Return recorded","반품 반영"),evidence:t("14 + 10 received − 2 returned","14개 + 10개 입고 − 2개 반품"),
          result:t("22 net units","순입고 22개"),
          reason:t("The two shipments totaled 24. The warehouse returned two from the second delivery, leaving a gap of two.","두 번에 걸쳐 24개를 받았지만 두 번째 납품에서 2개를 반품해 2개가 부족합니다."),
          decision:t("Check whether a replacement is already on its way before reordering.","다시 주문하기 전에 대체품을 이미 발송했는지 확인합니다."),
        },
        {
          label:t("Replacements received","대체품 입고"),evidence:t("14 + 10 − 2 + 2 replacements","14개 + 10개 − 반품 2개 + 대체품 2개"),
          result:t("24 net units","순입고 24개"),
          reason:t("The replacement receipt links to the original return. The warehouse now has all 24 units from this order.","반품 건에 연결된 대체품 입고를 확인했습니다. 해당 발주로 받은 순수량은 24개입니다."),
          decision:t("Confirm the replenishment target before closing the open request.","보충 목표를 확인하고 미결 요청을 마감할지 결정합니다."),
        },
      ],
    },
    {
      name:t("Public research","공공·연구"),
      question:t("Which grant covers this purchase?","어느 과제 예산에서 집행할 건인가요?"),
      source:[t("Award record","과제 협약"),t("Program A · approved equipment budget","과제 A · 장비비 예산 승인")],
      check:t("Compare the program code and equipment category. Keep the expense request, supporting approval and revision history together.","과제 코드와 장비비 항목을 대조합니다. 지출 요청서와 승인 근거, 변경 이력을 함께 검토합니다."),
      owner:t("Grant administrator","연구비 관리 담당자"),
      versions:[
        {
          label:t("Initial request","최초 요청"),evidence:t("Program B · approval missing","과제 B · 승인 근거 누락"),
          result:t("A ≠ B","A ≠ B"),
          reason:t("The equipment budget belongs to program A. The request cites program B and has no corresponding approval.","장비비 예산은 과제 A에 배정됐습니다. 지출 요청서에는 과제 B가 적혀 있고 해당 승인 근거가 없습니다."),
          decision:t("Keep the request on hold and ask the investigator to confirm the funding source.","집행을 보류하고 연구 책임자에게 재원을 확인합니다."),
        },
        {
          label:t("Revised request","수정 요청"),evidence:t("Program A · approval attached","과제 A · 승인 문서 첨부"),
          result:t("A = A","A = A"),
          reason:t("The revised request cites program A and includes an approval. The original mismatch remains visible in the revision history.","수정 요청서에는 과제 A와 승인 문서가 있습니다. 최초 요청의 불일치도 변경 이력에서 확인할 수 있습니다."),
          decision:t("Review the approval scope and purchase date before authorizing the expense.","승인 범위와 구매일을 확인한 뒤 집행 여부를 판단합니다."),
        },
      ],
    },
  ];
}

export default function Industries({lang}:{lang:"en"|"ko"}) {
  const t:Translate=(en,ko)=>lang==="ko"?ko:en;
  const [index,setIndex]=useState(0);
  const [verified,setVerified]=useState(false);
  const cases=plans(t);
  const active=cases[index];
  const version=active.versions[verified ? 1:0];
  return (
    <article className={s.sheet}>
      <header className={s.lead}>
        <p className={s.kicker}>{t("Industry add-ons  /  Design studies","산업별 추가 모듈  /  설계안")}</p>
        <h3>{t("What evidence changes a decision?","어떤 증빙이 판단을 바꿀까요?")}</h3>
        <p>{t("Explore six proposed add-ons. Choose an industry and switch between two records to see what the person responsible would check.","구상 중인 산업별 추가 모듈 여섯 가지입니다. 업종을 고르고 두 가지 증빙을 번갈아 보면서 담당자가 무엇을 확인하는지 살펴보세요.")}</p>
      </header>
      <div className={s.controls} role="group" aria-label={t("Choose an industry","업종 선택")}>
        {cases.map(({name},i)=><button key={name} type="button" aria-pressed={index===i}
          onClick={()=>{if(i!==index){setIndex(i);setVerified(false);}}}>{name}</button>)}
      </div>
      <div className={s.split}>
        <div className={s.drawing}>
          <figure className={v.dossier} data-verified={verified}>
            <figcaption className={v.caption}>
              <span>0{index+1} / 06</span>
              <strong>{active.name}</strong>
            </figcaption>
            <IndustryPlate index={index} verified={verified}/>
            <div className={v.choice} role="group" aria-label={t("Compare evidence","증빙 비교")}>
              {active.versions.map(({label},i)=><button key={i} type="button"
                onClick={()=>setVerified(i===1)} aria-pressed={verified===(i===1)}>{label}</button>)}
            </div>
            <div className={v.register}>
              <div><span>{active.source[0]}</span><b>{active.source[1]}</b></div>
              <div><span>{t("Evidence","증빙")}</span><b>{version.evidence}</b></div>
            </div>
            <div role="status" aria-atomic="true" className={v.readout}>
              <span>{verified ? t("Review","담당자 검토"):t("Hold","보류")}</span>
              <strong>{version.result}</strong>
            </div>
          </figure>
        </div>
        <div className={s.notes}>
          <p className={s.kicker}>{active.owner}</p>
          <h4>{active.question}</h4>
          <p>{version.reason}</p>
          <dl className={s.facts}>
            <div><dt>{t("Compare","대조 기준")}</dt><dd>{active.check}</dd></div>
            <div><dt>{t("Decision","담당자 판단")}</dt><dd>{version.decision}</dd></div>
          </dl>
        </div>
      </div>
      <p className={s.note}>{t("These fictional cases illustrate planning choices. Each organization would define its sources, review rules and authorized roles. Switching evidence changes only this view.","각 사례는 설계 방향을 설명하기 위한 가상 상황입니다. 실제 자료 범위와 검토 기준, 담당 권한은 조직별로 정합니다. 증빙을 바꿔도 이 화면의 예시만 달라집니다.")}</p>
    </article>
  );
}
