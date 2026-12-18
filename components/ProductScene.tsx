"use client";

import { useEffect, useId, useRef, useState } from "react";
import type * as Three from "three";
import "./product-scene.css";

type Locale = "en" | "ko";
type T = typeof import("three");

const chapters = [
  {
    name: "ERP Connector", type: ["Connectivity", "연동"],
    headline: ["Bring the work into focus.", "업무 데이터와 AI를 연결합니다."],
    copy: ["A bridge between the systems you already run and the intelligence you want to put to work.", "지금 쓰고 있는 ERP를 사내에서 구동하는 AI에 연결합니다."],
    layers: [["Source system", "Permission boundary", "Agent interface"], ["원본 시스템", "권한 경계", "에이전트 인터페이스"]],
  },
  {
    name: "AX Software", type: ["Work orchestration", "업무 오케스트레이션"],
    headline: ["Turn intent into work.", "요청을 실행으로 옮깁니다."],
    copy: ["A workspace designed to move from a question to a grounded answer, a draft, or a reviewed action.", "질문에서 근거 있는 답변과 초안으로, 검토를 거쳐 업무 실행으로 이어지는 작업 공간입니다."],
    layers: [["User intent", "Evidence", "Review and action"], ["사용자 요청", "근거", "검토와 실행"]],
  },
  {
    name: "sLLM Mini Box", type: ["Local inference", "로컬 추론"],
    headline: ["Intelligence stays inside.", "AI를 사내망 안에서 구동합니다."],
    copy: ["A compact local inference concept for organizations that need to keep sensitive work inside their own network.", "민감한 업무를 사내망 안에서 처리해야 하는 조직을 위한 소형 추론 장비입니다."],
    layers: [["Enclosure", "Thermal path", "Compute"], ["외장", "냉각 경로", "연산부"]],
  },
  {
    name: "GPU Accelerator", type: ["Inference hardware", "추론 하드웨어"],
    headline: ["Rethink the cost of a token.", "토큰 하나의 비용부터 다시 설계합니다."],
    copy: ["An accelerator research concept focused on the compute and memory bottlenecks of AI inference.", "AI 추론의 연산과 메모리 병목에 집중한 가속기 연구 콘셉트입니다."],
    layers: [["Package", "Memory interface", "Compute fabric"], ["패키지", "메모리 인터페이스", "연산 구조"]],
  },
] as const;

type Part = { mesh: Three.Object3D; position: Three.Vector3; displacement: Three.Vector3 };

function addPart(model: Three.Group, mesh: Three.Object3D, T: T, x: number, y: number, z: number, dx = 0, dy = 0, dz = 0): Part {
  mesh.position.set(x, y, z);
  model.add(mesh);
  return { mesh, position: mesh.position.clone(), displacement: new T.Vector3(dx, dy, dz) };
}

