import { boxCorners, fitProjection, haloOf } from "./anatomy/iso-kit";
import { Grille, H, W, plan, repeat, tools, type Drawing } from "./drawing";

// Relative coordinates for an open chassis. Bounds include the raised cards.
// There is deliberately no rack-unit scale or inferred case dimension here.
const pan = plan(0, 0, 480, 560, 5);
const camera = fitProjection(
  [...boxCorners(plan(-16, 0, 512, 590), -5, 133), ...boxCorners(plan(20, 16, 312, 235), 15, 278)],
  W, H, { pad: 27, azimuth: 53, elevation: 24 },
);
const { block, groove, seam, top, front, side, fasteners, light, trace } = tools(camera);
const board = plan(12, 11, 454, 527, 3);
const cpu = plan(191, 296, 98, 102, 3);
const banks = [92, 310];

function tray() {
  return (
    <g>
      <path data-halo="" d={haloOf(pan, -6, 4, camera)} />
      {block(pan, 0, 7, "steel", 1.4)}
      {block(plan(0, 0, 480, 8, 1), 7, 120, "graphite")}
      {block(plan(0, 8, 7, 540, 1), 7, 120, "steel")}
      {block(plan(0, 8, 12, 540, 1), 127, 3, "nickel")}
      {top(6, 18, 130, repeat(11, i => <circle cy={i * 51} r="2.3" fill="#686574" />))}
      {block(board, 7, 5, "board")}
      {groove(board, 12)}
      {fasteners(board, 12, 7)}
      {repeat(4, i => {
        const x = 24 + i * 80;
        return (
          <g>
            {repeat(9, n => trace([[x + 12, 176 + 6*n], [x+20+3*n, 176+6*n], [x+47+3*n, 203+6*n], [x+47+3*n, 267]], 12))}
            {block(plan(x, 40, 12, 192, 1), 12, 9, "black")}
            {top(x + 5, 46, 21, <rect width="3" height="175" rx="1" fill="#d4ab76" />)}
          </g>
        );
      })}
      {repeat(3, i => block(plan(20, 275+i*68, 45, 51, 3), 12, 7, "black"))}
    </g>
  );
}

function supplies() {
  return repeat(2, i => {
    const x = 343 + 60 * i;
    const unit = plan(x, 16, 57, 243, 3);
    return (
      <g>
        {block(unit, 12, 94, "steel", 1.2)}
        {seam(unit, 87)}
        {groove(unit, 106, 3)}
        {fasteners(unit, 106, 6)}
        {top(x+9, 39, 106, <Grille w={39} h={92} pitch={5} />)}
        {top(x+9, 152, 106, <g>
          <rect width="39" height="48" rx="2" fill="#dddae6" />
          {repeat(10, n => <rect x="4" y={4+3.8*n} width={n%3 ? 30 : 21} height={n===0 ? 2.5 : .9} fill="#666476" />)}
        </g>)}
        {front(x+6, 259, 95, <Grille w={45} h={70} pitch={6} />)}
      </g>
    );
  });
}

function gpuBank() {
  return repeat(4, i => {
    const x = 23 + 80*i;
    const casework = plan(x + 5, 18, 57, 239, 4);
    return (
      <g>
        {block(plan(x + 5, 44, 3, 180), 21, 9, "gold")}
        {block(plan(x + 3, 18, 3, 239), 30, 92, "board")}
        {block(casework, 30, 92, "graphite", 1.4)}
        {seam(casework, 44)}
        {groove(casework, 122, 3)}
        {fasteners(casework, 122, 6)}
        {top(x+14, 33, 122, <g>
          {repeat(3, m => <g transform={'translate(0 ' + m*62 + ')'}>
            {repeat(10, n => <rect y={5*n} width="39" height="2.55" rx="1.1" fill="#12121e" stroke="#757382" strokeWidth=".4" />)}
          </g>)}
          <rect y="190" width="39" height="13" rx="1" fill="#191921" stroke="#777482" strokeWidth=".6" />
          {repeat(6, m => <rect x={2+6*m} y="193" width="4.2" height="7" fill="#898599" />)}
        </g>)}
        {side(x+62, 247, 113, <g>
          <rect width="219" height="58" rx="3" fill="#15141f" stroke="#777381" />
          {repeat(42, n => <rect x={4+5.1*n} y="3" width="1.8" height="52" fill="#5e5b6d" />)}
        </g>)}
        {front(x+11, 257, 114, <Grille w={44} h={66} pitch={5.6} />)}
      </g>
    );
  });
}

