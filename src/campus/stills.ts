import { curve } from "../ui/motion";
import type { Locale } from "../ui/catalog";
import { makeAxScreen } from "./screen";

// The photographs are independent compositions. Hold each camera still
// and blend adjacent frames over a short, reversible interval.
const frames: [number, string][] = [
  [-4, "cabin"], [-3, "clouds"], [-2, "roof"], [-1, "street"],
  [0, "tower"], [.86, "facade"], [1.43, "window"], [2, "office"],
  [2.57, "desk"], [3, "screen"], [4, "shaft"], [5, "aisle"],
  [5.46, "/photography/server-installed.webp"],
  [5.74, "/photography/server-studio.webp"],
  [6, "/photography/server-detail.webp"],
  [6.3, "extracted"], [6.65, "separated"],
  [7, "processor"], [8, "interconnect"], [8.5, "transistor"],
  [9, "crystal"], [10, "atom"],
];
type Plate = HTMLImageElement | HTMLCanvasElement;

export function makeSequence(host: HTMLDivElement, invalidate: () => void) {
  const cache = new Map<number, Plate>();
  let language: Locale = "en";
  let suspended = false;

  function fetchFrame(index: number) {
    if (!frames[index] || cache.has(index)) return;
    const name = frames[index][1];
    if (name === "screen") {
      cache.set(index, makeAxScreen(language));
      return;
    }
    const source = new Image();
    source.alt = "";
    source.decoding = "async";
    source.onload = invalidate;
    source.src = name.startsWith("/") ? name : "/campus/stills/" + name + ".webp";
    cache.set(index, source);
  }

  function available(index: number) {
    const node = cache.get(index);
    return node instanceof HTMLImageElement && !node.naturalWidth ? undefined : node;
  }

  function drop(index: number) {
    const node = cache.get(index);
    if (node instanceof HTMLImageElement) node.onload = null;
    cache.delete(index);
  }

  function render(p: number, lang: Locale, reduced: boolean) {
    suspended = false;
    if (language !== lang) {
      language = lang;
      drop(frames.findIndex(([, key]) => key === "screen"));
    }
    let a = 0;
    while (a < frames.length - 2 && p > frames[a + 1][0]) a++;
    const b = a + 1;
    const dt = (p - frames[a][0]) / (frames[b][0] - frames[a][0]);
    const mix = reduced ? Number(dt >= .5) : curve(.3, .7, dt);
    fetchFrame(dt > .5 ? b : a);
    fetchFrame(dt > .5 ? a : b);
    if (available(a) || available(b)) {
      fetchFrame(a - 1);
      fetchFrame(b + 1);
    }
    for (const key of cache.keys()) if (key < a - 2 || key > b + 2) drop(key);

    const left = available(a), right = available(b);
    const bottom = mix === 1 ? right ?? left : left ?? right;
    if (!bottom) return;
    const top = right && right !== bottom && mix > 0 ? right : undefined;
    if (host.firstElementChild !== bottom || host.children.item(1) !== (top ?? null)) {
      if (top) host.replaceChildren(bottom, top);
      else host.replaceChildren(bottom);
    }
    bottom.style.opacity = "1";
    if (top) top.style.opacity = mix.toFixed(4);
  }

  function release() {
    if (suspended) return;
    suspended = true;
    host.replaceChildren();
    for (const key of cache.keys()) drop(key);
  }
  return { render, release };
}