function buildModel(T: T, group: Three.Group, index: number) {
  const shell = new T.MeshStandardMaterial({ color: 0x211334, metalness: 0.78, roughness: 0.27 });
  const metal = new T.MeshStandardMaterial({ color: 0x5e3985, metalness: 0.68, roughness: 0.32 });
  const light = new T.MeshStandardMaterial({ color: 0xefe8fd, emissive: 0x6d28d9, emissiveIntensity: 0.45, metalness: 0.36, roughness: 0.29 });
  const pin = new T.MeshStandardMaterial({ color: 0xb891e8, metalness: 0.67, roughness: 0.32 });
  const edge = new T.LineBasicMaterial({ color: 0xa780d3, transparent: true, opacity: 0.42 });
  const parts: Part[] = [];
  const box = (w: number, h: number, d: number, material: Three.Material, x: number, y: number, z: number, dx = 0, dy = 0, dz = 0, outlined = true) => {
    const g = new T.BoxGeometry(w, h, d);
    const mesh = new T.Mesh(g, material);
    if (outlined) mesh.add(new T.LineSegments(new T.EdgesGeometry(g), edge));
    parts.push(addPart(group, mesh, T, x, y, z, dx, dy, dz));
  };

  if (index === 0) {
    for (const x of [-1.16, 1.16]) {
      box(0.72, 0.95, 1.5, shell, x, 0, 0, x * 0.64);
      for (let i = 0; i < 5; i++) box(0.025, 0.105, 0.12, pin, x * 0.67, 0, -0.5 + i * 0.25, x * 0.64, 0, 0, false);
    }
    box(1.6, 0.16, 0.75, metal, 0, 0, 0);
    box(1.47, 0.06, 0.12, light, 0, 0.12, 0.14, 0, 0.45);
    box(1.47, 0.06, 0.12, light, 0, 0.12, -0.14, 0, 0.45);
  } else if (index === 1) {
    for (let layer = 0; layer < 3; layer++) {
      const y = -0.44 + layer * 0.43;
      box(2.45 - layer * 0.2, 0.14, 1.5 - layer * 0.14, layer === 2 ? metal : shell, 0, y, 0, 0, (layer - 1) * 0.52);
      for (let row = 0; row < 3; row++) {
        for (let cell = 0; cell < 4; cell++) {
          if ((row + cell + layer) % 4 === 0) continue;
          box(0.34, 0.075, 0.22, cell === layer ? light : pin, -0.68 + cell * 0.43, y + 0.1, -0.34 + row * 0.33, 0, (layer - 1) * 0.52, 0, false);
        }
      }
    }
  } else if (index === 2) {
    box(2.56, 0.72, 1.78, shell, 0, -0.31, 0, 0, -0.28);
    box(2.48, 0.105, 1.7, metal, 0, 0.34, 0, 0, 0.81);
    box(2.18, 0.10, 1.39, metal, 0, 0.1, 0, 0, 0.31);
    for (let i = 0; i < 11; i++) {
      box(0.06, 0.27, 0.065, pin, -0.94 + i * 0.19, -0.28, 0.91, 0, -0.28, 0, false);
      box(0.06, 0.02, 1.25, shell, -0.95 + i * 0.19, 0.395, 0, 0, 0.81, 0, false);
    }
    box(0.15, 0.04, 0.02, light, 0.98, -0.49, 0.929, 0, -0.28, 0, false);
  } else {
    box(2.66, 0.12, 1.95, shell, 0, -0.4, 0, 0, -0.42);
    box(1.83, 0.12, 1.43, metal, 0, -0.11, 0, 0, 0.13);
    box(1.12, 0.10, 0.91, light, 0, 0.18, 0, 0, 0.6);
    for (let i = 0; i < 10; i++) {
      for (const z of [-0.72, 0.72]) box(0.065, 0.042, 0.14, pin, -0.79 + i * 0.176, -0.029, z, 0, 0.13, 0, false);
      for (const x of [-0.99, 0.99]) box(0.11, 0.034, 0.056, pin, x, -0.029, -0.62 + i * 0.14, 0, 0.13, 0, false);
    }
  }
  return { parts, materials: [shell, metal, light, pin, edge] };
}

