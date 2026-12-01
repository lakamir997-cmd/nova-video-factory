import React from "react";
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {createVisualDirection} from "../engine/visual-director";
import type {VisualScene} from "../engine/visual-director";
import {examNightScenario} from "./fixtures/examNightScenario";
import {deriveMotionCameraPlan} from "../engine/motion-camera/director";
import {PERSIAN_FONT_FAMILY} from "../engine/typography/config";

export const EXAM_NIGHT_VISUAL_DIRECTION=createVisualDirection({
  scenario:examNightScenario,
  environmentId:"exam-control-tower",
});
export const EXAM_NIGHT_DURATION_FRAMES=EXAM_NIGHT_VISUAL_DIRECTION.durationSeconds*30;

const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const font=PERSIAN_FONT_FAMILY;

const Label:React.FC<{children:string;color:string}> = ({children,color})=>
  <div dir="rtl" style={{fontFamily:font,fontSize:24,fontWeight:800,color,letterSpacing:".2px"}}>{children}</div>;
const Heading:React.FC<{children:string;size?:number;color?:string}> = ({children,size=64,color="#f5f6f2"})=>
  <div dir="rtl" style={{fontFamily:font,fontSize:size,fontWeight:900,color,lineHeight:1.35,textAlign:"right"}}>{children}</div>;

const Radar:React.FC<{accent:string}> = ({accent})=>{
 const f=useCurrentFrame();
 return <svg viewBox="0 0 700 700" width="700" height="700">
  {[120,230,340].map(r=><circle key={r} cx="350" cy="350" r={r} fill="none" stroke={accent} strokeOpacity=".35" strokeWidth="3"/>)}
  <path d={`M350 350 L${350+340*Math.cos(f/16)} ${350+340*Math.sin(f/16)}`} stroke={accent} strokeWidth="5" strokeLinecap="round" opacity=".9"/>
  {Array.from({length:7},(_,i)=><circle key={i} cx={350+Math.cos(i*1.8+f/30)*(100+i*32)} cy={350+Math.sin(i*1.8+f/30)*(100+i*32)} r={9+(i%3)*3} fill={i%2? "#ffc777":accent}/>)}
 </svg>;
};

const Plane:React.FC<{x:number;y:number;rotation?:number;color:string;scale?:number}> = ({x,y,rotation=0,color,scale=1})=>
 <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
  <path d="M0 -42 L20 28 L0 14 L-20 28 Z" fill={color} stroke="#071522" strokeWidth="4"/>
  <path d="M0 -42 L0 14" stroke="#071522" strokeWidth="3" opacity=".55"/>
 </g>;

