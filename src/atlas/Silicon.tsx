import Image from "next/image";
import { useState } from "react";
import { illustrations } from "./copy";
import Figure, { type Lang } from "./Figure";
import HalfAdder from "./HalfAdder";
import s from "./Atlas.module.css";

const steps = [
  {
    image: "asic",
    en: ["The package", "The proposed application-specific integrated circuit (ASIC) would sit on a package substrate. Its fine contacts fan out to the coarser wiring of the PCIe board."],
    ko: ["추론 칩 패키지", "AI 추론에 필요한 연산을 맡을 주문형 반도체(ASIC)를 패키지 기판 위에 올리는 구상입니다. 이 기판은 칩의 미세한 접점과 PCIe 보드의 넓은 배선을 이어 줍니다."],
  },
  {
    image: "die",
    en: ["One die", "The die is a single piece of silicon. Groups of logic cells could combine each input with a fixed coefficient. Metal routes carry the resulting terms to an adder."],
    ko: ["실리콘 다이", "다이는 회로를 새긴 실리콘 조각입니다. 논리 셀에서 입력값에 고정 가중치를 곱한 뒤 금속 배선을 따라 덧셈기로 결과를 보내는 구조를 연구합니다."],
  },
  {
    image: "transistor",
    en: ["A logic cell", "Transistors form switches. A pair can invert one bit. More complex arrangements perform operations such as addition. One weight can involve many devices and connections."],
    ko: ["논리 셀과 트랜지스터", "스위치처럼 작동하는 트랜지스터 두 개를 연결하면 0을 1로, 1을 0으로 바꿀 수 있습니다. 이런 회로를 더 연결하면 덧셈도 가능합니다. 가중치 하나를 적용하는 데도 여러 트랜지스터와 배선이 쓰일 수 있습니다."],
  },
];

function BinarySum({ x, lang }: { x: number; lang: Lang }) {
  const ko = lang === "ko";
  const rows: [string, number][] = [
    [ko ? "입력 x" : "Input x", x],
    [ko ? "한 칸 이동" : "Shift one place", x << 1],
    [ko ? "합계 3x" : "Sum 3x", x + (x << 1)],
  ];
  return (
    <table className={s.binary} aria-label={ko ? "이진수 덧셈" : "Binary addition"}>
      <tbody>
        {rows.map(([label, value], row) =>
          <tr key={row}>
            <th scope="row">{label}</th>
            <td>{["", "+", "="][row]}</td>
            {value.toString(2).padStart(5, "0").split("").map((bit, i) =>
              <td key={i} data-lit={bit === "1"} data-probe={i===3}>{bit}</td>)}
            <td>{value}</td>
          </tr>)}
      </tbody>
    </table>
  );
}

