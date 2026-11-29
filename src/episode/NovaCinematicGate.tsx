import React from "react";
import {AbsoluteFill,interpolate,useCurrentFrame} from "remotion";
import {CharacterRigV2} from "../engine/character/CharacterRigV2";
import {sampleCharacterRig} from "../engine/character/rig";

const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
export const NovaCinematicGate:React.FC=()=>{
 const f=useCurrentFrame(); const t=f/30;
 const shot=f<90?0:f<180?1:2;
 const cam=shot===0?{x:0,y:0,s:1}:shot===1?{x:-220,y:-230,s:1.42}:{x:-420,y:-400,s:1.8};
 const move=interpolate(f,[0,95,180,270],[0,90,170,220],clamp);
 const reach=interpolate(f,[105,145,170],[0,1,1],clamp);
 const a=sampleCharacterRig({frame:f,fps:30,root:{x:300+move*.35,y:1450},gait:f<100?"walk":undefined,gaitFade:f<100?1:0,action:f<100?"walk":f<150?"reach":"hold",actionProgress:interpolate(f,[100,150],[0,1],clamp),facing:"right",expression:f<100?"worried":f<150?"surprised":"happy",reachTarget:{x:520,y:1300},reachAmount:reach});
 const b=sampleCharacterRig({frame:f,fps:30,root:{x:790,y:1450},facing:"left",action:f<115?"idle":"react",actionProgress:interpolate(f,[115,165],[0,1],clamp),expression:f<115?"neutral":"surprised"});
 const par=Math.sin(f/90)*18;
 return <AbsoluteFill style={{background:"#07111e",overflow:"hidden"}}>
  <svg viewBox="0 0 1080 1920" style={{width:"100%",height:"100%"}}>
   <defs>
    <linearGradient id="sky2" x2="0" y2="1"><stop stopColor="#101e38"/><stop offset=".58" stopColor="#536579"/><stop offset="1" stopColor="#d18b62"/></linearGradient>
    <radialGradient id="moon2"><stop stopColor="#fff5d5" stopOpacity=".9"/><stop offset="1" stopColor="#ffd58c" stopOpacity="0"/></radialGradient>
    <linearGradient id="floor2" x2="0" y2="1"><stop stopColor="#52616a"/><stop offset="1" stopColor="#172532"/></linearGradient>
   </defs>
   <rect width="1080" height="1920" fill="url(#sky2)"/>
   <circle cx="820" cy="390" r="250" fill="url(#moon2)"/>
   <circle cx="820" cy="390" r="70" fill="#fff0c8" opacity=".9"/>
   <g opacity=".42" fill="#172a3c">
    <path d={`M0 1180 Q120 930 240 1170 Q370 850 520 1170 Q650 970 790 1170 Q930 900 1080 1140 L1080 1600 L0 1600Z`} transform={`translate(${par} 0)`}/>
   </g>
   <g opacity=".65" fill="#24394b">
    {Array.from({length:8},(_,i)=><path key={i} d={`M${i*165-20} 1240 l-35 -250 l35 -80 l35 80 l-20 250Z`} />)}
   </g>
   <path d="M0 1430 Q280 1370 540 1440 Q820 1510 1080 1400 L1080 1920 L0 1920Z" fill="url(#floor2)"/>
   <path d="M0 1590 Q540 1500 1080 1590" fill="none" stroke="#b6a18d" strokeWidth="5" opacity=".18"/>
   <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.s})`}>
    <ellipse cx="520" cy="1300" rx="105" ry="105" fill="#ffc76b" opacity={.12+Math.sin(f/8)*.04}/>
    <circle cx="520" cy="1300" r="43" fill="#ffd98b" stroke="#fff1c8" strokeWidth="8"/>
    <path d="M0 1450 Q540 1390 1080 1450" fill="none" stroke="#c7b39b" strokeWidth="3" opacity=".25"/>
    <CharacterRigV2 frame={a} time={t} accent="#e9a45d" gaze={{x:1,y:0}}/>
    <CharacterRigV2 frame={b} time={t+1.2} accent="#73c5d1" gaze={{x:-1,y:0}}/>
   </g>
   <rect width="1080" height="1920" fill="none" stroke="#fff" strokeOpacity=".06" strokeWidth="24"/>
  </svg>
  <AbsoluteFill style={{background:"radial-gradient(ellipse at center,transparent 42%,rgba(0,0,0,.46) 100%)",pointerEvents:"none"}}/>
 </AbsoluteFill>;
};