function Schematic({ active, exploded }: { active: number; exploded: boolean }) {
  return (
    <svg className="tp-anatomy__schematic" viewBox="0 0 500 380" role="presentation" aria-hidden="true">
      <circle cx="250" cy="190" r="124" fill="none" stroke="#372449" strokeDasharray="2 7" />
      <circle cx="250" cy="190" r="151" fill="none" stroke="#2b193d" />
      <path d="M87 190h326M250 26v328" fill="none" stroke="#32203f" strokeDasharray="2 5" />
      {active === 0 ? (
        <g stroke="#a67bd6" strokeWidth="1.2">
          <path d="M105 166l58-34 57 33-56 33zM105 166v57l59 34v-59zM164 257l56-34v-58" fill="#33214e" />
          <path d="M284 166l58-34 57 33-56 33zM284 166v57l59 34v-59zM343 257l56-34v-58" fill="#33214e" />
          <path d="M222 183h60m-60 14h60m-60 14h60" stroke="#ded0fd" />
        </g>
      ) : Array.from({ length: 3 }, (_, i) => {
        const y = 116 + i * (exploded ? 62 : 37);
        return (
          <g key={i} transform={"translate(0 " + y + ")"} stroke={i === 0 ? "#d7c4f7" : "#9b71c8"} strokeWidth="1.15">
            <path d="M110 34l140-55 140 55-140 55z" fill={i === 0 ? "#594075" : "#261632"} />
            <path d="M110 34v14l140 56 140-56V34M250 89v15" fill="none" />
            {active === 3 && <path d="M189 34l61-24 61 24-61 24zM179 28l-28-10m178 0l-28 10m-123 9l-28 11m178 0l-28-10" fill="none" />}
            {active === 2 && <path d="M166 33l103-40m-82 49l104-40m-84 48l104-40m-83 48l103-40" fill="none" />}
            {active === 1 && <path d="M171 30l29-11 30 11-30 12zm58 20l29-11 30 11-30 12zm37-27l29-11 30 11-30 12z" fill="none" />}
          </g>
        );
      })}
    </svg>
  );
}

