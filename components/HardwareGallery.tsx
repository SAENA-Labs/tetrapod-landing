'use client';
import {useState} from 'react';
const views=[{slug:'mini-box',name:'sLLM Mini Box',kind:'03 / LOCAL INFERENCE',kindKo:'03 / 로컬 추론'},{slug:'gpu-ace',name:'GPU ACE',kind:'04 / INFERENCE ACCELERATION',kindKo:'04 / 추론 가속'}];
export default function HardwareGallery({locale,title}:{locale:'en'|'ko';title:string}) {
 return <section className="hardware" id="hardware"><p className="eyebrow"><i/>MACHINE ROOM / 02</p><h2>{title}</h2><div className="hardware-grid">{views.map(item=><article key={item.slug}><HardwareImage slug={item.slug}/><p>{locale==='en'?item.kind:item.kindKo}</p><h3>{item.name}</h3></article>)}</div></section>;
}
function HardwareImage({slug}:{slug:string}) {
 const [fallback,setFallback]=useState(false);
 return <div className={'hardware-art '+slug}>{!fallback&&<img loading="lazy" alt="" src={'/images/'+slug+'.webp'} onError={()=>setFallback(true)}/>}<div className="hardware-shape" aria-hidden="true"><span/><span/><span/><span/></div></div>;
}
