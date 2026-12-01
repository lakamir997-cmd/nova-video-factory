import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import type {VisualScene} from "../engine/visual-director/types";
import type {ArtDirection} from "../engine/visual-director/types";
import {deriveMotionCameraPlan} from "../engine/motion-camera/director";
import {FloatingShape, OrbitRings, ProgressTrack} from "../engine/graphics/primitives";
import {sampleEntrance, sampleProgress, sampleSceneTransition} from "../engine/graphics/motion";
import type {EntranceKind} from "../engine/graphics/motion";
import {buildVisualLayerPlan} from "../engine/visual-director/render-plan";
import {getVisualDesignPalette, getVisualDesignProfile} from "../engine/visual-director/design-system";
import {getSceneTypography} from "../engine/typography/layout";
import type {SceneCompositionPlan} from "../engine/composition/scene-layout";

type Props = {scene: VisualScene; index: number; artDirection: ArtDirection; composition: SceneCompositionPlan};

const roleLabels: Record<VisualScene["role"], string> = {
  hook: "شروع ماجرا",
  problem: "چالش اصلی",
  insight: "نکته کلیدی",
  demonstration: "در عمل ببین",
  takeaway: "جمع‌بندی",
  cta: "قدم بعدی",
};
const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};

export const GenericSceneVisual: React.FC<Props> = ({scene, index, artDirection, composition}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const layerPlan = buildVisualLayerPlan(scene);
  const designProfile = getVisualDesignProfile(scene.style);
  const duration = Math.max(1, scene.durationSeconds * fps);
  const sampleLayerMotion = (layer: NonNullable<typeof layerPlan.subject>, delay = 0) => {
    const kind: EntranceKind = layer.entrance === "orbit" ? "follow" : layer.entrance;
    const motionFrame = kind === "exit" ? frame - Math.max(0, duration - fps * 0.55) : frame;
    const sample = sampleEntrance(kind, motionFrame, fps, delay);
    if (designProfile.movementAxis === "x" && sample.translateY !== 0) return {...sample,translateX:sample.translateY,translateY:0};
    if (designProfile.movementAxis === "y" && sample.translateX !== 0) return {...sample,translateY:sample.translateX,translateX:0};
    if (designProfile.movementAxis === "radial" && (sample.translateX !== 0 || sample.translateY !== 0)) {
      const distance = Math.hypot(sample.translateX, sample.translateY);
      const angle = (1 - sample.progress) * Math.PI / 4;
      return {...sample,translateX:Math.cos(angle)*distance,translateY:Math.sin(angle)*distance};
    }
    return sample;
  };
  const subjectMotion = layerPlan.subject ? sampleLayerMotion(layerPlan.subject) : sampleEntrance("reveal", frame, fps);
  const semanticMotion = layerPlan.semanticObject ? sampleLayerMotion(layerPlan.semanticObject, 5) : sampleEntrance("reveal", frame, fps);
  const enter = subjectMotion.progress;
  const sceneTransition = sampleSceneTransition(frame, duration, fps, Boolean(scene.transitionIn?.trim()), Boolean(scene.transitionOut?.trim()));
  const progress = sampleProgress(frame, duration);
  const motion = deriveMotionCameraPlan(scene);
  const cameraX = motion.cameraMove === "pan-left"
    ? interpolate(progress, [0, 1], [26, -26])
    : motion.cameraMove === "pan-right"
      ? interpolate(progress, [0, 1], [-26, 26])
      : motion.cameraMove === "follow" ? Math.sin(frame / 13) * 10 * motion.intensity : 0;
  const cameraY = motion.cameraMove === "follow" ? Math.cos(frame / 17) * 8 * motion.intensity : 0;
  const scale = motion.cameraMove === "push-in" ? 1 + progress * 0.045 * motion.intensity
    : motion.cameraMove === "pull-out" ? 1.045 - progress * 0.045 * motion.intensity : 1;

  const palette = getVisualDesignPalette(scene.style);
  const accent = palette[designProfile.accent];
  const font = artDirection.typography.family;
  const title = (scene.onScreenText[0] || scene.action || scene.semanticAnchor).trim();
  const subtitle = (scene.onScreenText.slice(1).join(" · ") || scene.action || "").trim();
  const typography = getSceneTypography(scene.style, title, subtitle);
  const shortTitle = typography.title.lines.join(" ");
  const cards = (scene.onScreenText.length > 1 ? scene.onScreenText : [title, "جزئیات بیشتر", "نتیجه"]).slice(0, 3);

  return (
    <div style={{
      position: "absolute", inset: 0, overflow: "hidden",
      background: layerPlan.environment ? `radial-gradient(ellipse at 78% 24%, ${accent}24, transparent 42%), linear-gradient(145deg, ${palette.background}, #080d17)` : palette.background,
      transform: `translate3d(${cameraX + sceneTransition.translateX}px,${cameraY + sceneTransition.translateY}px,0) scale(${scale * sceneTransition.scale})`,
      transformOrigin: "50% 50%", willChange: "transform",
    }}>
      {layerPlan.environment && <div style={{position: "absolute", inset: 0, opacity: sampleLayerMotion(layerPlan.environment).opacity * 0.12, transform: (() => { const m = sampleLayerMotion(layerPlan.environment); return `translate3d(${m.translateX}px,${m.translateY}px,0) scale(${m.scale}) rotate(${m.rotate}deg)`; })(), backgroundImage: `linear-gradient(${palette.secondary}22 1px, transparent 1px),linear-gradient(90deg,${palette.secondary}22 1px,transparent 1px)`, backgroundSize: "72px 72px", maskImage: "linear-gradient(to bottom,black,transparent 78%)"}} />}
      {layerPlan.atmosphere && <div aria-hidden="true" style={(() => { const m = sampleLayerMotion(layerPlan.atmosphere); return {position:"absolute" as const,right:70,top:250,width:260,height:260,borderRadius:"50%",background:`radial-gradient(circle, ${accent}22, transparent 70%)`,opacity:m.opacity * .7,transform:`translate3d(${m.translateX}px,${m.translateY}px,0) scale(${m.scale}) rotate(${m.rotate}deg)`,pointerEvents:"none" as const}; })()} />}
      <div style={{position: "absolute", top: 112, left: 76, right: 76, display: "flex", alignItems: "center", justifyContent: "space-between"}}>
        <div style={{fontFamily: font, color: palette.secondary, fontSize: 23, fontWeight: 800, letterSpacing: 1}}>NOVA · MINDORA</div>
        <div style={{width: 13, height: 13, borderRadius: 20, background: accent, boxShadow: `0 0 26px ${accent}`}} />
      </div>

      <div style={{position: "absolute", top: `${composition.title.y * 100}%`, left: `${composition.title.x * 100}%`, width: `${composition.title.width * 100}%`, opacity: subjectMotion.opacity, transform: `translate3d(${subjectMotion.translateX}px,${subjectMotion.translateY}px,0) scale(${subjectMotion.scale}) rotate(${subjectMotion.rotate}deg)`}}>
        <div dir="rtl" style={{...typography.eyebrow, fontFamily: font, color: accent, marginBottom: 22}}>{roleLabels[scene.role]}</div>
        <div dir="rtl" style={{
          fontFamily: font, color: "#f8f7f2", fontSize: typography.title.fontSize,
          fontWeight: typography.title.fontWeight, lineHeight: typography.title.lineHeight, letterSpacing: typography.title.letterSpacing, textAlign: composition.alignment, maxWidth: 900,
          textShadow: `0 12px 44px ${accent}22`, overflowWrap: "anywhere",
        }}>{typography.title.lines.map((line, lineIndex) => <div key={lineIndex} style={{display:"block", transform:`translateX(${interpolate(frame, [lineIndex * 5, lineIndex * 5 + 14], [34, 0], clamp)}px)`, opacity:interpolate(frame,[lineIndex*5,lineIndex*5+14],[0,1],clamp)}}>{line}</div>)}</div>
        <div style={{height: 8, width: Math.min(440, Math.max(120, shortTitle.length * 7)), marginTop: 26, marginLeft: "auto", borderRadius: 20, background: accent, transform: `scaleX(${interpolate(frame, [0, 16], [0.15, 1], clamp)})`, transformOrigin: "right"}} />
      </div>

      {layerPlan.semanticObject && <div style={{position:"absolute",inset:0,pointerEvents:"none",opacity:semanticMotion.opacity,filter:composition.depth==="spatial"?"drop-shadow(0 24px 36px #0007)":composition.depth==="layered"?"drop-shadow(0 14px 22px #0005)":"none",transform:`translate3d(${semanticMotion.translateX}px,${semanticMotion.translateY}px,0) scale(${semanticMotion.scale}) rotate(${semanticMotion.rotate}deg)`}}>
      {designProfile.motif === "kinetic-type" && <>
        <FloatingShape x={735} y={850} size={210} phase={1} color={accent} shape="ring" />
        <FloatingShape x={830} y={1180} size={74} phase={3} color={accent} opacity={0.65} />
        <div style={{position: "absolute", right: 120, bottom: 410, color: accent, fontSize: 190, fontWeight: 900, opacity: 0.12, transform: `translateY(${Math.sin(frame/8)*18}px)`}}>!</div>
      </>}

      {designProfile.motif === "interface-panels" && <div style={{position: "absolute", left: `${composition.decoration.x * 100}%`, top: `${composition.decoration.y * 100}%`, width: `${composition.decoration.width * 100}%`, display: "grid", gap: 18}}>
        {cards.map((label, i) => <div key={i} dir="rtl" style={{
          padding: "23px 30px", borderRadius: 22, background: `${palette.surface}ee`,
          border: `2px solid ${accent}${i===0?"dd":"66"}`, color: "#f8f7f2",
          fontFamily: font, fontSize: 29, fontWeight: 750, textAlign: "right",
          transform: `translateX(${interpolate(frame, [i*7, i*7+18], [90, 0], clamp)}px) rotate(${(i-1)*1.2}deg)`,
          boxShadow: `0 18px 48px #0005, 0 0 24px ${accent}18`,
        }}><span style={{color: accent, marginLeft: 18}}>0{i+1}</span>{label}</div>)}
      </div>}

      {designProfile.motif === "isometric-planes" && <svg style={{position:"absolute",left:`${composition.decoration.x * 100}%`,top:`${composition.decoration.y * 100}%`,width:`${composition.decoration.width * 100}%`,height:`${composition.decoration.height * 100}%`}} viewBox="0 0 780 650">
        <path d="M100 490L390 320L680 490L390 620Z" fill={accent} fillOpacity=".08" stroke={accent} strokeOpacity=".45" strokeWidth="4"/>
        {[0,1,2].map(i=><g key={i} transform={`translate(${150+i*225} ${360-i*52})`}>
          <path d="M0 0L95 -55L190 0L95 55Z" fill={palette.secondary} fillOpacity=".32" stroke={accent} strokeWidth="4"/>
          <path d="M0 0V105L95 160V55Z" fill={palette.primary} fillOpacity=".24" stroke={accent} strokeWidth="4"/>
          <path d="M190 0V105L95 160V55Z" fill={accent} fillOpacity=".18" stroke={accent} strokeWidth="4"/>
          <circle cx="95" cy="-2" r="13" fill={palette.highlight}/>
        </g>)}
      </svg>}

      {designProfile.motif === "paper-layers" && <div style={{position:"absolute",left:`${composition.decoration.x * 100}%`,top:`${composition.decoration.y * 100}%`,width:`${composition.decoration.width * 100}%`,height:`${composition.decoration.height * 100}%`}}>
        {[0,1,2].map(i=><div key={i} style={{
          position:"absolute",right:i*48,top:i*58,width:500,height:250,
          background:i===0?"#f5e8cf":i===1?"#e7d7bd":"#d7c5aa",
          borderRadius:8,boxShadow:"0 28px 55px #0007",
          transform:`rotate(${(i-1)*5+Math.sin(frame/20+i)*1.2}deg) translateY(${(1-enter)*50}px)`,
          display:"flex",alignItems:"center",justifyContent:"center",padding:30,
          color:"#182a36",fontFamily:font,fontSize:30,fontWeight:850,textAlign:"center",direction:"rtl",
        }}>{cards[i] || shortTitle}</div>)}
      </div>}

      {designProfile.motif === "depth-rings" && <>
        <div style={{position:"absolute",right:120,bottom:290,width:600,height:600}}><OrbitRings color={accent} size={600} opacity={0.55}/></div>
        <div style={{position:"absolute",right:300,bottom:470,width:240,height:240,borderRadius:"36%",background:`linear-gradient(135deg,${palette.secondary},${accent})`,boxShadow:`0 25px 90px ${accent}44`,transform:`rotate(${frame/25}deg) translateY(${Math.sin(frame/12)*16}px)`}} />
      </>}

      {designProfile.motif === "organic-shapes" && <>
        <FloatingShape x={650} y={850} size={250} phase={2} color={palette.primary} />
        <FloatingShape x={850} y={1100} size={120} phase={5} color={palette.highlight} shape="rounded-square" />
        <div style={{position:"absolute",right:180,bottom:330,width:460,height:24,borderRadius:30,background:palette.secondary,opacity:.5,transform:`rotate(-8deg) translateX(${Math.sin(frame/13)*25}px)`}} />
      </>}

      {designProfile.motif === "geometric-forms" && <>
        {[0,1,2,3,4].map(i=><FloatingShape key={i} x={630+(i%2)*160} y={780+i*105} size={68+(i%3)*26} phase={i+1} color={i%2?palette.highlight:palette.secondary} shape={i%2?"rounded-square":"circle"} opacity={0.6}/>) }
      </>}
      </div>}

      {layerPlan.typography && subtitle && <div dir="rtl" style={(() => { const m = sampleLayerMotion(layerPlan.typography); return {
        position:"absolute" as const,left:`${composition.subtitle.x * 100}%`,top:`${composition.subtitle.y * 100}%`,width:`${composition.subtitle.width * 100}%`,color:"#d8e4e8",
        fontFamily:font,fontSize:typography.subtitle.fontSize,fontWeight:typography.subtitle.fontWeight,lineHeight:typography.subtitle.lineHeight,letterSpacing:typography.subtitle.letterSpacing,textAlign:"right" as const,opacity:m.opacity * .86,transform:`translate3d(${m.translateX}px,${m.translateY}px,0) scale(${m.scale}) rotate(${m.rotate}deg)`,
        display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden",
      }; })()}>{typography.subtitle.lines.map((line,i)=><div key={i}>{line}</div>)}</div>}

      <div style={{position:"absolute",bottom:110,left:82,right:82,display:"flex",alignItems:"center",gap:22}}>
        <div style={{flex:1}}><ProgressTrack progress={progress} color={accent}/></div>
        <div style={{fontFamily:font,color:"#d8e4e8",fontSize:18,fontWeight:700}}>{String(index+1).padStart(2,"0")}</div>
      </div>
    </div>
  );
};
