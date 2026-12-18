"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { mountOrbit } from "./orbit";
import { arc, initialShot, inspection, photo, positions, views, type Inspect } from "./views";
import styles from "./ServerViewer.module.css";

type Drag = { id: number; x: number; y: number; yaw: number; pitch: number };
const clamp = (n:number,a:number,b:number) => Math.min(Math.max(n,a),b);

export default function ServerViewer({ lang }: { lang:"en"|"ko" }) {
  const ko = lang==="ko";
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof mountOrbit> | null>(null);
  const drag = useRef<Drag | null>(null);
  const shot = useRef(initialShot());
  const [live,setLive] = useState(false);
  const [still,setStill] = useState(false);
  const [turning,setTurning] = useState(true);
  const [part,setPart] = useState<Inspect | null>(null);
  const [choice,setChoice] = useState<number | null>(null);
  const [visiblePhoto,setVisiblePhoto] = useState<number | null>(0);

  useEffect(() => {
    const node = canvas.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let closed = false;
    function motion() {
      setStill(reduced.matches);
      if (reduced.matches) {
        shot.current.turning = false;
        setTurning(false);
      }
      engine.current?.request();
    }
    function fallback() {
      if (closed) return;
      const model = shot.current;
      const suitable = positions.findIndex(item=>item.inspect===model.inspect);
      const image = model.frame ?? (suitable>=0 ? suitable : model.inspect ? 3 : 0);
      setLive(false);
      setVisiblePhoto(image);
      setChoice(image);
      drag.current = null;
      engine.current?.dispose();
      engine.current = null;
    }
    motion();
    reduced.addEventListener("change",motion);
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry=>entry.isIntersecting)) return;
      observer.disconnect();
      import("./orbit").then(({mountOrbit})=>{
        if (closed) return;
        engine.current = mountOrbit({
          canvas:node, shot:shot.current, reduced, onUnavailable:fallback,
          onPose(frame) {
            if (closed) return;
            setLive(true);
            setVisiblePhoto(frame);
          },
        });
      }).catch(fallback);
    },{rootMargin:"180px 0px"});
    observer.observe(node);
    return ()=>{
      closed = true;
      observer.disconnect();
      reduced.removeEventListener("change",motion);
      engine.current?.dispose();
      engine.current = null;
    };
  },[]);

  function manual() {
    shot.current.frame = null;
    shot.current.turning = false;
    setTurning(false);
    setChoice(null);
    setVisiblePhoto(null);
    engine.current?.request();
  }

  function focus(key:Inspect | null) {
    manual();
    const model = shot.current;
    const preset = inspection(key) ?? positions[0];
    model.inspect = key;
    model.yaw = preset.yaw;
    model.pitch = preset.pitch;
    setPart(key);
  }

  function select(index:number) {
    const target = shot.current;
    if (index===target.frame && live) { manual(); return; }
    const frame = positions[index];
    target.turning = false;
    target.frame = index;
    target.inspect = frame.inspect ?? null;
    target.yaw = frame.yaw;
    target.pitch = frame.pitch;
    setPart(target.inspect);
    setTurning(false);
    setChoice(index);
    setVisiblePhoto(live ? null : index);
    engine.current?.request();
  }

  function play() {
    const paused = !shot.current.turning;
    manual();
    shot.current.turning = paused;
    setTurning(paused);
  }

  function toggleCover() {
    const {inspect,frame} = shot.current;
    focus(inspect ? frame!==null ? inspect:null : "inside");
  }

  function angle(yaw:number,pitch:number) {
    const model = shot.current;
    const preset = inspection(model.inspect);
    model.yaw = preset ? preset.yaw+clamp(arc(yaw-preset.yaw),-preset.orbit,preset.orbit) : arc(yaw);
    model.pitch = clamp(pitch,preset?.minimum ?? 1,preset?.maximum ?? 61);
    engine.current?.request();
  }

  function begin(e:PointerEvent<HTMLDivElement>) {
    if (!live || !e.isPrimary || e.button!==0) return;
    const {yaw,pitch} = shot.current;
    drag.current = {id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
    e.currentTarget.setPointerCapture(e.pointerId);
    if (e.pointerType!=="touch") {
      shot.current.dragging = true;
      manual();
    }
  }
  function move(e:PointerEvent<HTMLDivElement>) {
    const g = drag.current;
    if (!g || g.id!==e.pointerId) return;
    if (!shot.current.dragging) {
      if (Math.abs(e.clientX-g.x)<5) return;
      shot.current.dragging = true;
      manual();
    }
    const scale = shot.current.inspect ? 112 : 196;
    angle(g.yaw-(e.clientX-g.x)/e.currentTarget.clientWidth*scale,
      g.pitch+(e.clientY-g.y)/e.currentTarget.clientHeight*56);
  }
  function end() {
    drag.current = null;
    shot.current.dragging = false;
  }
  function keys(e:KeyboardEvent<HTMLDivElement>) {
    if (!live || !["ArrowRight","ArrowLeft","ArrowUp","ArrowDown","Enter","Home"," "].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key==="Enter") { toggleCover(); return; }
    if (e.key===" ") { if (!still) play(); return; }
    if (e.key==="Home") { focus(null); return; }
    manual();
    const by = e.shiftKey ? 18 : 6;
    angle(shot.current.yaw+(e.key==="ArrowRight" ? by:e.key==="ArrowLeft" ? -by:0),
      shot.current.pitch+(e.key==="ArrowUp" ? by:e.key==="ArrowDown" ? -by:0));
  }

  const turnLabel = turning ? ko ? "자동 회전 멈추기":"Pause rotation" : ko ? "자동 회전":"Rotate automatically";
  const exploring = Boolean(live && part && choice===null);
  const liftLabel = exploring ? ko ? "상판 닫기":"Close lid"
    : part ? ko ? "3D 확대":"Inspect in 3D" : ko ? "상판 열기":"Open lid";
  const instruction = ko
    ? "sLLM 미니박스 3D 모델입니다. 드래그나 방향키로 회전하고 Enter로 상판을 여닫습니다. Home을 누르면 처음 위치로 돌아갑니다."
    : "sLLM Mini Box in 3D. Drag or use arrow keys to rotate. Press Enter to open or close the lid and Home to return to the exterior.";
  const description = visiblePhoto!==null ? positions[visiblePhoto][lang]
    : inspection(part)?.title[lang] ?? (ko ? "드래그로 회전":"Drag to rotate");

  return (
    <div className={styles.viewer} lang={lang} role="group"
      aria-label={ko ? "sLLM 미니박스 설계 시안":"sLLM Mini Box design study"}>
      <div className={styles.surface} role="group" tabIndex={live ? 0:undefined} data-live={live}
        aria-label={live ? instruction:description}
        onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
        onLostPointerCapture={end} onKeyDown={keys}>
        <canvas ref={canvas} aria-hidden="true"/>
        {positions.map((position,i)=>
          <div key={position.key} className={styles.frame} data-current={visiblePhoto===i} aria-hidden={visiblePhoto!==i}>
            <Image src={photo(i)} alt={position[lang]} fill draggable={false} unoptimized />
          </div>)}
      </div>
      <div className={styles.header}>
        <p className={styles.hint} aria-live="polite">
          {live && <svg width="22" height="12" viewBox="0 0 22 12" fill="none" aria-hidden="true">
            <path d="M1 6H21M6 1L1 6L6 11M16 1L21 6L16 11" stroke="currentColor" strokeWidth="1.35" />
          </svg>}
          {description}
        </p>
        {live && <div className={styles.actions}>
          <button type="button" className={styles.lid} onClick={toggleCover} aria-expanded={exploring}>
            <svg width="19" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
              <path d="M2 7 11 2 20 7 11 12ZM2 11 11 16 20 11M2 15 11 20 20 15" />
            </svg>
            {liftLabel}
          </button>
          {!still && <button type="button" onClick={play} aria-label={turnLabel} title={turnLabel}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
              <path d={turning ? "M4 3H7V15H4ZM11 3H14V15H11Z":"M5 2 16 9 5 16Z"} />
            </svg>
          </button>}
        </div>}
      </div>
      {exploring ? (
        <div className={styles.parts} role="group" aria-label={ko ? "3D 부품 확대":"Inspect in 3D"}>
          {views.map(view=><button key={view.key} type="button" onClick={()=>focus(view.key)}
            aria-pressed={part===view.key && choice===null} title={view.title[lang]}>
            {view[lang]}
          </button>)}
        </div>
      ) : (
        <div className={styles.frames} role="group" aria-label={ko ? "제품 이미지 선택":"Product views"}>
          {positions.map((position,i)=>
            <button key={position.key} type="button" onClick={()=>select(i)} aria-pressed={choice===i}
              title={position[lang]} aria-label={position[lang]}>
              <Image src={photo(i)} alt="" width={105} height={70} unoptimized draggable={false}/>
            </button>)}
        </div>
      )}
    </div>
  );
}

