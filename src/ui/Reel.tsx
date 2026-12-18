"use client";

import { Player } from "@remotion/player";
import { Film } from "../../remotion/Film";
import { DURATION, FPS } from "../../remotion/score";
import type { Locale } from "./catalog";

export default function Reel({ lang }: { lang: Locale }) {
  return (
    <Player
      component={Film}
      inputProps={{ language: lang, preview: true }}
      durationInFrames={DURATION * FPS}
      compositionWidth={1920}
      compositionHeight={1080}
      fps={FPS}
      controls
      autoPlay
      showVolumeControls={false}
      numberOfSharedAudioTags={0}
      errorFallback={() => (
        <p className="player-error">
          {lang === "ko"
            ? "이 브라우저에서는 3D 영상을 재생할 수 없습니다. 제품 목록에서 이미지와 설명을 볼 수 있습니다."
            : "3D playback is unavailable in this browser. Product images and descriptions are available in the product index."}
        </p>
      )}
      style={{ width: "min(100vw, 156dvh)", aspectRatio: "16 / 9" }}
    />
  );
}