export const SceneVisual:React.FC<{scene:VisualScene;index:number}> = ({scene,index})=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const enter=spring({frame:f,fps,config:{damping:18,stiffness:85}});
 const fade=interpolate(f,[0,10,scene.durationSeconds*fps-12,scene.durationSeconds*fps-1],[0,1,1,0],clamp);
 const motionPlan=deriveMotionCameraPlan(scene);
 const motionProgress=interpolate(f,[0,Math.max(1,scene.durationSeconds*fps-1)],[0,1],clamp);
 const motionScale=motionPlan.cameraMove==="push-in"
   ? 1+motionProgress*0.075*motionPlan.intensity
   : motionPlan.cameraMove==="pull-out" ? 1.075-motionProgress*0.075*motionPlan.intensity : 1;
 const drift=motionPlan.cameraMove==="pan-left" ? interpolate(f,[0,scene.durationSeconds*fps],[34,-34],clamp)
   : motionPlan.cameraMove==="pan-right" ? interpolate(f,[0,scene.durationSeconds*fps],[-34,34],clamp)
   : motionPlan.cameraMove==="follow" ? Math.sin(f/(motionPlan.pace==="urgent"?7:15))*12*motionPlan.intensity
   : motionPlan.cameraMove==="orbit" ? Math.sin(f/18)*18*motionPlan.intensity : 0;
 const verticalDrift=motionPlan.cameraMove==="follow" ? Math.cos(f/17)*9*motionPlan.intensity : 0;
 const p=scene.style==="kinetic-type"?"#ffc777":scene.style==="ui-motion"?"#77b8f2":scene.style==="paper-cutout"?"#f29b77":"#65dfc0";
 const bg=["#071522","#111b20","#171323"][index%3];
 const planeX=interpolate(f,[0,scene.durationSeconds*fps],[920,250],clamp);
 const planeY=interpolate(f,[0,scene.durationSeconds*fps],[1120,840],clamp);
 const isTower=scene.role==="hook"||scene.role==="problem";
 return <AbsoluteFill style={{opacity:fade,transform:`translate3d(${drift}px,${verticalDrift}px,0) scale(${motionScale})`,transformOrigin:"50% 50%",willChange:"transform",background:`radial-gradient(circle at 72% 28%, ${p}25, transparent 38%),linear-gradient(150deg,${bg},#071522)`,overflow:"hidden"}}>
  <div style={{position:"absolute",top:120,left:70,right:70,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
   <Label color={p}>NOVA · MINDORA</Label><div style={{width:12,height:12,borderRadius:20,background:p,boxShadow:`0 0 24px ${p}`}}/>
  </div>
  <div style={{position:"absolute",top:270,left:80,right:80,transform:`translateY(${(1-enter)*35}px)`,opacity:enter}}>
   <Label color={p}>{{hook:"شروع ماجرا",problem:"چالش اصلی",insight:"نکته کلیدی",demonstration:"راهکار عملی",takeaway:"جمع‌بندی",cta:"قدم بعدی"}[scene.role]}</Label>
   <div style={{marginTop:24}}><Heading size={index===0?68:58}>{scene.onScreenText[0]??scene.semanticAnchor}</Heading></div>
  </div>
  {isTower&&<div style={{position:"absolute",left:190,top:650,width:700,height:700,opacity:.95,transform:`scale(${.88+enter*.12})`}}><Radar accent={p}/></div>}
  {scene.role==="insight"&&<div style={{position:"absolute",left:210,right:210,top:760,height:430,borderRadius:220,border:`8px solid ${p}`,display:"grid",placeItems:"center",boxShadow:`0 0 90px ${p}33`,transform:`scale(${.8+enter*.2}) rotate(${Math.sin(f/20)*2}deg)`}}>
    <div style={{fontFamily:font,fontSize:260,fontWeight:900,color:p}}>؟</div>
  </div>}
  {scene.role==="demonstration"&&<div style={{position:"absolute",left:90,right:90,top:780,height:690}}>
    <svg viewBox="0 0 900 690" width="100%" height="100%">
     <path d="M80 520 L820 520" stroke="#d9e8e8" strokeOpacity=".35" strokeWidth="8" strokeDasharray="24 18"/>
     <path d="M120 570 L780 570" stroke={p} strokeWidth="5" strokeOpacity=".55"/>
     {[0,1,2].map(i=><g key={i} opacity={interpolate(f,[i*28,i*28+18],[0,1],clamp)}><circle cx={180+i*270} cy={430} r="82" fill={p} fillOpacity=".13" stroke={p} strokeWidth="5"/><text x={180+i*270} y="445" textAnchor="middle" fontSize="46" fontWeight="bold" fill="#f5f6f2">{i+1}</text><path d={`M${180+i*270} 330 L${180+i*270} 270`} stroke={p} strokeWidth="6"/></g>)}
     <g transform={`translate(${planeX-150} ${planeY-600})`}><Plane x={0} y={0} color="#ffc777" scale={1.2}/></g>
    </svg>
   </div>}
  {scene.role==="takeaway"&&<div style={{position:"absolute",left:200,right:200,top:760,display:"flex",justifyContent:"center",gap:45,alignItems:"center"}}>
    {[0,1,2,3].map(i=><div key={i} style={{width:90,height:220,borderRadius:50,background:p,opacity:interpolate(f,[i*9,i*9+14],[.95,.15],clamp),boxShadow:`0 0 35px ${p}`}}/>)}
   </div>}
  {scene.role==="cta"&&<div style={{position:"absolute",top:790,left:150,right:150,transform:`rotate(-2deg) translateY(${Math.sin(f/9)*5}px)`,background:"#f5e8c9",padding:48,borderRadius:12,boxShadow:"0 30px 70px #0007"}}>
    {[1,2,3].map(i=><div key={i} style={{display:"flex",alignItems:"center",gap:24,marginBottom:30}}><div style={{width:42,height:42,border:"4px solid #19394a",borderRadius:8}}/><div style={{height:8,flex:1,background:"#19394a",opacity:.45,borderRadius:8}}/></div>)}
   </div>}
  {scene.role==="problem"&&<div style={{position:"absolute",bottom:260,left:120,right:120,display:"flex",justifyContent:"space-around"}}>
   {["فصل‌ها","جزوه","تمرین"].map((v,i)=><div key={v} style={{padding:"20px 26px",border:`2px solid ${p}`,borderRadius:16,color:"#f5f6f2",fontFamily:font,fontSize:27,transform:`translateY(${Math.sin(f/8+i)*18}px) rotate(${(i-1)*5}deg)`}}>{v}</div>)}
  </div>}
  {scene.role==="hook"&&<div style={{position:"absolute",left:280,top:950,transform:`translate(${Math.sin(f/10)*22}px,${Math.cos(f/13)*16}px)`}}>
    <svg viewBox="0 0 500 300" width="500"><Plane x={250} y={150} color="#ffc777" scale={1.8}/></svg>
   </div>}
  <div style={{position:"absolute",bottom:170,left:90,right:90,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
   <div dir="rtl" style={{fontFamily:font,color:"#b8cbd2",fontSize:22}}>{scene.semanticAnchor}</div>
   <div style={{width:100,height:4,background:p,borderRadius:5,opacity:.8}}/>
  </div>
 </AbsoluteFill>;
};

export const VisualDirectorEpisode:React.FC=()=>{
 return <AbsoluteFill style={{background:"#071522"}}>
  {EXAM_NIGHT_VISUAL_DIRECTION.scenes.map((scene,index)=><Sequence key={scene.id} from={scene.startSecond*30} durationInFrames={scene.durationSeconds*30}>
   <SceneVisual scene={scene} index={index}/>
  </Sequence>)}
 </AbsoluteFill>;
};
