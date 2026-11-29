import React from "react";
import { RigFrame } from "./rig";

type Props = { frame: RigFrame; time: number; accent?: string; gaze?: {x:number;y:number} };

const smoothBlink = (time: number) => {
  const cycle = ((time + 0.37) % 3.8 + 3.8) % 3.8;
  const d = Math.min(Math.abs(cycle - 0.08), Math.abs(cycle - 3.8));
  return Math.max(0, 1 - d / 0.105);
};

export const CharacterRigV2: React.FC<Props> = ({frame,time,accent="#e3a15f",gaze={x:0.3,y:0}}) => {
  const j=frame.joints;
  const blink=smoothBlink(time);
  const eyeY=j.head.y-2;
  const eyeX=j.head.x;
  const eyeOpen=Math.max(0.08,1-blink);
  const expression=frame.expression;
  const mouthY=j.head.y+19;
  const mouthPath=expression==="happy"
    ? `M ${eyeX-10} ${mouthY} Q ${eyeX} ${mouthY+13} ${eyeX+11} ${mouthY}`
    : expression==="surprised"
    ? `M ${eyeX-5} ${mouthY-2} Q ${eyeX} ${mouthY+12} ${eyeX+5} ${mouthY-2}`
    : expression==="sad" || expression==="worried"
    ? `M ${eyeX-10} ${mouthY+5} Q ${eyeX} ${mouthY-3} ${eyeX+10} ${mouthY+5}`
    : `M ${eyeX-9} ${mouthY+2} Q ${eyeX} ${mouthY+5} ${eyeX+9} ${mouthY+2}`;
  const limb=(a:{x:number;y:number},b:{x:number;y:number},outer:number,inner:number,color:string)=>(
    <g>
      <path d={`M${a.x} ${a.y} Q${(a.x+b.x)/2+5} ${(a.y+b.y)/2} ${b.x} ${b.y}`} fill="none" stroke="#101c2b" strokeWidth={outer} strokeLinecap="round"/>
      <path d={`M${a.x} ${a.y} Q${(a.x+b.x)/2+5} ${(a.y+b.y)/2} ${b.x} ${b.y}`} fill="none" stroke={color} strokeWidth={inner} strokeLinecap="round"/>
    </g>
  );
  const mirror=frame.facing==="left"?`translate(${2*j.root.x} 0) scale(-1 1)`:undefined;
  return <g transform={mirror}>
    <ellipse cx={j.root.x} cy={j.root.y+15} rx="47" ry="10" fill="#020914" opacity=".28"/>
    {limb(j.hipL,j.kneeL,27,21,"#263c59")}
    {limb(j.kneeL,j.footL,23,17,"#263c59")}
    {limb(j.hipR,j.kneeR,27,21,"#344e70")}
    {limb(j.kneeR,j.footR,23,17,"#344e70")}
    <path d={`M${j.footL.x-17} ${j.footL.y-1} Q${j.footL.x-8} ${j.footL.y+13} ${j.footL.x+21} ${j.footL.y+7} Q${j.footL.x+28} ${j.footL.y+3} ${j.footL.x+21} ${j.footL.y-5}Z`} fill="#e6edf1" stroke="#101c2b" strokeWidth="5"/>
    <path d={`M${j.footR.x-17} ${j.footR.y-1} Q${j.footR.x-8} ${j.footR.y+13} ${j.footR.x+21} ${j.footR.y+7} Q${j.footR.x+28} ${j.footR.y+3} ${j.footR.x+21} ${j.footR.y-5}Z`} fill="#e6edf1" stroke="#101c2b" strokeWidth="5"/>
    <path d={`M${j.shoulderL.x} ${j.shoulderL.y} Q${j.neck.x-40} ${j.neck.y+57} ${j.hipL.x-12} ${j.hipL.y-4} Q${j.root.x} ${j.root.y+28} ${j.hipR.x+12} ${j.hipR.y-4} Q${j.neck.x+40} ${j.neck.y+57} ${j.shoulderR.x} ${j.shoulderR.y} Q${j.neck.x} ${j.neck.y-7} ${j.shoulderL.x} ${j.shoulderL.y}Z`} fill="#294563" stroke="#101c2b" strokeWidth="7" strokeLinejoin="round"/>
    <path d={`M${j.neck.x-16} ${j.neck.y+7} L${j.neck.x} ${j.neck.y+37} L${j.neck.x+16} ${j.neck.y+7}`} fill="#e9edf0" stroke="#101c2b" strokeWidth="3"/>
    <path d={`M${j.neck.x-7} ${j.neck.y+17} L${j.neck.x} ${j.neck.y+34} L${j.neck.x+7} ${j.neck.y+17}`} fill={accent}/>
    <path d={`M${j.root.x-31} ${j.root.y-35} L${j.root.x+31} ${j.root.y-35}`} stroke={accent} strokeWidth="5" opacity=".9"/>
    {limb(j.shoulderL,j.elbowL,23,16,"#294563")}
    {limb(j.elbowL,j.handL,20,14,"#294563")}
    {limb(j.shoulderR,j.elbowR,23,16,"#294563")}
    {limb(j.elbowR,j.handR,20,14,"#294563")}
    {[j.handL,j.handR].map((h,i)=><g key={i}><circle cx={h.x} cy={h.y} r="11" fill="#dbaF91" stroke="#101c2b" strokeWidth="4"/><path d={`M${h.x+2} ${h.y+2} q8 4 7 10`} fill="none" stroke="#f4d5bd" strokeWidth="3" strokeLinecap="round"/></g>)}
    <path d={`M${j.head.x-37} ${j.head.y-5} Q${j.head.x-43} ${j.head.y-47} ${j.head.x-5} ${j.head.y-48} Q${j.head.x+37} ${j.head.y-48} ${j.head.x+40} ${j.head.y-9} Q${j.head.x+19} ${j.head.y-27} ${j.head.x-2} ${j.head.y-28} Q${j.head.x-22} ${j.head.y-28} ${j.head.x-37} ${j.head.y-5}Z`} fill="#202b3a" stroke="#101c2b" strokeWidth="3"/>
    <ellipse cx={j.head.x} cy={j.head.y+2} rx="37" ry="39" fill="#e9bd9e" stroke="#101c2b" strokeWidth="6"/>
    <path d={`M${j.head.x-37} ${j.head.y-5} Q${j.head.x-44} ${j.head.y-48} ${j.head.x-5} ${j.head.y-49} Q${j.head.x+34} ${j.head.y-49} ${j.head.x+40} ${j.head.y-8} Q${j.head.x+19} ${j.head.y-27} ${j.head.x-2} ${j.head.y-27} Q${j.head.x-22} ${j.head.y-27} ${j.head.x-37} ${j.head.y-5}Z`} fill="#202b3a"/>
    <g>
      {[ -12, 12 ].map((dx,i)=><g key={i}>
        <ellipse cx={eyeX+dx} cy={eyeY} rx="7" ry={8*eyeOpen} fill="#fff"/>
        <circle cx={eyeX+dx+gaze.x*3} cy={eyeY+gaze.y*2} r="3.7" fill="#172334"/>
        <circle cx={eyeX+dx+gaze.x*3+1} cy={eyeY+gaze.y*2-1} r="1.2" fill="#fff"/>
        <path d={`M${eyeX+dx-7} ${eyeY-11} q7 -5 14 0`} fill="none" stroke="#392b29" strokeWidth={expression==="angry"?4:3} strokeLinecap="round"/>
      </g>)}
      <path d={mouthPath} fill={expression==="surprised"?"#6f3435":"none"} stroke="#8b4e4b" strokeWidth="3.5" strokeLinecap="round"/>
      <path d={`M${j.head.x-26} ${j.head.y+14} q-7 5 -2 9`} fill="none" stroke="#d49d85" strokeWidth="2" opacity=".55"/>
    </g>
  </g>;
};
