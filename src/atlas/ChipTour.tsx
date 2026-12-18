"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "./Figure";
import s from "./ChipTour.module.css";

type Engine = ReturnType<typeof import("../accelerator/renderer")["createAccelerator"]>;
type Props = { lang: Lang; x: number; setX: (x: number) => void; inspect: () => void };

// Match the camera stops in the accelerator renderer. The captions describe
// what changes at each level, without inferring a die size or process node.
const stops = [
  {
    at: 0, image: "gpu-studio",
    en: ["Card", "Model weights built into silicon",
      "GPUs typically read weights from VRAM, which can use HBM. GPU AC would implement selected weights directly in the chip’s logic gates and wiring."],
    ko: ["카드", "가중치를 실리콘 칩에 새기는 설계",
      "일반적인 GPU는 HBM 같은 그래픽 메모리(VRAM)에서 가중치를 읽습니다. GPU AC는 일부 가중치 자체를 칩의 논리 게이트와 배선으로 구현하는 설계안입니다."],
  },
  {
    at: .17, image: "gpu-exploded",
    en: ["Heatsink", "Beneath the cooling fins",
      "Lifting the heatsink reveals the inference chip. In this fanless design, air from the server flows between the fins to carry heat away."],
    ko: ["방열판", "방열판 아래의 추론 칩",
      "방열판을 들어 올리면 추론 칩이 보입니다. 카드에 팬을 따로 달지 않고 서버 내부의 공기가 방열핀 사이를 지나며 열을 식히는 구조입니다."],
  },
  {
    at: .34, image: "gpu-detail",
    en: ["Board", "How data reaches the chip",
      "Copper traces connect the gold PCIe contacts to the chip package. Activations and the key–value cache still need memory."],
    ko: ["보드", "입력 데이터가 칩에 도달하는 길",
      "금색 PCIe 접점에서 칩 패키지까지 구리 배선이 신호를 전달합니다. 입력에 따라 바뀌는 활성값과 키·값 캐시(KV 캐시)에는 여전히 메모리가 필요합니다."],
  },
  {
    at: .50, image: "asic",
    en: ["Package", "Inside the package",
      "The metal lid spreads heat across the cooler. Underneath, the package substrate connects the silicon die’s fine contacts to the board."],
    ko: ["패키지", "금속 덮개 안쪽의 실리콘",
      "덮개는 칩에서 나온 열을 방열판으로 전달합니다. 아래쪽 패키지 기판은 실리콘 다이의 미세한 접점을 보드와 연결합니다."],
  },
  {
    at: .67, image: "die",
    en: ["Die", "Where a weight becomes a circuit",
      "A selected weight determines how the gates connect. Once fabricated, changing that weight would require changing the circuit itself."],
    ko: ["다이", "가중치가 회로가 되는 곳",
      "학습한 모델의 가중치에 따라 논리 게이트를 연결합니다. 이렇게 고정한 가중치를 바꾸려면 칩의 회로 자체를 바꿔야 합니다."],
  },
  {
    at: .84, image: "transistor",
    en: ["Logic", "One input takes two paths",
      "In this example, one path carries x. Wiring the second path one bit to the left doubles the value to 2x."],
    ko: ["논리 회로", "입력값 하나가 두 갈래로",
      "한쪽 배선에는 입력값 x가 그대로 흐릅니다. 다른 쪽은 각 비트를 왼쪽으로 한 자리 옮겨 연결해 값이 두 배인 2x가 됩니다."],
  },
  {
    at: 1, image: "transistor",
    en: ["Cell", "A fixed weight of 3",
      "The wiring fixes x + 2x = 3x. Change the three input bits and watch the five output bits."],
    ko: ["논리 셀", "배선으로 3을 곱하는 방법",
      "회로는 항상 x + 2x = 3x를 계산합니다. 3비트 입력값을 바꾸면 같은 배선에서 5비트 출력이 달라집니다."],
  },
] as const;

