import type { Lang } from "./Figure";
import s from "./HalfAdder.module.css";

type Signal = { id: string; value: number };
type Gate = Signal & { inputs: Signal[] };
const invert = (id: string, pin: Signal): Gate =>
  ({ id, inputs: [pin], value: 1 - pin.value });
const nand = (id: string, a: Signal, b: Signal): Gate =>
  ({ id, inputs: [a,b], value: 1 - (a.value & b.value) });

// Explicit gates for one teaching implementation. No optimization, timing
// simulation, process model, density estimate or manufacturing data.
function halfAdder(x: number) {
  const a = { id: "A", value: (x >> 1) & 1 };
  const b = { id: "B", value: x & 1 };
  const notB = invert("¬B", b);
  const notA = invert("¬A", a);
  const u = nand("U", a, notB);
  const v = nand("V", notA, b);
  const sum = nand("S", u, v);
  const t = nand("T", a, b);
  const carry = invert("C", t);
  const gates = [notB, notA, u, v, sum, t, carry];
  return { a, b, gates, sum, carry, switches: gates.reduce((n, gate) => n + 2*gate.inputs.length, 0) };
}

type SwitchProps = { pin: Signal; pmos?: boolean; x: number; y: number };

function Switch({ pin, pmos, x, y }: SwitchProps) {
  const on = Boolean(pmos) !== Boolean(pin.value);
  const right = x > 92;
  return (
    <g transform={'translate(' + x + ' ' + y + ')'} data-on={on}>
      <path className={s.blade} d="M0 0V27" />
      <circle r="3.5" />
      <circle cy="27" r="3.5" />
      <text x={right ? 10 : -10} textAnchor={right ? "start" : "end"} y="18">
        {pmos ? "p" : "n"}{pin.id}
      </text>
    </g>
  );
}

function Cell({ gate, lang }: { gate: Gate; lang: Lang }) {
  const [pin, other] = gate.inputs;
  const pair = gate.inputs.length===2;
  const ko = lang==="ko";
  const pins = gate.inputs.map(signal => signal.id).join(", ");
  const labels = gate.inputs.flatMap(signal => ["p", "n"].map(type => {
    const on = type==="p" ? signal.value===0 : signal.value===1;
    return type + "MOS " + signal.id + (on ? ko ? " 켜짐" : " on" : ko ? " 꺼짐" : " off");
  }));
  return (
    <li data-result={gate.id==="S" || gate.id==="C"}>
      <div className={s.ident}>{gate.id} = {gate.value}</div>
      <p>{pair ? "NAND" : "NOT"}({pins})</p>
      <svg viewBox="0 0 184 224" role="img" aria-label={labels.join(", ")} focusable="false">
        <text x="92" y="16" textAnchor="middle">VDD</text>
        <path d="M44 27H140M92 96H151M74 193H110M80 199H104M86 205H98" />
        <circle cx="92" cy="96" r="3.6" />
        <text x="159" y="101" className={s.value}>{gate.value}</text>
        {pair ? (
          <g>
            <path d="M51 27V45M133 27V45M51 72V96H133V72M92 96V111M92 138V150M92 177V193" />
            <Switch x={51} y={45} pin={pin} pmos />
            <Switch x={133} y={45} pin={other} pmos />
            <Switch x={92} y={111} pin={pin} />
            <Switch x={92} y={150} pin={other} />
          </g>
        ) : (
          <g>
            <path d="M92 27V45M92 72V126M92 153V193" />
            <Switch x={92} y={45} pin={pin} pmos />
            <Switch x={92} y={126} pin={pin} />
          </g>
        )}
      </svg>
    </li>
  );
}

export default function HalfAdder({ x, onChange, lang }: { x: number; onChange: (x: number) => void; lang: Lang }) {
  const { a, b, gates, switches, sum, carry } = halfAdder(x);
  const ko = lang==="ko";
  return (
    <details className={s.study}>
      <summary>{ko ? "둘째 자리 계산에 쓰이는 트랜지스터 " + switches + "개 살펴보기"
        : "Inspect " + switches + " switches in the twos column"}</summary>
      <div className={s.opening}>
        <div>
          <h4>{ko ? "두 비트를 더하는 반가산기" : "One way to build a half adder"}</h4>
          <p>{ko
            ? "입력값을 왼쪽으로 한 칸 옮기면 맨 오른쪽 자리는 0으로 채워집니다. 그래서 첫째 자리에서는 덧셈을 해도 올림이 생기지 않습니다. 둘째 자리의 두 비트 A와 B만 더하면 그 자리의 합 S와 다음 자리로 넘길 올림 C를 구할 수 있습니다."
            : "Shifting left puts a zero in the units column, so it cannot send a carry into the twos column. A half adder takes those two bits A and B and produces their sum bit S and outgoing carry C."}</p>
          <p>{ko
            ? "여기서는 인버터 3개와 NAND 게이트 4개로 반가산기를 만들었습니다. 표시한 트랜지스터 수는 이 회로에만 해당합니다. 앞에서 확대한 트랜지스터 두 개가 첫 번째 인버터 ¬B를 이룹니다."
            : "This example uses three inverters and four NAND gates. The switch count applies only to this half adder. The first inverter, ¬B, is the pair shown in the enlarged model."}</p>
        </div>
        <div>
          <p>{ko ? "A나 B를 눌러 입력 비트를 바꿔 보세요." : "Select A or B to flip that input bit."}</p>
          <div className={s.options}>
            <button type="button" onClick={() => onChange(x ^ 2)}>A = {a.value}</button>
            <button type="button" onClick={() => onChange(x ^ 1)}>B = {b.value}</button>
          </div>
          <div aria-live="polite" className={s.output}>
            <span>x = {x}</span><span>S = {sum.value}</span><span>C = {carry.value}</span>
          </div>
          <p>{ko
            ? "입력값이 0이면 pMOS가, 1이면 nMOS가 켜집니다. 켜진 스위치는 보라색으로 연결하고 꺼진 스위치는 비스듬히 벌려 놓았습니다."
            : "Violet, closed switches are on. Each input turns its pMOS on at 0 and its nMOS on at 1. Tilted switches are off."}</p>
        </div>
      </div>
      <ol className={s.cells}>
        {gates.map(gate => <Cell key={gate.id} gate={gate} lang={lang} />)}
      </ol>
      <div className={s.notes}>
        <p>{ko
          ? "NAND 게이트에서는 위쪽 pMOS 두 개를 병렬로, 아래쪽 nMOS 두 개를 직렬로 연결합니다. 두 입력이 모두 1일 때만 출력이 0이 됩니다. 여기서는 각 트랜지스터를 단순한 스위치로 나타냈습니다."
          : "Each NAND places two pMOS switches in parallel above the output and two nMOS switches in series below it. Both inputs must be 1 for the output to fall to 0. These are idealized switches."}</p>
        <a href="https://ocw.mit.edu/courses/6-884-complex-digital-systems-spring-2005/5db68ba6abd100ecc232604ccfeb9f46_l03_cmos_gates.pdf#page=17"
          target="_blank" rel="noopener noreferrer">{ko ? "MIT · NAND 회로 (PDF)" : "MIT · NAND circuit (PDF)"} ↗</a>
      </div>
    </details>
  );
}
