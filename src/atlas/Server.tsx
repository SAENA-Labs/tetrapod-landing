import { boxCorners, fitProjection, haloOf } from "./anatomy/iso-kit";
import { Grille, H, MiniBoxFront, W, plan, repeat, tools, type Drawing } from "./drawing";

// Illustrative coordinates. The slots and banks follow the same layout as the
// interactive model, with extra space for the vertical movement of the parts.
const pan = plan(0, 0, 480, 560, 5);
const camera = fitProjection(
  [...boxCorners(plan(-16, 0, 512, 590), -5, 133), ...boxCorners(plan(20, 16, 443, 260), 15, 278)],
  W, H, { pad: 27, azimuth: 53, elevation: 24 },
);
const { block, disc, groove, seam, top, front, side, fasteners, light, trace } = tools(camera);
const board = plan(12, 11, 454, 527, 3);
const cpu = plan(323, 101, 84, 86, 3);
const slot = (i: number) => 51 + i * 59;
const bay = (i: number) => 21 + i * 112;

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
        const x = slot(i);
        return (
          <g>
            {repeat(7, n => trace([[x + 5, 132 + 5*n], [x+11+3*n, 132+5*n], [x+27+3*n, 148+5*n], [x+27+3*n, 264]], 12))}
            {block(plan(x-6, 40, 12, 132, 1), 12, 9, "black")}
            {top(x-1.5, 43, 21, <path d="M0 0h3v13H0zM0 16h3v111H0z" fill="#d4ab76" />)}
            {block(plan(x-6, 169, 12, 8, 1), 12, 15, "steel")}
          </g>
        );
      })}
      {repeat(5, i => <g>
        {block(plan(265 + i*39, 14, 34, 30, 2), 12, 31, "steel")}
        {block(plan(48 + i*50, 280, 36, 37, 3), 12, 7, "black")}
        {repeat(4, n => trace([[263+i*36+n*4, 198], [263+i*36+n*4, 250], [244+i*36+n*4, 269]], 12))}
      </g>)}
      {disc(422, 285, 18, 12, 6, "black")}
      {disc(422, 285, 15, 18, 3, "nickel")}
      {top(422,285,21,<path d="M-7 0H7M0-7V7" stroke="#8f8c9d" strokeWidth="1.6" />)}
    </g>
  );
}

function gpuBank() {
  return repeat(4, i => {
    const x = slot(i);
    const back = plan(x-25, 18, 24, 250, 3);
    const shell = plan(x+1, 18, 25, 250, 2.5);
    return (
      <g>
        {block(plan(x-25, 10, 51, 6, 1), 24, 100, "steel")}
        {block(plan(x-1, 44, 3, 12), 21, 9, "gold")}
        {block(plan(x-1, 60, 3, 108), 21, 9, "gold")}
        {block(back, 30, 92, "graphite", 1.1)}
        {seam(back, 42)}
        {groove(back, 122, 3)}
        {fasteners(back, 122, 6, 1.5)}
        {top(x-22, 38, 122, <g>
          {repeat(14, j => <path d="M0 0l5-5h12" transform={`translate(0 ${j*14})`} stroke="#9f9eae" strokeWidth=".69" fill="none" />)}
          <rect y="194" width="18" height="18" rx="2" fill="#16161e" stroke="#777482" strokeWidth=".6" />
          {repeat(6, j => <rect x={2+j%3*5} y={196+Math.floor(j/3)*7} width="3.6" height="5.6" fill="#8e8c9f" />)}
        </g>)}
        {block(plan(x-1, 18, 2, 250), 30, 92, "board")}
        {block(shell, 30, 92, "gold", 1.35)}
        {top(x+2, 21, 122, <g>
          <rect width="23" height="244" fill="#ceab77" rx="1.1" />
          {repeat(73, j =>
            <path transform={`translate(0 ${2+j*3.3})`} d="M1 0H22M1 1H22" stroke={j%4 ? "#ffe8b4" : "#fff3d5"} strokeWidth=".64" />)}
          <path d="M1 1V243M22 1V243" stroke="#8d683f" strokeWidth=".85" />
        </g>)}
        {side(x+26, 265, 120, <g>
          <rect width="244" height="88" rx="2" fill="#d9b985" stroke="#ffedc5" />
          <path d="M3 5H241M3 6H241" stroke="#f5d9aa" />
          <path d="M3 84H241" stroke="#947044" />
        </g>)}
        {front(x+2, 268, 119, <g>
          <rect width="22" height="86" rx="1" fill="#33271d" stroke="#ffe3a4" strokeWidth="1.4" />
          {repeat(27, j => <rect x="1" y={2+j*3.1} width="20" height="1.28" fill="#cb9f62" />)}
        </g>)}
      </g>
    );
  });
}

