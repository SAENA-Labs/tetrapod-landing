import { boxCorners, fitProjection, haloOf } from "./anatomy/iso-kit";
import { H, W, plan, repeat, tools, type Drawing } from "./drawing";

// A planar teaching cross-section with insulation between upper metal lines
// omitted for visibility. The two rows share gates and drains, never sources.
const bulk = plan(0, 0, 400, 210, 3);
const camera = fitProjection(boxCorners(bulk, -4, 192), W, H,
  { pad: 35, azimuth: 65, elevation: 35 });
const { block, top, front, groove, seam } = tools(camera);
const rows = [53, 157];

function substrate() {
  return (
    <g>
      <path data-halo="" d={haloOf(bulk, -5, 2, camera)} />
      {block(bulk, 0, 17, "steel")}
      {seam(bulk, 5)}
      {rows.map((y, i) =>
        <g key={i}>
          {block(plan(0, y-52, 400, 104, 1), 17, 9, i ? "glass" : "graphite")}
          {block(plan(0, y-52, 400, 16, 1), 26, 10, "steel")}
          {[0, 311].map(x => <g key={x}>
            {block(plan(x, y-36, 89, 88, 1), 26, 10, "steel")}
            {groove(plan(x, y-36, 89, 88, 1), 36, 5)}
          </g>)}
          {block(plan(89, y-36, 222, 12), 26, 10, "nickel")}
          {block(plan(89, y+24, 222, 28), 26, 10, "nickel")}
          <g data-path={i ? "n" : "p"}>
            {[89, 230].map(x => <g key={x}>
              {block(plan(x, y-24, 81, 48), 26, 10, "glass")}
              {groove(plan(x, y-24, 81, 48), 36, 2)}
              {top(x+4, y-19, 36, repeat(8, j => repeat(5, k =>
                <path transform={'translate(' + (j*9.2+4) + ' ' + (k*8+3) + ')'}
                  d={i ? "M-1.5 0h3" : "M-1.5 0h3M0-1.5v3"} stroke="#faf7ff" strokeWidth=".8" />)))}
            </g>)}
            {block(plan(170, y-24, 60, 48), 26, 10, "board")}
            {top(170, y-24, 36, <rect width="60" height="48" data-channel="" />)}
          </g>
        </g>
      )}
      {front(12, 209, 15, <g>
        <rect width="376" height="10" rx="1.5" fill="#484654" />
        {repeat(38, i => <circle cx={4+i*9.9} cy="5" r="1" fill="#bbb4d2" />)}
      </g>)}
    </g>
  );
}

function gates() {
  return rows.map(y => <g key={y} data-path="in">
    {block(plan(169, y - 26, 62, 52, 1), 36, 2, "nickel")}
    {block(plan(174, y - 26, 52, 52, 1), 38, 16, "graphite")}
    {[169, 226].map(x => <g key={x}>{block(plan(x, y - 26, 5, 52, 1), 38, 13, "steel")}</g>)}
    {groove(plan(174, y-26, 52, 52), 54, 3)}
    {top(181, y-17, 54, repeat(7, i =>
      <rect y={i*5} width="38" height="2.5" rx="1" fill="#a898c8" />))}
  </g>);
}

function plugs() {
  return rows.map((y, i) => (
    <g key={y}>
      {[130, 200, 270].map((x, j) => {
        const z = j===1 ? 54 : 36;
        return (
          <g key={x} data-path={j===1 ? "in" : i ? "n" : "p"}>
            {block(plan(x-14, y-15, 28, 30, 2), z, 2, "steel")}
            {repeat(2, k => repeat(2, n =>
              block(plan(x-11+13*n, y-12+14*k, 9, 10, 1), z+2, 64-z-2, "gold")))}
            {block(plan(x-14, y-15, 28, 30, 2), 64, 4, "nickel")}
          </g>
        );
      })}
    </g>
  ));
}

function metal() {
  return (
    <g>
      {rows.map((y, i) =>
        <g key={y} data-path={i ? "n" : "p"}>
          {block(plan(15, y-15, 129, 30, 2), 68, 9, "gold")}
          {top(15, y, 77, <path data-wire="" d="M0 0H115" strokeWidth="3.2" />)}
        </g>)}
      <g data-path="in">
        {block(plan(186, 6, 28, 194, 2), 68, 9, "gold")}
        {top(200, 6, 77, <path data-wire="" d="M0 0V194" strokeWidth="3.2" />)}
      </g>
      <g data-path="out">
        {block(plan(256, 38, 28, 134, 2), 68, 9, "gold")}
        {block(plan(284, 90, 100, 30, 1), 68, 9, "gold")}
        {top(270, 53, 77, <path data-wire="" d="M0 0V104M0 52H114" strokeWidth="3.2" />)}
      </g>
      {[[28, 53], [28, 157], [200, 20], [369, 105]].map(([x,y],i) => (
        <g key={i} data-path={["p", "n", "in", "out"][i]}>
          {block(plan(x-11, y-10, 22, 20, 2), 77, 3, "nickel")}
          {top(x, y, 80, <g>
            <rect x="-7" y="-6" width="14" height="12" rx="1.3" data-contact="" />
            <circle r="2.4" fill="#fef7ed" />
          </g>)}
        </g>
      ))}
    </g>
  );
}

export function drawCMOS(): Drawing {
  return {
    camera, center: [200, 105, 80],
    layers: [
      { part: 0, move: [0, 0, 0], art: substrate() },
      { part: 1, move: [0, 0, 32], art: gates() },
      { part: 2, move: [0, 0, 67], art: plugs() },
      { part: 3, move: [0, 0, 109], art: metal() },
    ],
  };
}
