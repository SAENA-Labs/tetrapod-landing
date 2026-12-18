"use client";

import { useRef, useState } from "react";
import s from "./Status.module.css";

function graphics() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  if (!gl) return false;
  const available = !gl.isContextLost();
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return available;
}

const features = [
  {
    name: "Network connection",
    icon: "M2 8.5Q12 0 22 8.5M5.5 12Q12 6.5 18.5 12M9 15.5Q12 13 15 15.5M12 19h.01",
    read: () => navigator.onLine,
    yes: "Online",
    no: "Offline",
    description: "Your browser can report a network connection even when it can’t reach a website. This check sends no requests.",
    tip: "Reconnect to your network and run the check again.",
  },
  {
    name: "3D graphics",
    icon: "m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10",
    read: graphics,
    yes: "Available",
    no: "Unavailable",
    description: "The campus and chip tours use WebGL 2. This check opens a small WebGL 2 canvas and releases it immediately.",
    tip: "Try another browser or use the product diagrams to explore the hardware.",
  },
  {
    name: "Copy text",
    icon: "M8 9a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2ZM15 7V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3",
    read: () => typeof navigator.clipboard?.writeText === "function",
    yes: "Supported",
    no: "Unavailable",
    description: "The copy button uses the Clipboard API. This check leaves your clipboard untouched. Your browser may ask for permission when you copy.",
    tip: "Select the text in your pilot brief and copy it manually.",
  },
  {
    name: "Save a brief",
    icon: "M12 2v13m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4",
    read: () => typeof Blob === "function" && typeof URL.createObjectURL === "function"
      && typeof URL.revokeObjectURL === "function" && "download" in document.createElement("a"),
    yes: "Supported",
    no: "Unavailable",
    description: "The pilot brief downloads as a text file. This check looks for browser support without creating a file. Download settings can still apply.",
    tip: "Copy the brief into a text editor and save it there.",
  },
];

type Snapshot = { time: string; readings: (boolean | undefined)[] };

function label(snapshot: Snapshot | null, index: number) {
  if (!snapshot) return "Unchecked";
  const reading = snapshot.readings[index];
  if (reading === undefined) return "Unknown";
  return reading ? features[index].yes : features[index].no;
}

export default function BrowserCheck() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function run() {
    const readings = features.map(({ read }) => {
      try { return read(); }
      catch { return undefined; }
    });
    setSnapshot({ readings, time: new Date().toLocaleTimeString("en-GB") });
  }

  return (
    <section className={s.check} aria-labelledby="browser-title">
      <div className={s.intro}>
        <h2 id="browser-title">Browser check</h2>
        <p>Check this browser’s support for the 3D tours and pilot briefs. Results stay in this tab.</p>
        <div className={s.controls}>
          <button type="button" ref={trigger} className={s.run} onClick={run} aria-controls="readings">
            <svg aria-hidden="true" viewBox="0 0 22 22" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 11h5l3-8 4 16 3-8h5" />
            </svg>
            {snapshot ? "Check again" : "Check this browser"}
          </button>
          {snapshot && (
            <button type="button" className={s.clear} onClick={() => {
              setSnapshot(null);
              trigger.current?.focus();
            }}>Clear results</button>
          )}
        </div>
        <noscript>Enable JavaScript to run the browser check.</noscript>
        <p role="status" aria-atomic="true" className={s.stamp}>
          {snapshot && <>
            Checked at {snapshot.time} local time
            <span className="sr-only">. {features.map(({ name }, i) => name + ", " + label(snapshot, i)).join(". ")}.</span>
          </>}
        </p>
      </div>
      <div className={s.readings} id="readings">
        {features.map(({ name, icon, description, tip }, i) => {
          const reading = snapshot?.readings[i];
          return (
            <details key={name} className={s.row}>
              <summary>
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" fill="none">
                  <path d={icon} />
                </svg>
                <span>{name}</span>
                <span className={s.line} aria-hidden="true" />
                <span className={s.result} data-available={reading}>{label(snapshot, i)}</span>
                <svg aria-hidden="true" className={s.plus} width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.6">
                  <path d="M2 9h14" /><path d="M9 2v14" />
                </svg>
              </summary>
              <p>{description}{reading === false && <strong> {tip}</strong>}
                {snapshot && reading === undefined && <strong> This browser didn’t return a result.</strong>}
              </p>
            </details>
          );
        })}
      </div>
    </section>
  );
}
