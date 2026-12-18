export type Inspect = "inside" | "gpu" | "cooling" | "memory" | "io";
type Vector = [number,number,number];
type Preset = {
  key: Inspect;
  en: string;
  ko: string;
  title: { en:string; ko:string };
  center: Vector;
  half: Vector;
  yaw: number;
  pitch: number;
  orbit: number;
  minimum: number;
  maximum: number;
};

// The volume is the feature the lens must retain, not the chassis around
// it. Positions are in the same local axes as the removable components.
export const views: Preset[] = [
  {
    key: "inside", en: "Inside", ko: "전체",
    title: { en:"Open chassis", ko:"내부 구성" },
    center: [0,.045,-1.10], half: [1.77,.47,1.38],
    yaw: -7, pitch: 48, orbit: 68, minimum: 38, maximum: 83,
  },
  {
    key: "gpu", en:"GPU", ko:"GPU",
    title: { en:"GPU · Gold heatsink", ko:"GPU · 금색 방열판" },
    center: [-.095,1.12,-1.30], half: [.225,.463,1.35],
    yaw: 116, pitch: 16, orbit: 53, minimum: 6, maximum: 55,
  },
  {
    key: "cooling", en:"Cooling", ko:"냉각",
    title: { en:"CPU · Dual fans", ko:"CPU · 듀얼 팬" },
    center: [.955,.066,-1.18], half: [.475,.492,.433],
    yaw: 20, pitch: 26, orbit: 56, minimum: 24, maximum: 77,
  },
  {
    key: "memory", en:"DDR5", ko:"DDR5",
    title: { en:"DDR5 · Contacts", ko:"DDR5 · 접점" },
    center: [1.654,1.022,-1.28], half: [.037,.207,.749],
    yaw: 72, pitch: 13, orbit: 39, minimum: 4, maximum: 52,
  },
  {
    key: "io", en:"Rear I/O", ko:"후면 단자",
    title: { en:"Rear connectors", ko:"후면 입출력 단자" },
    center: [.955,-.175,-2.67], half: [.755,.245,.055],
    yaw: 175, pitch: 4, orbit: 41, minimum: 0, maximum: 22,
  },
];

export function inspection(key:Inspect | null) {
  return views.find(view=>view.key===key);
}

// Signed distance to the closest equivalent angle across the rear seam.
export const arc = (angle: number) => ((angle%360 + 540)%360)-180;

type Position = { key:string; en:string; ko:string; yaw:number; pitch:number; inspect?:Inspect };
export const positions: Position[] = [
  { key: "studio", yaw: 26, pitch: 17, en: "Three-quarter view", ko: "외관" },
  { key: "front", yaw: 0, pitch: 1, en: "Front · Power and I/O", ko: "전면 전원과 단자" },
  { key: "left", yaw: -40, pitch: 24, en: "Left side", ko: "왼쪽" },
  { key: "detail", yaw: -7, pitch: 48, inspect: "inside", en: "Inside the server", ko: "서버 내부" },
  { key: "cooling", yaw: 20, pitch: 26, inspect: "cooling", en: "CPU cooler and memory", ko: "CPU 냉각기와 메모리" },
  { key: "card", yaw: 116, pitch: 16, inspect: "gpu", en: "GPU and gold heatsink", ko: "GPU와 금색 방열판" },
  { key: "memory", yaw: 72, pitch: 13, inspect: "memory", en: "DDR5 memory", ko: "DDR5 메모리" },
  { key: "io", yaw: 175, pitch: 4, inspect: "io", en: "Rear I/O", ko: "후면 단자" },
  { key: "installed", yaw: -16, pitch: 5, en: "In a server rack", ko: "랙 설치 예시" },
];

export const photo = (i: number) => "/photography/server-" + positions[i].key + ".webp";

export type Shot = {
  yaw: number;
  pitch: number;
  inspect: Inspect | null;
  turning: boolean;
  dragging: boolean;
  frame: number | null;
};
export const initialShot = (): Shot => ({
  yaw: positions[0].yaw, pitch: positions[0].pitch, inspect: null,
  turning: true, dragging: false, frame: null,
});

