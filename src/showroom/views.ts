export const positions = [
  {
    key: "studio", yaw: 26, pitch: 17, lift: 0,
    en: "Three-quarter view", ko: "외관",
  },
  {
    key: "front", yaw: 0, pitch: 1, lift: 0,
    en: "Front", ko: "정면",
  },
  {
    key: "left", yaw: -40, pitch: 24, lift: 0,
    en: "Left side", ko: "왼쪽",
  },
  {
    key: "detail", yaw: 18, pitch: 48, lift: 1,
    en: "Four GPU modules", ko: "GPU 네 장",
  },
  {
    key: "installed", yaw: -16, pitch: 5, lift: 0,
    en: "In a server rack", ko: "랙 설치 예시",
  },
];

export const photo = (i: number) => "/photography/server-" + positions[i].key + ".webp";

export type Shot = {
  yaw: number;
  pitch: number;
  lift: number;
  turning: boolean;
  dragging: boolean;
  frame: number | null;
};
export const initialShot = (): Shot => ({
  yaw: positions[0].yaw, pitch: positions[0].pitch, lift: 0,
  turning: true, dragging: false, frame: null,
});
