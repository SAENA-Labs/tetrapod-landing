// The rear feet and crown share one continuous casting. The fourth arm projects
// toward the reader and ends in the machined lock face.
const casting = "M199 125 Q196 163 165 181 L95 222 C64 241 120 354 154 343 L230 313 Q277 294 325 307 L395 326 C435 337 500 238 464 218 L389 181 Q356 165 351 125Z";

function Stops({ colors }: { colors: string[] }) {
  return colors.map((color, i) => (
    <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
  ));
}

function Definitions() {
  const steel = ["#373647", "#a6a5b5", "#fff", "#eeeef9", "#b2b1bf", "#5f5f72", "#282633", "#b2aec0", "#f7f6ff", "#9592a7"];
  return (
    <defs>
      <clipPath id="ts-shell"><path d={casting} /></clipPath>
      <filter id="ts-fall" x="-60%" y="-200%" width="220%" height="500%">
        <feGaussianBlur stdDeviation="11" />
      </filter>
      <radialGradient id="ts-ground">
        <stop stopColor="#17132e" stopOpacity=".71" />
        <stop offset="1" stopColor="#322556" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ts-violet" x1="0" y1="0" x2=".12" y2="1">
        <Stops colors={["#b194ff", "#9060fb", "#6d28d9", "#461899", "#1d0748"]} />
      </linearGradient>
      <linearGradient id="ts-upper">
        <stop stopColor="#340e7e" />
        <stop offset=".12" stopColor="#8245ed" />
        <stop offset=".26" stopColor="#d3c1ff" />
        <stop offset=".31" stopColor="#ad8aff" />
        <stop offset=".52" stopColor="#7b3bfa" />
        <stop offset=".75" stopColor="#5b1bca" />
        <stop offset=".92" stopColor="#361182" />
        <stop offset="1" stopColor="#c08eff" />
      </linearGradient>
      <radialGradient id="ts-joint" cx=".33" cy=".18" r=".75">
        <Stops colors={["#ad8aff", "#7935ed", "#5612c0", "#2d0e71", "#170733"]} />
      </radialGradient>
      <linearGradient id="ts-arm" x1="0" y1="0" x2=".28" y2="1">
        <Stops colors={["#5820ab", "#a473fa", "#c9adff", "#9d69ff", "#7330ea", "#461498", "#20054f", "#441197"]} />
      </linearGradient>
      <linearGradient id="ts-leg" x1=".8" y1="0" x2=".36" y2="1">
        <Stops colors={["#ddcaff", "#9556ff", "#7732eb", "#4d10a3", "#1e0747", "#381269"]} />
      </linearGradient>
      <linearGradient id="ts-nose" x1=".01" x2=".97" y1=".8" y2=".28">
        <Stops colors={["#1f0754", "#4720ad", "#7938ed", "#9062ec", "#c4a6ff", "#a274ff", "#7331df", "#441491", "#260960"]} />
      </linearGradient>
      <linearGradient id="ts-steel" x1="0" x2=".36" y1="0" y2="1">
        <Stops colors={steel} />
      </linearGradient>
      <linearGradient id="ts-wire">
        <Stops colors={steel} />
      </linearGradient>
      <linearGradient id="ts-shackle" x1="0" y1="0" x2="1" y2=".48">
        <Stops colors={["#37364b", "#acafc2", "#f6f7ff", "#b4b2c5", "#7d7a8c", "#484558", "#88889b", "#f6f4ff", "#bab6cb", "#484453"]} />
      </linearGradient>
      <linearGradient id="ts-dark" x1=".15" y1="0" x2=".78" y2="1">
        <Stops colors={["#14101c", "#53475e", "#272331", "#0d0d16", "#211b34"]} />
      </linearGradient>
      <linearGradient id="ts-face" x1=".13" y1="0" x2=".83" y2="1">
        <Stops colors={["#f9f9ff", "#d7d8e0", "#aaa9be", "#efeff4", "#a5a6be"]} />
      </linearGradient>
      <radialGradient id="ts-glow">
        <stop stopColor="#fcfaff" stopOpacity=".85" />
        <stop offset="1" stopColor="#faf2ff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ts-crown" x1="0" y1="0" x2="0" y2="1">
        <Stops colors={["#7340cb", "#b591ff", "#d6c3ff", "#dbc9ff"]} />
      </linearGradient>
    </defs>
  );
}

