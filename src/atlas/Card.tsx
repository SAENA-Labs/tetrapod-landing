import { boxCorners, fitProjection, haloOf } from "./anatomy/iso-kit";
import { H, W, plan, repeat, tools, type Drawing } from "./drawing";

// A camera just past 90 degrees reveals the left bracket and the PCIe key.
// The board lies flat for inspection, with its rear edge away from the reader.
const pcb = plan(12, 0, 426, 154, 4);
const laminate = plan(166, 24, 108, 106, 3);
const die = plan(184, 43, 72, 68, 1);
const plate = plan(174, 32, 92, 90, 3);
const base = plan(17, 2, 416, 150, 4);
const camera = fitProjection(
  [...boxCorners(plan(-14, 0, 452, 185), -5, 69), ...boxCorners(base, 27, 267)],
  W, H, { pad: 32, azimuth: 112, elevation: 27 },
);
const { block, disc, groove, seam, top, side, light, fasteners, trace, depth } = tools(camera);

function board() {
  return (
    <g>
      <path data-halo="" d={haloOf(pcb, -11, 5, camera)} />
      {block(pcb, -3, 6, "board")}
      {seam(pcb, -1.5)}
      {groove(pcb, 3)}
      {fasteners(pcb, 3, 7)}
      {[36, 72].map((x, i) => (
        <g key={x}>
          {block(plan(x, 154, i ? 112 : 31, 15, 1.3), -3, 6, "board")}
          {top(x+2, 154, 3, repeat(i ? 50 : 13, n =>
            <rect x={n*2.17} width="1.66" height={n%15 ? 14 : 12} rx=".4" fill="#ecbd74" stroke="#ffdea2" strokeWidth=".2" />))}
        </g>
      ))}
      {block(plan(184, 154, 14, 8, 1), -3, 6, "board")}
      {repeat(32, i => {
        const x = 82 + i*3;
        return trace([[x, 151], [x, 139], [x+32, 107], [x+70, 107]], 3, i===4 || i===19);
      })}
      {repeat(21, i => {
        const y = 34+i*4.5;
        return <g>
          {trace([[229, y], [279, y], [299, y-19], [378, y-19]], 3, i===13)}
          {trace([[180, y], [146, y], [128, y-18], [61, y-18]], 3)}
        </g>;
      })}
      {top(169, 27, 3, <g>
        <rect width="102" height="100" fill="#393149" stroke="#d4b984" />
        {repeat(15, i => repeat(15, j => <circle cx={2+i*7} cy={2+j*6.8} r="1.85" fill="#dab77a" />))}
      </g>)}
      {depth([[400, 14], [400, 80]], (x, y) => <g>
        {block(plan(x, y, 38, 55, 1.7), 3, 16, "black")}
        {top(x + 5, y+5, 19, repeat(2, i => repeat(4, j =>
          <rect x={i*13} y={j*12} width="10" height="9" fill="#0d0e16" stroke="#726f80" strokeWidth=".7" />)))}
      </g>)}
      {[347, 309, 100, 58].map((x, n) =>
        <g key={x}>
          {repeat(5, i => <g>
            {block(plan(x, 12+i*27, 22, 18, 1.5), 3, n%2 ? 4 : 10, n%2 ? "black" : "graphite")}
            {top(x+3, 14+i*27, n%2 ? 7 : 13, <g>
              <circle r=".8" fill="#eae6ff" />
              {repeat(5, k => <rect x={3+k*2.6} y="12" width="1.4" height="1.5" fill="#c7bfcf" />)}
            </g>)}
          </g>)}
        </g>)}
      {repeat(7, i => <g>
        {disc(385, 19+i*19, 6.6, 3, 12, "nickel")}
        {top(385, 19+i*19, 15, <path d="M-3 0h6M0-3v6" stroke="#5d5864" strokeWidth="1" />)}
      </g>)}
      {[150, 287].map(x => <g key={x}>
        {repeat(10, i => top(x, 26+i*11, 3, <g>
          <rect width="8" height="5" fill="#e5d9c0" rx=".4" />
          <rect x="2" width="4" height="5" fill="#797483" />
        </g>))}
      </g>)}
      {depth([[27,15],[27,137],[418,145],[418,6]], (x,y) =>
        <g>{disc(x,y,5,3,21,"steel")}{top(x,y,24,<circle r="2.4" fill="#171522" />)}</g>)}
    </g>
  );
}