function memory(x: number) {
  return repeat(4, i => {
    const p = x + i*9;
    return (
      <g>
        {block(plan(p, 62, 7, 164, 1), 12, 8, "black")}
        {block(plan(p+2, 66, 3, 156), 20, 35, "board")}
        {top(p+2,66,55,<rect width="3" height="156" fill="#6abd83"/>)}
        {side(p+5, 222, 55, <g>
          <rect width="156" height="35" fill="#156140" stroke="#89bf92" strokeWidth=".77" />
          {repeat(10, j => <g transform={`translate(${4+j*13.4+(j>4 ? 15 : 0)} 3)`}>
            <rect width="11.7" height="12.7" rx=".7" fill="#151d23" stroke="#529073" strokeWidth=".6" />
            <rect y="14.4" width="11.7" height="12.7" rx=".7" fill="#151d23" stroke="#529073" strokeWidth=".6" />
            <rect y="28.8" width="10.2" height=".95" fill="#d3bc70" />
          </g>)}
          <rect x="71" y="12" width="13" height="16" fill="#152220" stroke="#b2b39a" strokeWidth=".7" />
        </g>)}
        {block(plan(p, 222, 7, 5, 1), 12, 14, "graphite")}
      </g>
    );
  });
}

function processor() {
  return (
    <g>
      {memory(264)}
      {block(cpu, 12, 7, "black")}
      {fasteners(cpu, 19, 5)}
      {block(plan(331, 109, 68, 70, 2), 19, 3, "board")}
      {block(plan(335, 113, 60, 62, 3), 22, 6, "nickel")}
      {groove(plan(335, 113, 60, 62, 3), 28, 2)}
      {repeat(11, i => block(plan(309+i*10, 228, 8, 15, 1), 12, 13, "steel"))}
      {memory(432)}
    </g>
  );
}

function axialFan(x: number, y: number, z: number, size: number) {
  return (
    <g>
      {block(plan(x, y, size, 13, 3), z-size, size, "black", 1)}
      {front(x,y+13,z,<g transform={`scale(${size/100})`}>
        <rect x="1" y="1" width="98" height="98" rx="7" fill="#24242b" stroke="#474751" strokeWidth="1.6" />
        <circle cx="50" cy="50" r="46.5" fill="#0a0a11" stroke="#464751" strokeWidth="2.6" />
        {repeat(5, i => <g transform={`rotate(${i*72} 50 50)`}>
          <path d="M42 42Q25 10 61 7Q82 9 86 24Q64 17 57 47Z" fill="#33343d" stroke="#636571" strokeWidth=".7" />
          <path d="M50 39Q54 15 76 19Q58 18 52 42Z" fill="#50515b" />
        </g>)}
        <circle cx="50" cy="50" r="15.4" fill="#2d2f37" stroke="#878795" strokeWidth=".9" />
        <circle cx="50" cy="50" r="10" fill="#22232a" />
        {repeat(4, i => <circle cx={i%2 ? 93 : 7} cy={i<2 ? 7 : 93} r="2.6" fill="#adadb9" stroke="#11121a" strokeWidth="1.9" />)}
      </g>)}
    </g>
  );
}

