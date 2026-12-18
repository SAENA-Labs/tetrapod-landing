import { useLayoutEffect, useRef } from "react";
import {
  AbsoluteFill, Composition, Img, staticFile, useCurrentFrame, useDelayRender, useVideoConfig,
} from "remotion";
import "@fontsource/apfel-grotezk/400.css";
import "@fontsource/michroma/400.css";
import { createWorld } from "../src/world";
import { Callouts, drawCallouts } from "../src/ui/Callouts";
import { Wordmark } from "../src/ui/Wordmark";
import { products, ui, type Locale } from "../src/ui/catalog";
import { curve, position } from "../src/ui/motion";
import { DURATION, FPS, score } from "./score";
import "./film.css";

type Props = { language: Locale; preview?: boolean };

export function FilmRoot() {
  return (
    <Composition
      id="Tetrapod" component={Film}
      durationInFrames={FPS * DURATION} fps={FPS} width={1920} height={1080}
      defaultProps={{ language: "en" as Locale }}
    />
  );
}

function useType(language: Locale) {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  useLayoutEffect(() => {
    const handle = delayRender("Local typography");
    let korean: FontFace | undefined;
    const ready: Promise<unknown>[] = [
      document.fonts.load('400 32px "Apfel Grotezk"'),
      document.fonts.load('400 66px "Michroma"'),
    ];
    if (language === "ko") {
      korean = new FontFace("Paperlogy", "url(" + staticFile("fonts/Paperlogy-4Regular.ttf") + ")");
      document.fonts.add(korean);
      ready.push(korean.load());
    }
    Promise.all(ready).then(() => continueRender(handle), cancelRender);
    return () => { if (korean) document.fonts.delete(korean); };
  }, [language, delayRender, continueRender, cancelRender]);
}

export function Film({ language, preview = false }: Props) {
  const lang = language === "ko" ? "ko" : "en";
  useType(lang);
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const time = frame / fps;
  const { intro, progress, insertOpacity, insertTime } = score(time);
  const { chapter, delta, opacity } = position(progress);
  const introText = curve(0.49, 0.78, intro);
  const product = products[chapter - 1];
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<ReturnType<typeof createWorld> | null>(null);
  const markers = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scene = createWorld(canvas.current!, !preview);
    scene.resize(width, height, preview ? (window.innerWidth < 780 ? 0.46 : 0.75) : 1);
    world.current = scene;
    return () => { world.current = null; scene.dispose(); };
  }, [width, height, preview]);

  useLayoutEffect(() => {
    const anchors = world.current!.render({ time, progress, intro });
    const visible = chapter ? curve(0.095, 0.19, delta) * (1 - curve(0.28, 0.32, delta))
      : introText * (1 - curve(0.02, 0.14, Math.abs(delta)));
    const svg = markers.current!.querySelector("svg")!;
    drawCallouts(svg, anchors, width, height, chapter, visible);
  }, [time, progress, intro, introText, width, height, chapter, delta, lang]);

  return (
    <AbsoluteFill className="tetrapod-film" lang={lang}>
      <canvas ref={canvas} style={{ width, height }} />
      <div ref={markers}><Callouts chapter={chapter} lang={lang} /></div>
      {product?.asset && insertTime >= 0 && insertTime <= 3.3 && (
        <AbsoluteFill style={{ opacity: insertOpacity, background: "#0b0a12" }}>
          {["detail", "installed", "studio"].map((angle, i) => (
            <Img
              key={angle}
              src={staticFile("photography/" + product.asset + "-" + angle + ".webp")}
              width={width} height={height}
              style={{
                position: "absolute", objectFit: i === 0 ? "cover" : "contain",
                opacity: i === 0 ? 1 : curve(i * 1.03, i * 1.03 + 0.24, insertTime),
                filter: i === 0 ? "brightness(0.72)" : "none",
                background: "#0b0a12",
              }}
            />
          ))}
          <div className="film-label">{product.name}</div>
        </AbsoluteFill>
      )}
      <div className="film-logo" style={{ opacity: introText }}><Wordmark /></div>
      <div style={{ opacity: opacity * introText * (1 - insertOpacity) }}>
        {product ? (
          <div className="film-copy" style={{ translate: "0 " + Math.sign(-delta) * (1 - opacity) * 30 + "px" }}>
            <div className="film-caption">0{chapter} &nbsp; / &nbsp; {product[lang].field}</div>
            <div className="film-title">{product.name}</div>
            <div className="film-body">{product[lang].body}</div>
          </div>
        ) : (
          <>
            <div className="film-author film-caption">Saena Labs, Inc.</div>
            <div className="film-mission">
              <div className="film-caption">{ui[lang].mission}</div>
              {ui[lang].summary}
            </div>
          </>
        )}
      </div>
      <AbsoluteFill style={{ background: "#08070f", opacity: 1 - curve(0, 0.55, time) + curve(47.25, 47.97, time) }} />
    </AbsoluteFill>
  );
}