function nearest(p: number) {
  const i = stops.findIndex((stop, i) => i > 0 && p < (stops[i - 1].at + stop.at) * .5);
  return i < 0 ? stops.length - 1 : i - 1;
}

function Bits({ value, width }: { value: number; width: number }) {
  return <span className={s.bits} aria-hidden="true">
    {value.toString(2).padStart(width, "0").split("").map((bit, i) =>
      <span key={i} data-lit={bit === "1"}>{bit}</span>)}
  </span>;
}

export default function ChipTour({ lang, x, setX, inspect }: Props) {
  const scroll = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const indicator = useRef<HTMLDivElement>(null);
  const input = useRef(x);
  const wake = useRef<() => void>(() => {});
  const reduced = useRef(false);
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState<"loading" | "ready" | "poster">("loading");

  useEffect(() => {
    input.current=x;
    wake.current();
  }, [x]);

  useEffect(() => {
    const viewport = scroll.current!;
    const screen = canvas.current!;
    const marker = indicator.current!;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let engine: Engine | undefined;
    let closed=false, drawn=false;
    let raf=0, last=0, elapsed=0;
    let target=0, position=0, index=-1, span=0;
    let width=0, height=0;

    function request() {
      if (!closed && !document.hidden && !raf) raf=requestAnimationFrame(draw);
    }

    function poster() {
      if (closed) return;
      engine?.dispose();
      engine=undefined;
      setMode("poster");
      request();
    }

    function draw(now: number) {
      raf=0;
      if (closed || document.hidden) return;
      const dt=last ? Math.min((now-last)/1000,.064) : 1/60;
      last=now;
      const fixed=media.matches;
      // Slow the circuit pulses independently of scroll and input response.
      if (!fixed) elapsed+=dt/5;
      // Short damping softens individual wheel ticks and works identically
      // in both directions. Reduced motion uses the exact camera stops.
      position=fixed ? stops[nearest(target)].at
        : position+(target-position)*(1-Math.exp(-17*dt));
      if (!fixed && Math.abs(target-position)<.00015) position=target;
      const next=nearest(position);
      if (index!==next) {
        index=next;
        setStage(next);
      }
      marker.style.top=(position*100)+"%";
      if (engine && width && height) {
        try {
          engine.render({progress:position,time:fixed ? 0:elapsed,input:input.current,reducedMotion:fixed});
          if (!drawn) {
            drawn=true;
            setMode("ready");
          }
        } catch {
          poster();
        }
      }
      if (!fixed && (engine || position!==target)) request();
    }

    function read() {
      target=Math.max(0,Math.min(1,viewport.scrollTop/Math.max(1,span)));
      request();
    }
    function resize() {
      const next=viewport.scrollHeight-viewport.clientHeight;
      if (span && next!==span) viewport.scrollTop=target*next;
      span=next;
      width=screen.clientWidth;
      height=screen.clientHeight;
      if (width && height) engine?.resize(width,height,window.devicePixelRatio);
      read();
    }
    function motion() {
      reduced.current=media.matches;
      request();
    }
    function visibility() {
      last=0;
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf=0;
      } else request();
    }

    wake.current=request;
    const observer=new ResizeObserver(resize);
    observer.observe(viewport);
    observer.observe(screen);
    viewport.addEventListener("scroll",read,{passive:true});
    document.addEventListener("visibilitychange",visibility);
    screen.addEventListener("webglcontextlost",poster);
    media.addEventListener("change",motion);
    motion();
    resize();

    void import("../accelerator/renderer").then(({createAccelerator}) => {
      if (closed) return;
      engine=createAccelerator(screen);
      resize();
    }).catch(poster);

    return () => {
      closed=true;
      wake.current=()=>{};
      observer.disconnect();
      viewport.removeEventListener("scroll",read);
      document.removeEventListener("visibilitychange",visibility);
      screen.removeEventListener("webglcontextlost",poster);
      media.removeEventListener("change",motion);
      cancelAnimationFrame(raf);
      engine?.dispose();
    };
  }, []);

  function seek(i: number) {
    const viewport=scroll.current;
    if (!viewport || !stops[i]) return;
    viewport.scrollTo({
      top:stops[i].at*(viewport.scrollHeight-viewport.clientHeight),
      behavior:reduced.current ? "instant":"smooth",
    });
  }

  const ko=lang==="ko";
  const end=stage===stops.length-1;
  const [label,title,caption]=stops[stage][lang];
  const result=x+(x<<1);

  return (
    <div ref={scroll} className={s.scroll} tabIndex={0} role="region"
      aria-label={ko ? "GPU AC 카드에서 논리 셀까지 3D로 보기" : "GPU AC 3D tour from card to logic cell"}
      onKeyDown={event => {
        if (event.target instanceof HTMLInputElement || event.altKey || event.metaKey || event.ctrlKey) return;
        const next=event.key==="ArrowLeft" ? stage-1 : event.key==="ArrowRight" ? stage+1
          : event.key==="Home" ? 0 : event.key==="End" ? stops.length-1 : -1;
        if (!stops[next]) return;
        event.preventDefault();
        event.stopPropagation();
        seek(next);
      }}>
      <div className={s.stage} data-mode={mode} data-end={end}>
        <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
        {mode!=="ready" && (
          <div className={s.poster}>
            <Image alt="" unoptimized fill src={"/photography/"+stops[stage].image+".webp"} />
            <span role="status">{mode==="loading" ? (ko ? "3D 불러오는 중" : "Loading 3D")
              : (ko ? "정지 화면" : "Still view")}</span>
          </div>
        )}
        <nav className={s.scale} aria-label={ko ? "확대할 부분 선택" : "Choose zoom level"}>
          {stops.map((stop,i) => (
            <button type="button" key={stop.at} style={{top:stop.at*100+"%"}}
              aria-label={stop[lang][0]} aria-current={stage===i ? "step":undefined}
              onClick={()=>seek(i)}>
              <span>{stop[lang][0]}</span>
            </button>
          ))}
          <div className={s.marker} ref={indicator} aria-hidden="true" />
        </nav>

        <div className={s.lower}>
          <div key={stage} className={s.copy} aria-live="polite" aria-atomic="true">
            <p className={s.meta}>{stage<5 ? (ko ? "연구 설계안" : "Research concept")
              : (ko ? "연산 예시" : "Worked example")} <span aria-hidden="true"> / </span> {label}</p>
            <h3>{title}</h3>
            <p className={s.caption}>{caption}</p>
          </div>
          {end && (
            <div className={s.calculation}>
              <div className={s.values}>
                <Bits value={x} width={3} />
                <output aria-live="polite">{x} + {x<<1} = <strong>{result}</strong></output>
                <Bits value={result} width={5} />
              </div>
              <label>
                <span>{ko ? "입력" : "Input"} x = {x}</span>
                <input type="range" min={0} max={7} step={1} value={x}
                  onChange={e=>setX(e.currentTarget.valueAsNumber)} />
                <span>3x</span>
              </label>
            </div>
          )}
        </div>
        <div className={s.controls}>
          {end ? (
            <button type="button" className={s.link} onClick={inspect}>
              {ko ? "비트별 계산 보기" : "See the binary addition"} <span aria-hidden="true">↗</span>
            </button>
          ) : (
            <button type="button" className={s.link} onClick={()=>seek(stage+1)}>
              {ko ? "스크롤로 확대" : "Scroll to zoom"} <span aria-hidden="true">↓</span>
            </button>
          )}
          <button type="button" className={s.step} disabled={stage===0}
            aria-label={ko ? "이전 장면" : "Previous view"} onClick={()=>seek(stage-1)}>←</button>
          <button type="button" className={s.step} aria-label={end ? ko ? "카드로 돌아가기" : "Return to card"
            : ko ? "다음 장면" : "Next view"} onClick={()=>seek(end ? 0:stage+1)}>{end ? "↺":"→"}</button>
        </div>
      </div>
    </div>
  );
}