function cooler() {
  return (
    <g>
      {block(plan(331, 113, 68, 62, 3), 28, 6, "gold")}
      {block(plan(330, 112, 70, 64, 3), 34, 5, "steel")}
      {repeat(7, j => front(365, 113+j*10, 87, <g fill="none" strokeLinecap="round">
        <path d="M-43 0V30Q-43 53-20 53H20Q43 53 43 30V0" stroke="#78371d" strokeWidth="5.5" />
        <path d="M-43 0V30Q-43 53-20 53H20Q43 53 43 30V0" stroke="#db8450" strokeWidth="3.9" />
        <path d="M-42 0V30Q-42 51-20 51H20Q42 51 42 30V0" stroke="#ffd2ae" strokeWidth="1.1" />
      </g>))}
      {block(plan(311, 103, 108, 82, 2), 49, 71, "nickel")}
      {side(419,185,120,<g>
        <rect width="82" height="71" fill="#545462" />
        {repeat(30, i => <path d={`M0 ${i*2.35}h82`} stroke="#d3d2dc" strokeWidth="1.35" />)}
      </g>)}
      {top(315,106,120,<g>
        <rect width="100" height="76" rx="4" stroke="#90909d" fill="#dfdfea" />
        {repeat(8, i => <path d={`M${27+i*6.5} 6v64`} stroke="#b2b2bd" strokeWidth=".75" />)}
        {repeat(14, i => <g transform={`translate(${i%2 ? 93 : 7} ${7+Math.floor(i/2)*10.2})`}>
          <circle r="4.15" fill="#a65029" stroke="#74391d" strokeWidth=".62" />
          <circle cx=".3" cy="-.72" r="3.08" fill="#e79a64" />
          <circle cx="-.3" cy="-1" r="1.57" fill="#ffd0a3" />
        </g>)}
      </g>)}
    </g>
  );
}

function supplies() {
  return repeat(2, i => {
    const x = bay(i+2);
    const unit = plan(x, 412, 101, 117, 3);
    return (
      <g>
        {block(unit, 12, 61, "steel", 1.2)}
        {seam(unit, 57)}
        {groove(unit, 73, 3)}
        {fasteners(unit, 73, 6)}
        {top(x+12, 428, 73, <g>
          <rect width="77" height="62" fill="#20202d" stroke="#d4d4e2" rx="2" />
          {repeat(17, n => <rect x="2" y={2+n*3.55} width="73" height="1.8" fill="#9897a8" />)}
          <rect x="18" y="71" width="41" height="8" fill="#353443" rx="2" />
        </g>)}
        {front(x+7, 529, 67, <Grille w={87} h={47} pitch={6} />)}
      </g>
    );
  });
}

function drivePair() {
  return repeat(2, i => {
    const x = bay(i);
    const drive = plan(x, 412, 101, 117, 4);
    return (
      <g>
        {block(drive, 12, 57, "steel")}
        {groove(drive, 69)}
        {fasteners(drive, 69, 6)}
        {block(plan(x+10, 422, 81, 96, 3), 69, 5, "graphite")}
        {top(x+14, 426, 74, <g>
          {repeat(18, n => <rect x={n*4.1} width="2.6" height="87" rx="1" fill="#191924" />)}
          <rect x="7" y="31" width="61" height="25" fill="#dad7e2" rx="1" />
          {repeat(18, n => <rect x={11+n*2.8} y="34" width={n%4 ? 1 : 2.2} height="13" fill="#191924" />)}
          <rect x="11" y="50" width="31" height="1.42" fill="#555166" />
        </g>)}
        {front(x+4,529,66,repeat(3, n => <g transform={`translate(0 ${n*17})`}>
          <rect width="93" height="15" fill="#282836" stroke="#686978" rx="1" />
          <rect x="18" y="3" width="57" height="9" fill="#13131d" rx="2" />
          {light(6, 5, 3, 2)}
        </g>))}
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
      {block(plan(16, 561, 448, 6, 2), 7, 112, "nickel")}
      {front(16, 567, 119, <MiniBoxFront w={448} h={112} />)}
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
    </g>
  );
}

export function drawServer(): Drawing {
  return {
    camera, center: [240, 290, 135],
    layers: [
      { part: 0, move: [0, 0, 0], art: tray() },
      { part: 1, move: [0, 0, 146], art: gpuBank() },
      { part: 2, move: [0, 0, 0], art: processor() },
      { part: 2, move: [0, -49, 126], art: axialFan(311, 89, 122, 108) },
      { part: 2, move: [0, 0, 102], art: cooler() },
      { part: 2, move: [0, 62, 96], art: axialFan(311, 186, 122, 108) },
      { part: 0, move: [0, 0, 0], art: repeat(4, i => axialFan(bay(i), 362, 113, 101)) },
      { part: 0, move: [0, 0, 0], art: supplies() },
      { part: 3, move: [0, 0, 131], art: drivePair() },
      { part: 0, move: [0, 0, 0], art: fascia() },
    ],
  };
}