function Crown() {
  return (
    <>
      <ellipse cx="275" cy="125" rx="76" ry="19" fill="url(#ts-crown)" stroke="#ecdcff" strokeWidth="1.2" />
      <ellipse cx="275" cy="125" rx="72" ry="16.5" stroke="#865ad4" strokeWidth=".8" fill="none" />
      {[231, 319].map((x) => (
        <g key={x} transform={"translate(" + x + " 121)"}>
          <ellipse cy="4" rx="22" ry="7" fill="#5a23b3" />
          <rect x="-21" y="0" width="42" height="4" fill="url(#ts-wire)" />
          <ellipse cy="3" rx="21" ry="5.8" fill="url(#ts-wire)" />
          <ellipse rx="21" ry="5.8" fill="url(#ts-face)" stroke="#fff" />
          <ellipse rx="17" ry="4.6" fill="#151126" />
        </g>
      ))}
      <path d="M231 121V73a44 44 0 0 1 88 0v48" fill="none" stroke="url(#ts-shackle)" strokeWidth="28" />
      {[231, 319].map((x) => (
        <path key={x} transform={"translate(" + x + " 73)"} d="M-14 0h28v48q-12 6-28 0Z" fill="url(#ts-wire)" />
      ))}
      <g fill="none">
        <path stroke="url(#ts-wire)" strokeWidth="28" d="M231 73a44 44 0 0 1 88 0" opacity=".42" />
        <path stroke="white" opacity=".78" strokeWidth="3.4" d="M223 121V73a52 52 0 0 1 104 0v48" />
        <path stroke="#0c0825" opacity=".4" strokeWidth="2.3" d="M239 121V73a36 36 0 0 1 72 0v48" />
        <path stroke="#fff" strokeWidth="1.3" d="M244.3 121V73a30.7 30.7 0 0 1 61.4 0v48" />
        <path stroke="#fff" strokeWidth="1" d="M218 120V73a57 57 0 0 1 114 0v47" />
        <path stroke="#18122b" strokeWidth="2" opacity=".35" d="M217 110q13 6 28 0m60 0q13 6 28 0" />
      </g>
    </>
  );
}

function Foot({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <ellipse rx="23" ry="68" fill="#2d105f" />
      <ellipse rx="22" ry="66" fill="url(#ts-steel)" />
      <ellipse cx="1" rx="20" ry="63" fill="url(#ts-dark)" stroke="#e9e1ff" strokeWidth=".8" />
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx="1" rx={17 - 1.75 * i} ry={55 - 5.5 * i} fill="none" stroke="#c4c3db" opacity=".36" strokeWidth=".6" />
      ))}
    </g>
  );
}

function LockFace() {
  return (
    <g transform="translate(304 297) rotate(-16) scale(1 .87)">
      <circle r="87" fill="#2b0e5b" />
      <circle r="85" fill="url(#ts-steel)" stroke="#d7c4ff" strokeWidth="1.5" />
      <circle r="81" fill="url(#ts-dark)" stroke="#13131d" />
      <circle r="74.5" fill="url(#ts-steel)" stroke="#09090e" strokeWidth="2" />
      <circle r="69" fill="url(#ts-face)" stroke="#fafaff" />
      <g fill="none" stroke="#383645">
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} r={47 + 2 * i} opacity=".25" strokeWidth=".5" />
        ))}
        {Array.from({ length: 60 }, (_, i) => (
          <path key={i} transform={"rotate(" + i * 6 + ")"} d={i % 5 ? "M0 57v6" : "M0 51v12"} strokeWidth={i % 5 ? 1 : 2.4} />
        ))}
      </g>
      <circle r="43" fill="url(#ts-dark)" />
      <circle r="39" fill="url(#ts-steel)" stroke="#302938" strokeWidth=".7" />
      <circle r="34" fill="#411589" />
      <circle r="33" fill="url(#ts-joint)" />
      <g transform="rotate(16)">
        <path d="M-5 1a11 11 0 1 1 10 0l4.5 20h-19Z" fill="#100d20" stroke="#b188ff" strokeWidth="1.5" />
        <path d="M-7 17h14l1 3H-8Z" fill="#61517f" />
        <path d="M-8-12Q-4-21 5-16" stroke="#77718a" fill="none" />
      </g>
    </g>
  );
}

