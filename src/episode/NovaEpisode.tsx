import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const sky = (top: string, bottom: string) => ({background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`});

const StickFigure: React.FC<{x: number; y: number; accent?: string}> = ({x, y, accent = '#ffb34f'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cycle = (frame / fps) * Math.PI * 5;
  const stride = Math.sin(cycle) * 34;
  const bob = Math.abs(Math.sin(cycle)) * 12;
  return (
    <g transform={`translate(${x} ${y - bob})`} stroke="#f7f7f4" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx="0" cy="-154" r="47" fill="#f7f7f4" stroke="none" />
      <path d="M0 -105 L0 28" />
      <path d={`M0 -65 L${-58 + Math.sin(cycle) * 14} ${-5 + Math.cos(cycle) * 15}`} />
      <path d={`M0 -65 L${58 - Math.sin(cycle) * 14} ${-5 - Math.cos(cycle) * 15}`} />
      <path d={`M0 28 L${-42 + stride} 112`} />
      <path d={`M0 28 L${42 - stride} 112`} />
      <path d="M-16 -198 Q0 -216 18 -198" stroke={accent} strokeWidth="11" />
    </g>
  );
};

const Desert: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 120], [0, -100], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={sky('#111d3d', '#e17c50')}>
      <div style={{position:'absolute', top:190, right:150, width:170, height:170, borderRadius:100, background:'#ffd99a', boxShadow:'0 0 90px #ffbd72'}} />
      <svg viewBox="0 0 1080 1920" style={{width:'100%',height:'100%',position:'absolute'}}>
        <g transform={`translate(${drift} 0)`}>
          <path d="M-100 1110 Q170 780 390 1080 T900 1020 T1300 1080 L1300 1920 L-100 1920Z" fill="#60445b"/>
          <path d="M-100 1320 Q160 1050 420 1280 T900 1210 T1300 1290 L1300 1920 L-100 1920Z" fill="#a85e51"/>
          <path d="M-100 1530 Q200 1320 480 1490 T950 1450 T1300 1510 L1300 1920 L-100 1920Z" fill="#d58a5c"/>
          <path d="M0 1690 Q240 1570 520 1660 T1080 1620 L1080 1920 L0 1920Z" fill="#6c4650"/>
          <g fill="#f7bd7c" opacity=".7"><circle cx="190" cy="420" r="5"/><circle cx="760" cy="330" r="4"/><circle cx="890" cy="610" r="6"/><circle cx="420" cy="270" r="4"/></g>
        </g>
      </svg>
      <svg viewBox="0 0 1080 1920" style={{width:'100%',height:'100%',position:'absolute'}}>
        <StickFigure x={520} y={1510}/>
      </svg>
    </AbsoluteFill>
  );
};

const City: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [0, 28], [0, 1], {extrapolateRight:'clamp'});
  const shift = interpolate(frame, [0, 120], [90, 0], {extrapolateRight:'clamp'});
  return (
    <AbsoluteFill style={sky('#071a35', '#183f59')}>
      <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 50% 65%, rgba(48,190,210,.35), transparent 55%)'}}/>
      <svg viewBox="0 0 1080 1920" style={{width:'100%',height:'100%',position:'absolute'}}>
        <g opacity=".9" transform={`translate(${shift} 0)`}>
          {[0,1,2,3,4,5,6].map((n)=><g key={n}>
            <rect x={n*175-35} y={650+(n%3)*100} width="145" height={900-(n%3)*100} rx="8" fill={n%2?'#142e4b':'#1b3854'}/>
            {Array.from({length:7},(_,i)=><rect key={i} x={n*175-8} y={700+(n%3)*100+i*95} width="38" height="46" rx="5" fill="#f5b86b" opacity={.25+reveal*.55}/>)}
          </g>)}
          <path d="M0 1530 L1080 1530 L1080 1920 L0 1920Z" fill="#101e32"/>
          <path d="M500 1920 L540 1530 L570 1530 L650 1920" fill="#263c50"/>
          <path d="M0 1700 L1080 1700" stroke="#e4a35e" strokeWidth="7" opacity=".65"/>
        </g>
        <g transform={`translate(0 ${Math.sin(frame/9)*5})`}><StickFigure x={520} y={1510} accent="#53d6e2"/></g>
      </svg>
    </AbsoluteFill>
  );
};

export const NovaEpisode: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const transition = interpolate(frame, [116, 132], [0, 1], {extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const voiceStart = 8;
  return (
    <AbsoluteFill style={{background:'#071426', overflow:'hidden'}}>
      <Sequence from={0} durationInFrames={132}><Desert/></Sequence>
      <Sequence from={116} durationInFrames={184}>
        <div style={{position:'absolute',inset:0,opacity:transition}}><City/></div>
      </Sequence>
      <div style={{position:'absolute',inset:0,border:'10px solid rgba(255,255,255,.12)',borderRadius:34,pointerEvents:'none'}}/>
      <Audio src={staticFile('audio/dialogue.mp3')} startFrom={0} volume={1} />
      <Audio src={staticFile('audio/sfx.wav')} startFrom={0} volume={0.42}/>
    </AbsoluteFill>
  );
};
