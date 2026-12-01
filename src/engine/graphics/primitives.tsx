import React from "react";
import {useCurrentFrame, useVideoConfig} from "remotion";
import {sampleEntrance, sampleFloat, sampleStackedBarProgress, type EntranceKind} from "./motion";

type Point = {x:number;y:number};
type BaseProps = {color:string; entrance?:EntranceKind; delayFrames?:number};

export const FloatingShape: React.FC<BaseProps & {
  x:number;y:number;size:number;phase?:number;shape?:"circle"|"rounded-square"|"ring";opacity?:number;
}> = ({x,y,size,color,phase=0,shape="circle",opacity=0.7,entrance="reveal",delayFrames=0}) => {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const enter=sampleEntrance(entrance,frame,fps,delayFrames);
  const drift=sampleFloat(frame,fps,phase,Math.min(16,size*.055));
  const radius=shape==="circle"?"50%":shape==="ring"?"50%":"24%";
  return <div aria-hidden="true" style={{
    position:"absolute",left:x,top:y,width:size,height:size,borderRadius:radius,
    border:shape==="ring"?`4px solid ${color}`:`2px solid ${color}88`,
    background:shape==="ring"?"transparent":`${color}22`,
    opacity:opacity*enter.opacity,
    transform:`translate3d(${drift.x+enter.translateX}px,${drift.y+enter.translateY}px,0) rotate(${enter.rotate+frame*.12}deg) scale(${enter.scale})`,
    boxShadow:shape==="ring"?`0 0 34px ${color}22`:"none",
  }}/>;
};

export const OrbitRings: React.FC<BaseProps & {size:number;strokeWidth?:number;opacity?:number}> =
({color,size,strokeWidth=4,opacity=.65,entrance="reveal",delayFrames=0}) => {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const enter=sampleEntrance(entrance,frame,fps,delayFrames);
  return <svg aria-hidden="true" viewBox="0 0 300 300" style={{position:"absolute",width:size,height:size,opacity:opacity*enter.opacity,transform:`translate3d(${enter.translateX}px,${enter.translateY}px,0) scale(${enter.scale}) rotate(${enter.rotate+frame*.18}deg)`}}>
    {[48,88,128].map((r,i)=><circle key={r} cx="150" cy="150" r={r} fill="none" stroke={color} strokeWidth={strokeWidth} strokeOpacity={1-i*.2}/>)}
    <path d="M150 150L150 22A128 128 0 0 1 240 60Z" fill={color} fillOpacity=".16"/>
    <circle cx="150" cy="150" r="8" fill={color}/>
  </svg>;
};

export const NodePath: React.FC<BaseProps & {points:Point[];width?:number;height?:number}> =
({color,points,width=330,height=250,entrance="assemble",delayFrames=0}) => {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const enter=sampleEntrance(entrance,frame,fps,delayFrames);
  const path=points.map((p,i)=>`${i===0?"M":"L"} ${p.x} ${p.y}`).join(" ");
  return <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} style={{width:"100%",height:"100%",overflow:"visible",opacity:enter.opacity,transform:`translate3d(${enter.translateX}px,${enter.translateY}px,0) rotate(${enter.rotate}deg) scale(${enter.scale})`}}>
    <path d={path} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="12 14"/>
    {points.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="13" fill={color} stroke="#071522" strokeWidth="4"/>)}
  </svg>;
};

export const StackedBars: React.FC<BaseProps & {values:number[];width?:number;height?:number}> =
({color,values,width=330,height=250,entrance="assemble",delayFrames=0}) => {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const enter=sampleEntrance(entrance,frame,fps,delayFrames);
  const gap=12,barHeight=(height-gap*(values.length-1))/Math.max(1,values.length);
  return <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} style={{width:"100%",height:"100%",overflow:"visible",opacity:enter.opacity,transform:`translate3d(${enter.translateX}px,${enter.translateY}px,0) rotate(${enter.rotate}deg) scale(${enter.scale})`}}>
    {values.map((value,i)=>{const w=Math.max(0,Math.min(1,value))*width;const p=sampleStackedBarProgress(frame,Math.round(fps*.7),delayFrames,i,entrance);return <g key={i} transform={`translate(0 ${i*(barHeight+gap)})`}><rect width={width} height={barHeight} rx="10" fill={color} fillOpacity=".12"/><rect width={w*p} height={barHeight} rx="10" fill={color} fillOpacity={.5+i*.15}/></g>;})}
  </svg>;
};

export const FocusTarget: React.FC<BaseProps & {size?:number}> =
({color,size=260,entrance="reveal",delayFrames=0}) => {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const enter=sampleEntrance(entrance,frame,fps,delayFrames);
  return <svg aria-hidden="true" viewBox="0 0 300 300" style={{width:size,height:size,opacity:enter.opacity,transform:`translate3d(${enter.translateX}px,${enter.translateY}px,0) rotate(${enter.rotate}deg) scale(${enter.scale})`}}>
    <circle cx="150" cy="150" r="118" fill="none" stroke={color} strokeWidth="8" strokeDasharray="16 12"/>
    <circle cx="150" cy="150" r="72" fill="none" stroke="white" strokeWidth="6" strokeOpacity=".8"/>
    <circle cx="150" cy="150" r="24" fill={color}/>
    <path d="M150 4V42M150 258V296M4 150H42M258 150H296" stroke={color} strokeWidth="7" strokeLinecap="round"/>
  </svg>;
};

export const ProgressTrack: React.FC<{progress:number;color:string;height?:number}> =
({progress,color,height=5}) => <div aria-hidden="true" style={{height,borderRadius:20,background:"#ffffff25",overflow:"hidden"}}>
  <div style={{width:`${Math.max(0,Math.min(1,progress))*100}%`,height:"100%",background:color,borderRadius:20}}/>
</div>;
