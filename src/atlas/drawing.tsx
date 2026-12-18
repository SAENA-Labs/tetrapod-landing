import { Fragment, useId, type ReactNode } from "react";
import { keyX, keyY, radius, silhouette, socketY, vents } from "../world/server/intakeProfile";
import { FaceText, Line, Solid } from "./anatomy/draw";
import {
  corners, cylinder, depthOf, insetPlan, onTop, planOutline, sideMatrix,
  sideSeam, slabOf, topMatrix, type Plan, type Plane, type Point3, type Projection,
} from "./anatomy/iso-kit";

export type Surface = "steel" | "graphite" | "black" | "nickel" | "board" | "gold" | "glass" | "violet";
export type Assembly = {
  part: number;
  move: Point3;
  art: ReactNode;
};
export type Drawing = {
  camera: Projection;
  layers: Assembly[];
  center: Point3;
};

export const W = 800;
export const H = 560;
export const plan = (x: number, y: number, w: number, d: number, r = 0): Plan => ({ x, y, w, d, r });
export const repeat = (n: number, render: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => <Fragment key={i}>{render(i)}</Fragment>);

// Each panel's grille is engraved in its own local face plane. A single
// pattern per grille keeps even fine honeycomb arrays economical to paint.
export function Grille({ w, h, pitch = 7 }: { w: number; h: number; pitch?: number }) {
  const id = useId();
  return (
    <g>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width={pitch} height={pitch * 1.732} viewBox="0 0 10 17.32">
          <rect width="10" height="17.32" fill="#494958" />
          {[[5, 0], [0, 8.66], [10, 8.66], [5, 17.32]].map(([x, y], i) =>
            <path key={i} transform={'translate(' + x + ' ' + y + ')'} d="M-4-2.3 0-4.6 4-2.3 4 2.3 0 4.6 -4 2.3Z" fill="#100f19" stroke="#827e90" strokeWidth=".32" />)}
        </pattern>
      </defs>
      <rect width={w} height={h} rx="2.5" fill={'url(#' + id + ')'} stroke="#a59fb3" strokeWidth=".75" />
    </g>
  );
}

// The drawing and 3D assembly use exactly the same vent coordinates.
// Rescale each impression uniformly for the shallower isometric front.
export function MiniBoxFront({w,h}:{w:number;h:number}) {
  const uid=useId();
  const sx=w/3.506, sy=h/1.36;
  const scale=Math.min(1,1.2*sy/sx);
  const impression=silhouette.map((p,i)=>
    (i===0 ? "M":p.length===2 ? "L":"Q")+p.join(" ")).join(" ")+"Z";
  return (
    <g transform={`translate(${w/2} ${h/2}) scale(${sx} ${-sy})`}>
      <defs>
        <linearGradient id={uid+"satin"} x1="0" y1="0" x2=".4" y2="1">
          <stop stopColor="#878795"/>
          <stop offset=".31" stopColor="#ceced6"/>
          <stop offset=".52" stopColor="#b0afbd"/>
          <stop offset="1" stopColor="#e0dfe5"/>
        </linearGradient>
        <g id={uid+"stamp"}>
          <path d={impression} stroke="#fff" strokeOpacity=".64" strokeWidth=".116" fill="#15151f"/>
          <path d={impression} fill="#14141f" stroke="#474754" strokeWidth=".035"/>
          <circle r=".219" cy="-.069" fill="#454453" stroke="#11111c" strokeWidth=".04"/>
        </g>
      </defs>
      <rect x="-1.753" y="-.68" width="3.506" height="1.36" rx=".04"
        fill={`url(#${uid}satin)`} stroke="#f1eef4" strokeWidth=".007"/>
      {vents.map(({x,y},i)=><use key={i} href={"#"+uid+"stamp"}
        transform={`translate(${x} ${y}) scale(${radius*scale} ${radius/scale})`}/>)}
      <g transform={`translate(${keyX} ${keyY}) scale(${sy/sx} 1)`}>
        <circle r=".12" fill="#2a2531" stroke="#f4effa" strokeWidth=".007"/>
        <circle r=".101" fill="#c4c1cd" stroke="#9956df" strokeWidth=".013"/>
        <path d="M0 .06V.005 M-.029 .031A.05 .05 0 1 1 .029 .031"
          fill="none" stroke="#21212f" strokeWidth=".011" strokeLinecap="round"/>
      </g>
      {[-1,1].map(sign=><circle key={sign} cx={keyX+.033*sign} cy=".021" r=".014"
        fill={sign<0?"#a553ed":"#f6f5fc"} stroke="#353044" strokeWidth=".007"/>)}
      <rect x={keyX-.109} y={socketY-.042} width=".218" height=".084" rx=".038"
        fill="#171721" stroke="#edeaf5" strokeWidth=".009"/>
      <rect x={keyX-.072} y={socketY-.008} width=".144" height=".016" rx=".007" fill="#92919b"/>
    </g>
  );
}