export default function Lock() {
  return (
    <svg viewBox="0 0 558 405" fill="none" focusable="false" aria-hidden="true">
      <Definitions />
      <g fill="url(#ts-ground)">
        <ellipse cx="279" cy="338" rx="252" ry="42" opacity=".44" />
        <ellipse cx="310" cy="364" rx="112" ry="14" opacity=".85" />
        <ellipse cx="174" cy="342" rx="78" ry="9" />
        <ellipse cx="415" cy="327" rx="63" ry="9" opacity=".74" />
        <ellipse cx="302" cy="344" rx="185" ry="21" filter="url(#ts-fall)" />
      </g>
      <path d={casting} fill="url(#ts-violet)" />
      <g clipPath="url(#ts-shell)">
        <path d="M148 172H399L377 251 179 235Z" fill="url(#ts-joint)" />
        <path d="M195 103H354L358 187Q277 213 175 180Z" fill="url(#ts-upper)" />
        <path d="M61 230L184 163Q266 185 237 321L122 368Z" fill="url(#ts-arm)" />
        <path d="M351 165L508 210 421 350 318 313Q308 206 351 165Z" fill="url(#ts-leg)" />
        <ellipse cx="267" cy="198" rx="87" ry="47" fill="#7836e6" filter="url(#ts-fall)" />
        <ellipse cx="227" cy="167" rx="38" ry="71" fill="url(#ts-glow)" opacity=".62" />
        <path d="M100 236L162 202Q194 181 205 146" stroke="#fcf6ff" opacity=".52" strokeWidth="4" filter="url(#ts-fall)" />
        <path d="M385 183L460 221M93 225L164 187" stroke="#eaceff" strokeWidth="3" opacity=".6" />
        <g stroke="#260742" strokeWidth="1.6" opacity=".54">
          <path d="M194 140Q270 174 361 140" />
          <path d="M127 199C97 225 143 336 201 331" />
          <path d="M434 197C469 225 403 332 364 321" />
        </g>
        <g stroke="#d8b8ff" strokeWidth="1" opacity=".72">
          <path d="M194 142Q270 176 361 142" />
          <path d="M129 199C99 225 145 336 203 331" />
          <path d="M432 197C467 225 401 332 362 321" />
        </g>
        <path d="M103 212C73 238 133 359 170 342M453 209C490 230 411 343 381 319" stroke="url(#ts-steel)" strokeWidth="8" />
        <ellipse cx="302" cy="290" rx="107" ry="71" fill="#16052b" filter="url(#ts-fall)" opacity=".68" />
      </g>
      <Foot transform="translate(124 282) rotate(-26.5)" />
      <Foot transform="translate(430 272) rotate(32.5)" />
      <Crown />
      <path d="M189 239C177 190 210 164 262 162C306 161 341 179 356 214L386 271C405 330 346 379 273 368Q232 358 219 321Z" fill="url(#ts-nose)" />
      <path d="M192 224C204 174 251 160 306 177" stroke="#e6d4ff" strokeWidth="2" opacity=".75" />
      <path d="M201 272C175 185 322 154 360 222" stroke="#48359d" strokeWidth="1.5" opacity=".66" />
      <path d="M202 275C176 188 323 157 361 225" stroke="#dacaff" strokeWidth="1" opacity=".7" />
      <path d="M209 303C183 222 336 175 378 256" stroke="url(#ts-wire)" strokeWidth="6" />
      <ellipse cx="252" cy="196" rx="55" ry="22" transform="rotate(-23 252 196)" fill="url(#ts-glow)" opacity=".42" />
      <LockFace />
    </svg>
  );
}
