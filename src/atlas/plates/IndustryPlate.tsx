import v from "./Sectors.module.css";

const marks = (n:number)=>Array.from({length:n},(_,i)=>i);
const cross = "M-8 0H8M0 -8V8";

function Bearing({verified}:{verified:boolean}) {
  return <>
    <g transform="translate(183 142)">
      <circle r="112" className={v.steel}/>
      {[105,102,75,71,57,51].map(r=><circle r={r} key={r}/>)}
      {marks(24).map(i=><g key={i} transform={`rotate(${i*15+7.5}) translate(0 -88.5)`}>
        <circle r="10.5" className={verified || i<22 ? v.live:v.gap}/>
        <path d={verified || i<22 ? "M-6 0a6 6 0 0 1 6-6":"M-4 -4L4 4M4 -4L-4 4"}/>
      </g>)}
      <path d="M-126 0H126M0 -126V126" className={v.axis}/>
      <circle r="19"/><path d={cross}/>
    </g>
    <path d="M146 53L114 17H360L406 61M295 142H588M183 254H559M183 30H559" className={v.axis}/>
    <g transform="translate(359 44)">
      <path d="M22 0H159L180 22V174L159 196H22L0 175V21Z" className={v.steel}/>
      <path d="M19 8H160L172 23V172L158 188H21L9 176V23Z"/>
      <path d="M36 9V187M142 9V187M0 63H180M0 132H180"/>
      {marks(6).map(i=><g key={i} transform={`translate(${51+i*15.6} 14)`}>
        <rect width="8" height="43" rx="2"/><rect y="123" width="8" height="43" rx="2"/>
      </g>)}
      {marks(24).map(i=><rect key={i} className={i<22||verified ? v.live:v.gap}
        x={15+i%12*12.7} y={76+Math.floor(i/12)*24} width="8.5" height="18"/>)}
    </g>
  </>;
}

function Flange({verified}:{verified:boolean}) {
  return <>
    <path d="M43 141H595M165 23V260M470 23V260M165 41H470M165 241H470" className={v.axis}/>
    {[165,470].map((x,i)=><g key={i} transform={`translate(${x} 141)`}>
      <circle r="101" className={v.steel}/>
      {[94,61,54,44].map(r=><circle key={r} r={r}/>)}
      <circle r="78" className={v.axis}/>
      {marks(8).map(k=><circle className={v.axis} key={k} transform={`rotate(${45*k+22.5})`} cy="-78" r="10"/>)}
      {marks(i===0||verified ? 8:6).map(k=><g transform={`rotate(${k*(i===0||verified?45:60)+22.5}) translate(0 -78)`} key={k}>
        <circle r="13"/><circle r="9" className={i===0? v.steel : v.live}/>
        <path d={cross} className={v.axis}/>
      </g>)}
      <text textAnchor="middle" y="11">{i===0||verified?"C":"B"}</text>
    </g>)}
    <path d="M278 87H355M278 195H355M290 82V92M343 82V92M290 190V200M343 190V200"/>
    <text textAnchor="middle" x="318" y="151" className={v.ink}>{verified?"=":"≠"}</text>
  </>;
}

function Lot({verified}:{verified:boolean}) {
  const until=verified ? 19:10;
  return <>
    <g transform="translate(71 30)">
      <path d="M0 0H201L229 24V147H0Z" className={v.steel}/>
      <path d="M0 25H229M76 25V147M153 25V147M0 3L25 25M76 2L101 25M151 2L176 25M103 0V22"/>
      {[38,114,191].map((x,i)=><g key={i} transform={`translate(${x} 64)`}>
        <rect x="-26" y="-18" width="52" height="73" rx="2"/>
        <text textAnchor="middle" y="18">{verified?"B":"A"}</text>
        {marks(12).map(j=><path key={j} strokeWidth={1+j%3*.5} d={`M${j*3.5-19} 27v16`}/>)}
      </g>)}
    </g>
    <g transform="translate(410 79)">
      <path d="M0 0H141V94H0Z" className={v.steel}/>
      <rect x="8" y="8" width="125" height="78" className={v.axis}/>
      <text x="71" y="59" textAnchor="middle" className={v.ink}>{verified?"+7":"−2"}</text>
    </g>
    <path d="M71 213H550M71 25V218M550 59V222" className={v.axis}/>
    {marks(20).map(i=><path key={i} d={`M${93+22*i} 204v${i%5?15:23}`}/>)}
    <path d={`M${93+until*22} 196H357`} className={v.broad}/>
    <path d="M357 181V233" className={v.ink}/>
    <circle cx={93+until*22} cy="196" r="6" className={v.live}/>
    <text x="357" y="262" textAnchor="middle">12</text>
    <text x={93+until*22} y="262" textAnchor="middle" className={v.ink}>{until}</text>
  </>;
}

