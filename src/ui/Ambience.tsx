import { useEffect, useRef, useState } from "react";
import { ui, type Locale } from "./catalog";
import { startSound } from "./sound";

export function useAmbience(muted: boolean) {
  const output = useRef<ReturnType<typeof startSound> | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    function volume() { output.current?.pause(document.hidden || muted); }
    volume();
    document.addEventListener("visibilitychange", volume);
    return () => document.removeEventListener("visibilitychange", volume);
  }, [muted, enabled]);

  useEffect(() => {
    if (!enabled) return;
    const ids = ["home", "approach", "products", "tour", "pilot"];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) output.current?.chapter(ids.indexOf(entry.target.id));
      }
    }, { rootMargin: "-30% 0px -30% 0px" });
    ids.forEach((id) => observer.observe(document.getElementById(id)!));
    return () => observer.disconnect();
  }, [enabled]);

  useEffect(() => () => { output.current?.stop(); }, []);

  function stop() {
    output.current?.stop();
    output.current = null;
    setEnabled(false);
  }
  async function toggle() {
    if (output.current) return stop();
    try {
      const sound = startSound();
      output.current = sound;
      await sound.resume();
      setEnabled(output.current === sound);
    } catch {
      stop();
    }
  }
  return { enabled, toggle };
}

export type Sound = ReturnType<typeof useAmbience>;

export function Ambience({ sound, lang }: { sound: Sound; lang: Locale }) {
  return (
    <button
      className="sound"
      onClick={sound.toggle}
      aria-label={ui[lang].sound}
      title={ui[lang].sound + " / " + (sound.enabled ? ui[lang].on : ui[lang].off)}
      aria-pressed={sound.enabled}
    >
      {[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ animationDelay: -i * 0.16 + "s" }} />)}
    </button>
  );
}
