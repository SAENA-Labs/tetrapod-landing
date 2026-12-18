import { Fragment, useId, type ReactNode } from "react";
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