export default function Silicon({ lang, x, setX }: {
  lang: Lang; x: number; setX: (value: number) => void;
}) {
  const ko = lang === "ko";
  const [selection, setSelection] = useState(1);
  const cell = illustrations.cmos[lang];
  // The two's column receives x₁ and x₀. The units column adds zero,
  // so there is no incoming carry. One possible XOR uses NOT x₀ below.
  const a = (x >> 1) & 1;
  const b = x & 1;
  const inverted = 1-b;
  const result = x + (x << 1);
  const state = ko
    ? b ? "입력이 1이라 앞쪽 nMOS가 켜집니다. 출력은 접지에 연결되어 0이 됩니다."
        : "입력이 0이라 뒤쪽 pMOS가 켜집니다. 출력은 전원에 연결되어 1이 됩니다."
    : b ? "A high input turns on the front nMOS. It connects the output to ground, giving 0."
        : "A low input turns on the rear pMOS. It connects the output to the supply, giving 1.";

  return (
    <>
      <div className={s.split}>
        <div className={s.instrument}>
          <Figure kind="cmos" lang={lang} title={cell.title} label={cell.label}
            active={-1} onSelect={setSelection} bit={b} caption={cell.caption} />
          <div className={s.probes} role="group" aria-label={ko ? "단면 구조" : "Cross-section features"}>
            {cell.parts.map(([name], i) =>
              <button key={i} type="button" aria-pressed={selection===i} onClick={() => setSelection(i)}>{name}</button>)}
          </div>
          <p className={s.note} aria-live="polite">{cell.parts[selection][1]}</p>
        </div>
        <div className={s.experiment}>
          <p className={s.code}>{ko ? "교육용 예시  /  고정 가중치 3" : "Worked example  /  Fixed weight 3"}</p>
          <h3>{ko ? "배선으로 3을 곱하는 방법" : "How wiring can multiply by three"}</h3>
          <p className={s.body}>{ko
            ? "입력값 x를 두 갈래로 보냅니다. 한쪽은 그대로 두고, 다른 쪽은 각 비트를 왼쪽으로 한 칸씩 옮겨 연결합니다. 그러면 값이 두 배가 됩니다. 두 경로의 값을 더하면 언제나 x + 2x, 즉 3x가 됩니다."
            : "Send x down two paths. Wire one copy one binary place to the left to make 2x. Adding the two copies implements a fixed weight of 3."}</p>
          <div className={s.workbench}>
            <div className={s.equation} aria-live="polite" aria-atomic="true">
              <span>{x} + {x << 1} = <strong>{result}</strong></span>
              <small>3 × {x}</small>
            </div>
            <label className={s.activation}>
              <span>{ko ? "입력값 x" : "Input activation x"}</span>
              <input type="range" min="0" max="7" step="1" value={x}
                onKeyDown={e => e.stopPropagation()} onChange={e => setX(e.target.valueAsNumber)} />
              <span>{x}</span>
            </label>
            <BinarySum x={x} lang={lang} />
            <p className={s.note}>{ko
              ? "보라색 열은 오른쪽에서 두 번째 자리입니다. 위아래 비트가 다르면 합은 1, 둘 다 1이면 왼쪽에 1을 올립니다."
              : "The violet column is the twos place. Unequal bits give 1. Two ones carry a 1 to the next column."}</p>
            <div className={s.logic}>
              <span>{a} XOR {b} = {a ^ b}</span>
              <span>{ko ? "올림" : "Carry"} = {a & b}</span>
            </div>
          </div>
          <p className={s.code}>{ko ? "맨 오른쪽 비트 뒤집기" : "Invert the lowest input bit"}</p>
          <div className={s.switches}>
            <button type="button" onClick={() => setX(x ^ 1)}>{ko ? "비트 바꾸기" : "Flip the last bit"}</button>
            <span>NOT {b} = {inverted}</span>
          </div>
          <p className={s.body} aria-live="polite">{state}</p>
          <p className={s.note}>{ko
            ? "XOR은 두 입력 중 하나만 1일 때 1을 출력합니다. 이 예시에서는 그림 속 트랜지스터 두 개로 한쪽 입력을 뒤집어 XOR 계산에 씁니다."
            : "One way to build XOR tests whether just one input is high. The two transistors in the drawing perform one inversion used in that test."}</p>
        </div>
      </div>
      <HalfAdder x={x} onChange={setX} lang={lang} />
      <div className={s.subhead}>
        <p className={s.code}>{ko ? "칩 내부  /  단계별 확대" : "Inside the chip  /  Three levels of detail"}</p>
        <h3>{ko ? "패키지에서 트랜지스터까지" : "From package to switch"}</h3>
      </div>
      <ol className={s.photoSequence}>
        {steps.map(({ image, ...text }, i) => (
          <li key={image}>
            <div className={s.image}>
              <Image fill unoptimized src={'/photography/' + image + '.webp'}
                sizes="(max-width: 800px) 94vw, 32vw" alt={text[lang][0]} />
            </div>
            <h4><span>0{i+1}</span>{text[lang][0]}</h4>
            <p className={s.body}>{text[lang][1]}</p>
          </li>
        ))}
      </ol>
      <div className={s.outro}>
        <h4>{ko ? "계산 중 바뀌는 값" : "What can change during inference"}</h4>
        <div>
          <p className={s.body}>{ko
            ? "이 예시에서는 3을 곱하는 회로가 그대로인 채 입력값과 결과만 달라집니다. 언어 모델이 새 토큰을 처리할 때는 중간 계산값이 달라지고 이전 토큰의 정보를 저장하는 KV 캐시도 갱신됩니다. 업무에 따라 교체할 수 있는 어댑터의 가중치도 고정 회로와 분리해 둘 수 있습니다."
            : "In this exercise the input activation and output change. In a model, each token also updates intermediate values and the key–value (KV) cache. A replaceable role adapter can keep its own weights separate from fixed logic."}</p>
          <p className={s.note}>{ko
            ? "가중치 3과 회로도는 원리를 설명하기 위한 예시입니다. 실제 모델의 가중치나 GPU AC의 제조용 설계도와는 다릅니다."
            : "The number 3 and this circuit are teaching examples. The actual model weights and the physical layout of a GPU AC chip are outside this illustration."}</p>
          <div className={s.links}>
            <a href="https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-spring-2009/118cfea55bd035e209c3bbc649698326_MIT6_012S09_lec12.pdf#page=9" target="_blank" rel="noopener noreferrer">
              {ko ? "MIT · CMOS 인버터 (PDF)" : "MIT · CMOS inverter (PDF)"} ↗
            </a>
            <a href="https://proceedings.neurips.cc/paper/2020/hash/1cf44d7975e6c86cffa70cae95b5fbb2-Abstract.html" target="_blank" rel="noopener noreferrer">
              NeurIPS · ShiftAddNet ↗
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
