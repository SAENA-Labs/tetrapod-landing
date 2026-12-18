import { useRef, type CSSProperties } from "react";
import { site } from "./content";
import type { Locale } from "./catalog";

const art = [
  <g key="board" stroke="#16121e" strokeWidth="3" strokeLinejoin="round">
    <path fill="#ad99ff" d="M13 11H87V82H49L43 89H13Z" />
    <path fill="#171420" d="M28 26H72V69H28Z" />
    <path stroke="#b19bff" strokeWidth="7" d="M50 34V48L36 57M50 48L64 57" />
    <path d="M34 18V27M44 18V27M54 18V27M64 18V27M35 69V77M45 69V77M55 69V77M65 69V77M20 32H28M20 45H28M20 58H28M72 32H81M72 45H81M72 58H81" />
  </g>,
  <g key="orbit">
    <circle fill="#fcbe56" cx="49" cy="49" r="32" />
    <path fill="none" stroke="#281934" strokeWidth="4" d="M20 34C27 40 30 36 39 36S47 43 53 43S64 38 80 51M18 48Q30 40 42 50T78 62" />
    <path fill="none" stroke="#c4a4ff" strokeWidth="7" d="M26 32C-30 10 46 96 88 78Q98 74 80 55" />
    <path fill="#fb826d" d="M80 6L83 16L93 20L83 24L80 34L76 24L66 20L76 16Z" />
  </g>,
  <g key="pod">
    <path fill="#6d28d9" d="M35 8H65L60 43L94 55L77 84L50 61L23 84L6 55L40 43Z" />
    <path fill="#aa8bea" d="M50 46L35 9L40 43L6 55Z" />
    <path fill="#1d152e" d="M50 61L60 92H40Z" />
  </g>,
  <g key="document" stroke="#23132c" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
    <path fill="#fff2d6" d="M22 8H58L78 31V90H22Z" />
    <path fill="#ea91f3" d="M58 8V31H78" />
    <path d="M34 28H47M34 40H65M34 52H65M34 64H50" />
    <circle cx="70" cy="75" r="17" fill="#8af1cf" />
    <path d="M62 74L68 81L78 68" fill="none" />
  </g>,
  <g key="spark" fill="#ffa9d1">
    <path d="M41 6H59L56 36L78 14L90 28L63 44L94 41V59L63 56L89 75L76 88L56 63L59 94H41L44 63L22 88L10 74L37 56L6 59V41L37 44L11 26L23 14L44 36Z" />
    <circle cx="50" cy="50" r="8" fill="#18141d" />
  </g>,
  <g key="array" stroke="#120e22" strokeWidth="3" strokeLinejoin="round">
    <path fill="#9ab3ff" d="M7 60L50 39L93 60V70L50 92L7 70Z" />
    <path fill="#ffbabb" d="M7 44L50 23L93 44V54L50 76L7 54Z" />
    <path fill="#c6f881" d="M7 28L50 7L93 28V38L50 60L7 38Z" />
    <path d="M7 28L50 50L93 28M50 50V60M50 66V76M50 82V92" fill="none" />
  </g>,
];

const spots = [
  [9, 34, 10, -28], [21, 78, 8, 32], [82, 20, 9, 16], [90, 63, 10, -16],
  [55, 88, 6, 27], [36, 12, 8, -8], [72, 77, 6, 14], [7, 88, 5, -9],
  [95, 40, 5, -20], [60, 18, 5, 20], [19, 12, 5, -27], [13, 61, 4, 22],
];

export function Orbit({ lang, open }: { lang: Locale; open: () => void }) {
  const c = site[lang];
  const field = useRef<HTMLDivElement>(null);
  return (
    <section id="pilot" className="orbit sticky top-0 isolate grid place-items-center overflow-hidden"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        field.current!.style.translate = (0.5 - event.clientX / innerWidth) * 4 + "vw " +
          (0.5 - event.clientY / innerHeight) * 3 + "vh";
      }}>
      <div ref={field} className="stickers absolute inset-0 pointer-events-none" aria-hidden="true">
        <svg className="stars absolute inset-0 size-full" viewBox="0 0 1000 650" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 156 }, (_, i) => {
            const x = 500 + 530 * Math.sin(i * 19.3);
            const y = 325 + 350 * Math.cos(i * 3.8);
            return i % 8 ? <circle key={i} cx={x} cy={y} r={i % 3 ? 0.72 : 1.35} /> : (
              <path key={i} transform={"translate(" + x + " " + y + ")"} d="M0-12Q0 0 9 0Q0 0 0 12Q0 0-9 0Q0 0 0-12" />
            );
          })}
        </svg>
        {spots.map(([x, y, width, rotate], i) => (
          <div key={i} className="sticker" style={{
            left: x + "%", top: y + "%", width: width + "vmax", rotate: rotate + "deg",
            "--delay": -i * 1.1 + "s", "--speed": 6 + i % 5 + "s",
          } as CSSProperties}>
            <svg viewBox="0 0 100 100" overflow="visible">
              {art[i % art.length]}
            </svg>
          </div>
        ))}
      </div>
      <div className="invitation text-center">
        <p className="eyeline">{c.launch}</p>
        <h2>{c.invite[0]}<br />{c.invite[1]}</h2>
        <button className="capsule" onClick={open} aria-haspopup="dialog">{c.plan}<span>↗</span></button>
      </div>
    </section>
  );
}