export function tools(P: Projection) {
  function block(b: Plan, z: number, h: number, finish: Surface, bevel = .65) {
    return <g data-finish={finish}><Solid paths={slabOf(b, z, h, P, 4, bevel)} crease="mid" /></g>;
  }

  function disc(x: number, y: number, r: number, z: number, h: number, finish: Surface) {
    return <g data-finish={finish}><Solid paths={cylinder(x, y, r, z, h, P, 20, .38)} crease="mid" /></g>;
  }

  function groove(b: Plan, z: number, inset = 3) {
    return <Line d={planOutline(insetPlan(b, inset), z, P, 4)} tone="lo" />;
  }

  function seam(b: Plan, z: number) {
    return <Line d={sideSeam(b, z, P, 4)} tone="lo" />;
  }

  function top(x: number, y: number, z: number, content: ReactNode) {
    return <g transform={topMatrix([x, y], z, P)}>{content}</g>;
  }

  function front(x: number, y: number, z: number, content: ReactNode) {
    return <g transform={sideMatrix([x, y], z, P, "left")}>{content}</g>;
  }

  function side(x: number, y: number, z: number, content: ReactNode) {
    return <g transform={sideMatrix([x, y], z, P, "right")}>{content}</g>;
  }

  function fasteners(b: Plan, z: number, inset = 5, radius = 2.2) {
    return corners(b, inset).map(([x, y], i) => (
      <g key={i} transform={topMatrix([x, y], z, P)}>
        <circle r={radius + .6} fill="#777486" stroke="#191926" strokeWidth=".6" />
        <circle r={radius} fill="#d6d4e4" stroke="#fff" strokeWidth=".35" />
        <path d="M-1.1 0h2.2M0-1.1v2.2" stroke="#22202d" strokeWidth=".72" transform={i % 2 ? "rotate(25)" : undefined} />
      </g>
    ));
  }

  function light(x: number, y: number, w: number, h: number) {
    return <rect x={x} y={y} width={w} height={h} rx={Math.min(w,h) / 2} data-led="" />;
  }

  function stamp(a: Plane, z: number, size: number) {
    return <FaceText transform={topMatrix(a, z, P)} size={size} anchor="middle" tone="hi">TETRAPOD</FaceText>;
  }

  function trace(points: Plane[], z: number, active = false) {
    return (
      <g data-trace={active ? "signal" : "trace"}>
        <path d={onTop(points, z, P)} fill="none" stroke="currentColor" strokeWidth={active ? 1.3 : .85} />
        {[points[0], points[points.length - 1]].map(([x, y], i) =>
          <circle key={i} transform={topMatrix([x, y], z, P)} r="1.32" stroke="currentColor" strokeWidth=".8" fill="#282334" />)}
      </g>
    );
  }

  function depth(specs: Plane[], render: (x: number, y: number) => ReactNode) {
    return [...specs]
      .sort(([x, y], [u, v]) => depthOf([x, y, 0], P) - depthOf([u, v, 0], P))
      .map(([x, y], i) => <Fragment key={i}>{render(x, y)}</Fragment>);
  }

  return { block, disc, groove, seam, top, front, side, fasteners, light, stamp, trace, depth };
}