function bracket() {
  return (
    <g>
      {block(plan(7, -2, 5, 158, 1.2), -6, 75, "nickel")}
      {block(plan(-12, -2, 19, 5, 1), -6, 75, "nickel")}
      {block(plan(7, 156, 5, 28, 1), 2, 39, "steel")}
      {side(7, 142, 64, <g>
        {repeat(6, i => repeat(6, j =>
          <rect x={j*22+i%2*5} y={i*10.2} width="15" height="6.2" rx="3.1" fill="#373644" stroke="#fbfaff" strokeWidth=".75" />))}
      </g>)}
      {top(-8, -1, 69, <rect width="10" height="2.7" fill="#424151" rx="1.2" />)}
    </g>
  );
}

function carrier() {
  return (
    <g>
      {block(plan(169, 27, 102, 100, 1), 3, 3, "gold")}
      {block(laminate, 6, 4, "board")}
      {groove(laminate, 10, 1.8)}
      {repeat(16, i => <g>
        {trace([[174, 52+i*3.4], [182, 52+i*3.4], [190, 60+i*3.4]], 10)}
        {trace([[265, 46+i*3.4], [257, 46+i*3.4], [249, 54+i*3.4]], 10)}
      </g>)}
      {repeat(12, i => <g>
        {[29, 119].map(y => <g key={y}>{block(plan(176+7.5*i, y, 4.8, 6, .5), 10, 2.4, "gold", .2)}</g>)}
      </g>)}
      {top(185, 44, 10, <g>
        <rect width="70" height="66" fill="#423855" />
        {repeat(12, i => repeat(10, n =>
          <rect x={1+5.9*i} y={1+6.7*n} width="3.2" height="3.2" rx=".5" fill="#d4b172" />))}
      </g>)}
    </g>
  );
}

function silicon() {
  return (
    <g>
      {block(die, 10, 6, "glass")}
      {groove(die, 16, 1)}
      {top(186, 45, 16, <g>
        {repeat(6, i => repeat(4, n => <g>
          <rect x={i*11.5} y={n*16.25} width="10.2" height="14.8" fill={i===2 || i===3 ? "#bd9cff" : "#716996"} stroke="#f6d7a3" strokeWidth=".42" />
          {repeat(6, j => <rect x={i*11.5+.9} y={n*16.25+1+j*2.2} width="8.4" height="1" fill="#35304d" />)}
        </g>))}
      </g>)}
    </g>
  );
}

function radiator() {
  return (
    <g>
      {block(base, 24, 6, "black")}
      {block(plan(17, 2, 416, 3, 1), 30, 37, "nickel")}
      {repeat(18, i => {
        const blade = plan(21, 9+i*7.87, 408, 2.4, .7);
        return <g>
          {block(blade, 30, 36, "graphite", .46)}
          {i===5 && top(22, blade.y+.4, 66, light(0, 0, 406, 1.6))}
        </g>;
      })}
      {block(plan(17, 5, 4, 144, 1), 30, 37, "steel")}
      {block(plan(429, 5, 4, 144, 1), 30, 37, "steel")}
      {block(plan(17, 149, 416, 3, 1), 30, 37, "nickel")}
    </g>
  );
}

export function drawCard(): Drawing {
  return {
    camera, center: [220, 78, 128],
    layers: [
      { part: 0, move: [0, 0, 0], art: board() },
      { part: 1, move: [0, 0, 61], art: carrier() },
      { part: 2, move: [0, 0, 106], art: silicon() },
      { part: 1, move: [0, 0, 155], art: <g>
        {block(plan(184, 43, 72, 68, 1), 16, 2, "graphite")}
        {block(plate, 18, 6, "nickel")}
        {groove(plate, 24)}
      </g> },
      { part: 3, move: [0, 0, 197], art: radiator() },
      { part: 0, move: [0, 0, 0], art: bracket() },
    ],
  };
}