function processor() {
  return (
    <g>
      {block(cpu, 12, 7, "black")}
      {fasteners(cpu, 19, 5)}
      {block(plan(201, 306, 78, 82, 2), 19, 3, "board")}
      {block(plan(209, 313, 62, 68, 3), 22, 6, "nickel")}
      {groove(plan(209, 313, 62, 68, 3), 28, 2)}
      {banks.map(x => (
        <g key={x}>
          {repeat(6, i => {
            const socket = x + i*13;
            return (
              <g>
                {block(plan(socket, 281, 9, 132, 1), 12, 8, "black")}
                {block(plan(socket + 2, 284, 3, 126), 20, 37, "board")}
                {side(socket + 5, 408, 53, repeat(8, n =>
                  <rect x={1 + n*15} width="12.5" height="26" rx="1" fill="#181722" stroke="#8e8a99" strokeWidth=".6" />))}
                {block(plan(socket, 410, 9, 5, 1), 12, 13, "steel")}
              </g>
            );
          })}
        </g>
      ))}
      {repeat(7, i => block(plan(418, 285+i*18, 31, 12, 1.5), 12, 16, "steel"))}
    </g>
  );
}

function cooler() {
  return (
    <g>
      {block(cpu, 28, 6, "gold")}
      {block(cpu, 34, 5, "steel")}
      {repeat(19, i => block(plan(196+i*4.76, 300, 2.25, 94, .6), 39, 49, "nickel", .35))}
      {[304, 382].map(y => <g key={y}>
        {block(plan(193, y, 94, 8, 1), 88, 3, "graphite")}
        {top(199, y + 4, 91, <g><circle r="2" fill="silver" /><circle cx="82" r="2" fill="silver" /></g>)}
      </g>)}
    </g>
  );
}

function drivePair() {
  return repeat(2, i => {
    const x = 36 + i * 211;
    const drive = plan(x, 429, 188, 90, 4);
    return (
      <g>
        {block(drive, 12, 28, "steel")}
        {groove(drive, 40)}
        {fasteners(drive, 40, 6)}
        {block(plan(x+12, 436, 164, 73, 3), 40, 7, "graphite")}
        {top(x + 21, 446, 47, <g>
          <rect width="57" height="42" fill="#dad7e2" rx="1" />
          {repeat(17, n => <rect x={4+n*2.8} y="6" width={n%4 ? 1 : 2.2} height="16" fill="#191924" />)}
          {repeat(3, n => <rect x="4" y={27+n*4} width={n===2 ? 24 : 48} height="1.3" fill="#555166" />)}
          {repeat(17, n => <rect x={68+n*4.6} width="2.3" height="52" rx="1" fill="#171623" />)}
        </g>)}
        {block(plan(x+20, 511, 147, 7, 1), 40, 6, "nickel")}
      </g>
    );
  });
}

function fascia() {
  return (
    <g>
      {block(plan(471, 8, 9, 538, 1), 7, 57, "graphite")}
      {block(plan(480, 20, 4, 517, .5), 19, 27, "steel")}
      {side(484, 532, 43, <g>
        {repeat(9, n => <rect x={7+n*57} y="6" width="34" height="8" fill="#343442" rx="4" />)}
      </g>)}
      {block(plan(-15, 548, 510, 13, 3), 0, 130, "graphite")}
      {block(plan(9, 538, 462, 10, .8), 7, 121, "steel")}
      {repeat(5, i => {
        const x = 23 + 87*i;
        return (
          <g>
            {block(plan(x, 561, 84, 6, 1), 8, 114, "black")}
            {front(x + 4, 567, 117, <g>
              <Grille w={76} h={104} pitch={5.1} />
              <rect x="18" y="94" width="40" height="7" rx="2" fill="#16151e" stroke="#716e82" />
            </g>)}
          </g>
        );
      })}
      {[-3, 482].map(x => (
        <g key={x}>
          {front(x, 561, 112, <g>
            <circle r="3" fill="#b1aebc" /><circle cy="95" r="3" fill="#b1aebc" />
          </g>)}
          {[24, 96].map(z => <g key={z}>{block(plan(x-6, 561, 12, 24, 2), z, 10, "steel")}</g>)}
          {block(plan(x-6, 585, 12, 9, 4), 24, 82, "nickel")}
          {block(plan(x-6, 594, 12, 2, .8), 34, 62, "graphite")}
        </g>
      ))}
      {front(459, 561, 119, light(0, 0, 18, 2.8))}
      {front(466, 561, 96, <g>
        <circle r="5.4" fill="#21202b" stroke="#b9b4c9" strokeWidth=".85" />
        <path d="M0-3v3M-2-2a3 3 0 1 0 4 0" stroke="#dcd8e9" fill="none" />
      </g>)}
    </g>
  );
}

export function drawServer(): Drawing {
  return {
    camera, center: [240, 290, 135],
    layers: [
      { part: 0, move: [0, 0, 0], art: tray() },
      { part: 1, move: [0, 0, 146], art: gpuBank() },
      { part: 0, move: [0, 0, 0], art: supplies() },
      { part: 2, move: [0, 0, 0], art: processor() },
      { part: 2, move: [0, 0, 102], art: cooler() },
      { part: 3, move: [0, 0, 131], art: drivePair() },
      { part: 0, move: [0, 0, 0], art: fascia() },
    ],
  };
}