export default function ProductScene({ locale }: { locale: Locale }) {
  const lang = locale === "ko" ? 1 : 0;
  const [active, setActive] = useState(0);
  const [exploded, setExploded] = useState(false);
  const [webgl, setWebgl] = useState(false);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const steps = useRef<Array<HTMLElement | null>>([]);
  const input = useRef({ active: 0, progress: 0, exploded: false });
  const object = useId();
  const product = chapters[active];

  useEffect(() => { input.current.active = active; input.current.exploded = exploded; }, [active, exploded]);

  useEffect(() => {
    let frame = 0;
    const track = () => {
      frame = 0;
      const guide = window.innerHeight * 0.58;
      let current = 0;
      let distance = Infinity;
      steps.current.forEach((step, index) => {
        if (!step) return;
        const rect = step.getBoundingClientRect();
        const delta = guide < rect.top ? rect.top - guide : guide > rect.bottom ? guide - rect.bottom : 0;
        if (delta < distance) { current = index; distance = delta; }
      });
      const rect = section.current?.getBoundingClientRect();
      if (rect) input.current.progress = Math.min(1, Math.max(0, (guide - rect.top) / rect.height));
      setActive(current);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(track); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, []);

  useEffect(() => {
    const host = stage.current;
    if (!host) return;
    const media = window.matchMedia("(min-width: 860px) and (prefers-reduced-motion: no-preference)");
    let stop: (() => void) | undefined;
    let version = 0;
    const sync = () => {
      const id = ++version;
      stop?.();
      stop = undefined;
      setWebgl(false);
      if (!media.matches) return;
      void import("three").then((T) => {
        if (id !== version) return;
        let renderer: Three.WebGLRenderer;
        try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); }
        catch { return; }
        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(37, 1, 0.1, 50);
        camera.position.set(0, 2.35, 6.6);
        camera.lookAt(0, 0, 0);
        const group = new T.Group();
        scene.add(group, new T.HemisphereLight(0xf2e6ff, 0x221331, 2));
        const key = new T.DirectionalLight(0xf3e8ff, 3.05);
        key.position.set(-3, 5, 5);
        const rim = new T.DirectionalLight(0x6d28d9, 5.8);
        rim.position.set(4, 2, -3);
        scene.add(key, rim);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
        renderer.setClearColor(0, 0);
        renderer.domElement.setAttribute("aria-hidden", "true");
        host.appendChild(renderer.domElement);
        const resize = new ResizeObserver(() => {
          const { width, height } = host.getBoundingClientRect();
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        });
        resize.observe(host);
        let modelIndex = -1;
        let build: ReturnType<typeof buildModel> | undefined;
        const clear = () => {
          group.traverse((mesh) => {
            if ("geometry" in mesh) (mesh.geometry as Three.BufferGeometry).dispose();
          });
          build?.materials.forEach((material) => material.dispose());
          group.clear();
        };
        let frame = 0;
        let visible = false;
        let blend = 0;
        const animate = () => {
          frame = 0;
          if (!visible) return;
          const state = input.current;
          if (modelIndex !== state.active) {
            clear();
            modelIndex = state.active;
            build = buildModel(T, group, modelIndex);
          }
          group.rotation.y += (0.45 + state.progress * 2.45 - group.rotation.y) * 0.08;
          group.rotation.x += ((state.progress - 0.45) * 0.37 - group.rotation.x) * 0.08;
          blend += (Number(state.exploded) - blend) * 0.12;
          build?.parts.forEach(({ mesh, position, displacement }) => {
            mesh.position.copy(position).addScaledVector(displacement, blend);
          });
          renderer.render(scene, camera);
          frame = requestAnimationFrame(animate);
        };
        const intersection = new IntersectionObserver(([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          if (visible && !frame) frame = requestAnimationFrame(animate);
          else if (!visible) { cancelAnimationFrame(frame); frame = 0; }
        });
        intersection.observe(host);
        const contextLost = (event: Event) => { event.preventDefault(); visible = false; setWebgl(false); };
        renderer.domElement.addEventListener("webglcontextlost", contextLost);
        setWebgl(true);
        stop = () => {
          visible = false;
          cancelAnimationFrame(frame);
          intersection.disconnect();
          resize.disconnect();
          clear();
          renderer.domElement.removeEventListener("webglcontextlost", contextLost);
          renderer.dispose();
          renderer.domElement.remove();
        };
      }).catch(() => { if (id === version) setWebgl(false); });
    };
    sync();
    media.addEventListener("change", sync);
    return () => { version++; media.removeEventListener("change", sync); stop?.(); };
  }, []);

  return (
    <section ref={section} className="tp-anatomy" id="anatomy" aria-labelledby={object}>
      <header className="tp-anatomy__intro">
        <p className="tp-anatomy__eyebrow"><span /> {lang ? "02 / 제품 구조" : "02 / SYSTEM ANATOMY"}</p>
        <h2 id={object}>{lang ? "하나로 연결되는 네 가지 제품." : "Four products. One system."}</h2>
      </header>
      <div className="tp-anatomy__layout">
        <figure className="tp-anatomy__figure">
          <div className="tp-anatomy__display" data-webgl={webgl}>
            <div className="tp-anatomy__grid" aria-hidden="true" />
            <Schematic active={active} exploded={exploded} />
            <div ref={stage} className="tp-anatomy__canvas" aria-hidden="true" />
            <span className="tp-anatomy__coordinate" aria-hidden="true">{String(active + 1).padStart(2, "0")} / 04</span>
          </div>
          <figcaption className="tp-anatomy__legend">
            <div><small>{lang ? "제품 구조 · 콘셉트" : "SYSTEM VIEW · CONCEPT"}</small><p>{product.name}</p></div>
            <button type="button" aria-pressed={exploded} onClick={() => setExploded(!exploded)}>
              <span aria-hidden="true">{exploded ? "−" : "+"}</span> {lang ? "레이어 분리" : "Explode layers"}
            </button>
          </figcaption>
        </figure>
        <div className="tp-anatomy__chapters">
          {chapters.map((item, idx) => (
            <article key={item.name} ref={(el) => { steps.current[idx] = el; }} className="tp-anatomy__chapter" data-active={active === idx}>
              <div className="tp-anatomy__chapter-schematic">
                <Schematic active={idx} exploded={false} />
              </div>
              <p className="tp-anatomy__eyebrow"><span /> {String(idx + 1).padStart(2, "0")} / {item.type[lang]}</p>
              <h3>{item.name}</h3>
              <p className="tp-anatomy__headline">{item.headline[lang]}</p>
              <p className="tp-anatomy__copy">{item.copy[lang]}</p>
              <ol className="tp-anatomy__layers">
                {item.layers[lang].map((layer, number) => <li key={layer}><span>{String(number + 1).padStart(2, "0")}</span>{layer}</li>)}
              </ol>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