function Site({verified}:{verified:boolean}) {
  return <>
    <path d="M42 242H600M51 251H375M72 242V46H91V242M45 46H380V60H45ZM72 46L85 19L321 46M230 60V94M217 108L230 94L243 108"/>
    {marks(8).map(i=><path key={i} d={`M72 ${60+22*i}l19 22m-19 0l19 -22`}/>)}
    {marks(15).map(i=><path key={i} d={`M${45+22*i} 60l11 -14l11 14`}/>)}
    <path d="M112 118H350V242H112ZM112 118L351 242M350 118L112 242" className={v.axis}/>
    {marks(24).map(i=><rect x={117+i%6*39} y={125+Math.floor(i/6)*29} width="32" height="24" key={i}
      className={verified ? v.live:v.gap}/>)}
    <rect x="415" y="53" width="152" height="188" className={v.steel}/>
    <path d="M428 68H550M428 76H475M428 91H550V160H428ZM428 113H550M428 137H550M505 91V160M428 180H490M428 222H550"/>
    <path className={v.ink} d={verified ? "M436 218q48 -56 23 -8c-13 31 34 -38 28 -9s34 -16 19 8q6 -5 29 -3" : "M430 196L445 211M430 211L445 196"}/>
    <path d="M353 207H416M386 207V121H415" className={v.axis}/>
  </>;
}

function Return({verified}:{verified:boolean}) {
  return <>
    <path d="M55 35H578M55 193H578M55 200H578M55 35V231M578 35V231M291 35V227M69 180H281M305 180H565"/>
    {[14,10].map((n,index)=><g key={n} transform={`translate(${index ? 311:66} 56)`}>
      {marks(n).map(i=><g key={i} transform={`translate(${(i%(n/2))*(index ? 48:30)} ${56*Math.floor(i/(n/2))})`}>
        <rect width={index ? 43:26} height="48" className={index && i>7 ? v.gap:v.steel}/>
        <path d="M4 6H20M4 11H15"/>
        {index===1 && i>7 && <path d="M7 18L36 42M7 42L36 18" className={v.ink}/>}
      </g>)}
      <text x={index ? 113:105} y="181" textAnchor="middle">{index?"10 − 2":"14"}</text>
    </g>)}
    <path d="M480 146V178H605V111H581" className={v.axis}/>
    <g transform="translate(456 211)">
      <rect width="37" height="38" className={verified ? v.live:v.gap}/>
      <rect x="44" width="37" height="38" className={verified ? v.live:v.gap}/>
      <text x="40" y="31" textAnchor="middle">{verified?"+2":"?"}</text>
    </g>
  </>;
}

function Grant({verified}:{verified:boolean}) {
  return <>
    {[92,359].map((x,i)=><g key={x} transform={`translate(${x} 28)`}>
      <path d="M8 7H192V227H8ZM16 14H200V234H16Z" className={v.axis}/>
      <path d="M0 0H145L185 40V220H0Z" className={v.steel}/>
      <path d="M145 0V40H185M16 17H111M16 27H96M16 46H66M16 120H169V166H16ZM16 143H169M61 120V166M131 120V166"/>
      <rect x="16" y="60" width="153" height="47" className={i ? v.live:v.steel}/>
      <text x="93" y="95" textAnchor="middle">{i && !verified ? "B":"A"}</text>
      <path d="M16 184H93M16 195H74M16 206H87"/>
      <circle cx="142" cy="192" r="21" className={i && !verified ? v.gap:v.ink}/>
      <path d={i&&!verified ? "M132 182L152 202M132 202L152 182":"M131 192L139 200L154 184"} className={v.ink}/>
    </g>)}
    <path d="M262 112H375" className={v.axis}/>
  </>;
}

// The adjoining register is the text equivalent of every drawing.
export default function IndustryPlate({index,verified}:{index:number; verified:boolean}) {
  const Drawing=[Bearing,Flange,Lot,Site,Return,Grant][index];
  return (
    <svg className={v.plan} viewBox="0 0 640 282" aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 28V11H28M612 11H629V28M11 254V271H28M612 271H629V254"/>
      {marks(31).map(i=><path key={i} d={`M${20+20*i} 1v${i%5?4:8}M${20+20*i} 281v-${i%5?4:8}`} className={v.axis}/>)}
      <Drawing verified={verified}/>
    </svg>
  );
}
