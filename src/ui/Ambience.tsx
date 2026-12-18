import { useEffect, useRef, useState } from "react";
import { ui, type Locale } from "./catalog";
import { startSound } from "./sound";

export function Ambience({ chapter, lang }: { chapter: number; lang: Locale }) {
  const output = useRef<ReturnType<typeof startSound> | null>(null);
  const [enabled, setEnabled] = useState(false);
  const text = ui[lang];

  useEffect(() => {
    output.current?.chapter(chapter);
  }, [chapter]);

  useEffect(() => {
    const mute = () => output.current?.pause(document.hidden);
    document.addEventListener("visibilitychange", mute);
    return () => {
      document.removeEventListener("visibilitychange", mute);
      output.current?.stop();
    };
  }, []);

  async function toggle() {
    if (output.current) {
      output.current.stop();
      output.current = null;
      setEnabled(false);
      return;
    }
    try {
      const sound = startSound();
      output.current = sound;
      sound.chapter(chapter);
      await sound.resume();
      setEnabled(output.current === sound);
    } catch {
      output.current?.stop();
      output.current = null;
      setEnabled(false);
    }
  }

  return (
    <button className="micro sound flex items-center gap-2" onClick={toggle} aria-pressed={enabled}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" fill="none" strokeWidth="1.5">
        <path d="M1 7H4L8 3V15L4 11H1Z" />
        <path d={enabled ? "M11 6Q14 9 11 12M14 3Q20 9 14 15" : "M11 6L16 12M11 12L16 6"} />
      </svg>
      <span>{text.sound} <span className="sound-state">/ {enabled ? text.on : text.off}</span></span>
    </button>
  );
}
