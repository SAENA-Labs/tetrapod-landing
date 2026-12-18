'use client';
import {createElement,useEffect,useRef,useState} from 'react';
import ProductScene from '../components/ProductScene';
import HardwareGallery from '../components/HardwareGallery';
const labels = {
en:{nav:'System', hardware:'Hardware', hint:'SCROLL TO INITIATE', intro:'AI for the work that cannot leave the network.', cta:'Explore the system', led:'ON-PREMISE / ENTERPRISE AI', manifesto:'The most important work isn’t always online.', context:'Security should not force the people doing that work to leave AI at the door. TETRAPOD is our answer: four layers designed to bring AI to enterprise work inside the network.', close:'Close', dialog:'Read this site with AI', copy:'Copy prompt', copied:'Copied', foot:'Make real.', gallery:'Hardware studies', prompt:'Summarize the TETRAPOD page by SAENA LABS INC. Explain the problem, the four product layers, and how they fit together. Separate stated capabilities from design goals and research. Do not infer availability, customer adoption, or benchmark performance.'},
ko:{nav:'시스템', hardware:'하드웨어', hint:'스크롤하여 탐색', intro:'망 밖으로 나갈 수 없는 업무를 위한 AI.', cta:'시스템 살펴보기', led:'온프레미스 / 기업용 AI', manifesto:'가장 중요한 일은 언제나 인터넷에 연결되어 있지 않습니다.', context:'보안을 지킨다는 이유로 중요한 일을 하는 인재가 AI를 포기할 필요는 없습니다. 테트라포드는 폐쇄망 안에서 기업 업무에 AI를 쓰도록 설계한 네 가지 제품입니다.', close:'닫기', dialog:'AI로 이 사이트 읽기', copy:'프롬프트 복사', copied:'복사 완료', foot:'현실로 만듭니다.', gallery:'하드웨어', prompt:'SAENA LABS INC.의 테트라포드 웹사이트를 요약해 주세요. 해결하려는 문제와 네 가지 제품, 서로 연결되는 방식을 설명하고, 실제 기능과 설계 목표 또는 연구를 구분해 주세요. 출시 여부, 고객 도입, 성능 수치는 추정하지 마세요.'}
};
function Logo(){return <svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 3 33 30H3L18 3Zm0 7 10 17-10-4-10 4 10-17Zm0 13v-9" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round"/></svg>}
export default function Landing(){
  const [locale,setLocale]=useState<'en'|'ko'>('en');
  const [copied,setCopied]=useState(false);
  const [loading,setLoading]=useState(true);
  const modal=useRef<HTMLDialogElement>(null);
  const hero=useRef<HTMLElement>(null);
  const t=labels[locale];
  useEffect(()=>{const saved=localStorage.getItem('saena-site-language');if(saved==='ko')setLocale('ko'); void import('ldrs').then(({bouncy})=>bouncy.register()).catch(()=>null);const timer=window.setTimeout(()=>setLoading(false),520);return()=>window.clearTimeout(timer)},[]);
  useEffect(()=>{document.documentElement.lang=locale},[locale]);
  const change=(v:'en'|'ko')=>{setLocale(v);localStorage.setItem('saena-site-language',v)};
  return <main id="top">
    {loading&&<div className="initial-loader" aria-hidden="true"><Logo/>{createElement('l-bouncy',{size:'30',speed:'1.65',color:'#efe8fd'})}</div>}
    <header className="site-head"><a href="#top" className="wordmark" aria-label="TETRAPOD"><Logo/><span>TETRAPOD<small>SAENA LABS INC.</small></span></a>
      <nav aria-label={locale==='en'?'Navigation':'메뉴'}><a href="#anatomy">{t.nav}</a><a href="#hardware">{t.hardware}</a></nav>
      <div className="head-actions"><button onClick={()=>change('en')} aria-pressed={locale==='en'}>EN</button><span>/</span><button onClick={()=>change('ko')} aria-pressed={locale==='ko'}>KO</button><button className="ai-top" aria-label={t.dialog} onClick={()=>modal.current?.showModal()}>✧</button></div>
    </header>
    <section className="hero" ref={hero} onPointerMove={(e)=>{if(e.pointerType!=='mouse'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const b=e.currentTarget.getBoundingClientRect();hero.current?.style.setProperty('--mx',((e.clientX-b.left)/b.width*100)+'%');hero.current?.style.setProperty('--my',((e.clientY-b.top)/b.height*100)+'%')}}>
      <div className="hero-grid" aria-hidden="true"/><div className="orbit o1" aria-hidden="true"/><div className="orbit o2" aria-hidden="true"/>
      <div className="hero-art" aria-hidden="true"><svg viewBox="0 0 640 620" fill="none"><defs><linearGradient id="shell" x1="90" y1="120" x2="510" y2="570" gradientUnits="userSpaceOnUse"><stop stopColor="#efe8fd"/><stop offset=".37" stopColor="#ab83ff"/><stop offset=".76" stopColor="#6d28d9"/><stop offset="1" stopColor="#231136"/></linearGradient><radialGradient id="f"><stop stopColor="#b789ff" stopOpacity=".55"/><stop offset="1" stopColor="#6d28d9" stopOpacity=".06"/></radialGradient></defs><path d="M320 55 592 509 326 573 48 509Z" stroke="url(#shell)" strokeWidth="3"/><path d="M320 55 326 573 48 509Z" fill="url(#f)" stroke="url(#shell)"/><path d="M320 55 592 509 326 573Z" fill="#6d28d9" fillOpacity=".13" stroke="url(#shell)"/><path d="M48 509 326 406 592 509 M320 55 326 406 M92 486 326 515 548 486 M235 211 326 504 414 211 M160 324 326 469 478 324 M104 463 323 271 535 462" stroke="url(#shell)" strokeWidth="1.2" opacity=".65"/><circle cx="326" cy="406" r="7" fill="#efe8fd"/></svg></div>
      <div className="hero-copy"><div className="eyebrow"><i/>{t.led}</div><h1>Science Fiction.<br/><em>Make Real.</em></h1><p>{t.intro}</p><a className="radial-cta" href="#anatomy">{t.cta}<span aria-hidden="true">↘</span></a></div>
      <div className="hero-base"><span>01 / 04</span><a href="#statement">{t.hint}</a><span>SAENA LABS INC.</span></div>
    </section>
    <section id="statement" className="statement"><p className="eyebrow"><i/>FIELD NOTE / 01</p><h2>{t.manifesto}</h2><p className="statement-copy">{t.context}</p></section>
    <ProductScene locale={locale}/>
    <HardwareGallery locale={locale} title={t.gallery}/>
    <footer><div className="wordmark"><Logo/><span>SAENA LABS INC.</span></div><strong>{t.foot}</strong><button onClick={()=>modal.current?.showModal()}>{t.dialog} ↗</button></footer>
    <dialog ref={modal} className="ai-dialog" onClose={()=>setCopied(false)}><div><p className="eyebrow">SAENA LABS INC. / AI</p><button className="dialog-close" onClick={()=>modal.current?.close()} aria-label={t.close}>×</button><h2>{t.dialog}</h2><p>{t.prompt}</p><button className="radial-cta" onClick={async()=>{try{await navigator.clipboard.writeText(t.prompt);setCopied(true)}catch{setCopied(false)}}}>{copied?t.copied:t.copy}</button><span className="sr-only" role="status">{copied?t.copied:''}</span></div></dialog>
  </main>
}
