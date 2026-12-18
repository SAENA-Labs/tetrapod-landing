import React from 'react';
import { AbsoluteFill, Composition, Img, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';
type ShotProps={asset:string;product:string};
const Shot:React.FC<ShotProps>=({asset,product})=>{
 const frame=useCurrentFrame();
 const opacity=interpolate(frame,[0,13,126,149],[0,1,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const scale=interpolate(frame,[0,149],[1.13,1.03],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 return <AbsoluteFill style={{background:'#08070c',color:'#efe8fd',fontFamily:'Arial,sans-serif',overflow:'hidden'}}>
 <AbsoluteFill style={{opacity}}><Img src={staticFile(asset)} style={{width:'100%',height:'100%',objectFit:'cover',transform:'scale('+scale+')'}}/>
 <AbsoluteFill style={{background:'linear-gradient(90deg, rgba(8,7,12,.94), transparent 74%)',justifyContent:'end',padding:'80px 100px'}}>
 <p style={{fontSize:20,letterSpacing:7,color:'#d6bef8'}}>TETRAPOD / SAENA LABS INC.</p>
 <h1 style={{fontSize:90,letterSpacing:-5,margin:'6px 0 20px'}}>{product}</h1></AbsoluteFill></AbsoluteFill></AbsoluteFill>
};
const Root=()=> <><Composition id="MiniBox" component={Shot} fps={30} width={1920} height={1080} durationInFrames={150} defaultProps={{asset:'images/mini-box.webp',product:'sLLM Mini Box'}}/><Composition id="GPUACE" component={Shot} fps={30} width={1920} height={1080} durationInFrames={150} defaultProps={{asset:'images/gpu-ace.webp',product:'GPU ACE'}}/></>;
registerRoot(Root);
