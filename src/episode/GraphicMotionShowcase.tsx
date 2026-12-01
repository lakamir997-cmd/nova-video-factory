import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {FloatingShape, FocusTarget, NodePath, OrbitRings, ProgressTrack, StackedBars} from "../engine/graphics/primitives";
import {sampleProgress} from "../engine/graphics/motion";
import {PERSIAN_FONT_FAMILY} from "../engine/typography/config";

const font=PERSIAN_FONT_FAMILY;

const Label: React.FC<{children:string;top:number}> = ({children,top}) => (
  <div dir="rtl" style={{position:"absolute",left:90,top,color:"#e8f4f2",fontSize:34,fontWeight:700,fontFamily:font,textAlign:"right"}}>{children}</div>
);

export const GraphicMotionShowcase: React.FC = () => {
  const frame=useCurrentFrame();
  const progress=sampleProgress(frame,300);
  return (
    <AbsoluteFill style={{background:"#07131d",color:"#f4fbfa",fontFamily:font}}>
      <div dir="rtl" style={{position:"absolute",left:90,top:70,fontSize:26,color:"#83d8ca",letterSpacing:3,textAlign:"right"}}>NOVA / GRAPHIC MOTION LIBRARY</div>
      <div dir="rtl" style={{position:"absolute",left:90,top:125,fontSize:58,fontWeight:900,textAlign:"right"}}>نمایش اجزای گرافیکی</div>
      <Label top={260}>شکل‌های شناور</Label>
      <FloatingShape x={140} y={330} size={90} color="#75d9ca" phase={0} shape="circle" entrance="reveal"/>
      <FloatingShape x={290} y={350} size={110} color="#f0bd73" phase={2} shape="rounded-square" entrance="assemble" delayFrames={8}/>
      <FloatingShape x={470} y={330} size={130} color="#75aee8" phase={4} shape="ring" entrance="transform" delayFrames={16}/>
      <Label top={520}>حلقه‌های مداری</Label>
      <div style={{position:"absolute",left:140,top:620,width:300,height:300}}><OrbitRings color="#75d9ca" size={300} /></div>
      <div style={{position:"absolute",left:520,top:570,width:420,height:240}}>
        <Label top={0}>مسیر گره‌ها</Label>
        <NodePath color="#f0bd73" width={360} height={210} points={[{x:35,y:165},{x:145,y:105},{x:245,y:135},{x:330,y:35}]} entrance="follow" delayFrames={10}/>
      </div>
      <Label top={920}>نمودار میله‌ای متحرک</Label>
      <div style={{position:"absolute",left:100,top:990,width:850,height:260}}>
        <StackedBars color="#75d9ca" values={[1,.78,.56,.88]} width={850} height={250} entrance="assemble" delayFrames={20}/>
      </div>
      <Label top={1320}>نشانگر تمرکز و نوار پیشرفت</Label>
      <div style={{position:"absolute",left:140,top:1390}}>
        <FocusTarget color="#75aee8" size={250} entrance="settle" delayFrames={12}/>
      </div>
      <div style={{position:"absolute",left:500,right:100,top:1510}}>
        <div style={{fontSize:26,marginBottom:22,color:"#c4d6d3"}}>پیشرفت صحنه</div>
        <ProgressTrack progress={progress} color="#75d9ca" height={18}/>
        <div style={{fontSize:22,marginTop:16,color:"#83d8ca"}}>{Math.round(progress*100)}%</div>
      </div>
    </AbsoluteFill>
  );
};
