import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

const Character: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const walk = Math.min(1, interpolate(frame, [0, 82], [0, 1], clamp));
  const stop = interpolate(frame, [78, 98], [0, 1], clamp);
  const reach = interpolate(frame, [158, 205], [0, 1], clamp);
  const settle = interpolate(frame, [205, 238], [0, 1], clamp);
  const step = Math.sin((frame / fps) * Math.PI * 2.25);
  const stride = step * 23 * (1 - stop);
  const bodyBob = Math.abs(step) * 7 * (1 - stop);
  const lean = interpolate(frame, [0, 82, 170, 215], [5, 0, -7, 0], clamp);
  const armReach = interpolate(frame, [155, 205, 240], [0, 1, 0.94], clamp);
  const blink = frame % 113 > 109 ? 0.25 : 1;

  return (
    <g transform={`translate(${interpolate(frame, [0, 82, 300], [210, 500, 500], clamp)} ${1460 - bodyBob}) scale(1.12)`}>
      <ellipse cx="0" cy="155" rx="105" ry="22" fill="#07111d" opacity=".42" />
      <g transform={`rotate(${lean} 0 -130)`}>
        {/* back leg */}
        <path d={`M-25 -42 Q-38 18 ${-45 - stride} 83 L${-57 - stride} 125`} fill="none" stroke="#202b3c" strokeWidth="34" strokeLinecap="round" />
        <path d={`M-57 -125 L${-45 - stride} 83 L${-57 - stride} 125`} fill="none" stroke="#f2eee8" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${-57 - stride} 125 q-20 14 -7 28 q22 9 48 -4 q5 -10 -13 -23`} fill="#d8e3e8" stroke="#172638" strokeWidth="7" />
        {/* front leg */}
        <path d={`M25 -42 Q42 20 ${45 + stride} 83 L${55 + stride} 125`} fill="none" stroke="#f2eee8" strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${55 + stride} 125 q-3 15 17 18 q25 1 34 -12 q-1 -10 -24 -16`} fill="#d8e3e8" stroke="#172638" strokeWidth="7" />
        {/* torso: fitted midnight jacket */}
        <path d="M-55 -225 Q-72 -190 -65 -120 L-43 -40 Q0 -23 43 -40 L65 -120 Q72 -190 55 -225 Q0 -250 -55 -225Z" fill="#263b55" stroke="#0b192a" strokeWidth="9" />
        <path d="M-48 -211 Q-4 -181 0 -145 Q5 -183 48 -211 L31 -85 Q0 -65 -31 -85Z" fill="#e8edf0" />
        <path d="M-9 -174 L0 -150 L10 -174 L4 -92 L-4 -92Z" fill="#d88b55" />
        <path d="M-57 -126 Q0 -105 57 -126" fill="none" stroke="#48627c" strokeWidth="7" />
        {/* left arm, bent naturally */}
        <path d="M-54 -205 Q-93 -173 -91 -125 L-63 -84" fill="none" stroke="#263b55" strokeWidth="32" strokeLinecap="round" />
        <path d="M-63 -84 q-7 17 7 27 q16 4 23 -12 l-12 -20" fill="#f2eee8" stroke="#172638" strokeWidth="6" />
        {/* reaching arm, articulated */}
        <g transform={`rotate(${-12 - armReach * 50} 54 -198)`}>
          <path d={`M54 -198 Q91 -177 102 -139 L${108 + armReach * 76} ${-118 - armReach * 60}`} fill="none" stroke="#263b55" strokeWidth="32" strokeLinecap="round" />
          <path d={`M${108 + armReach * 76} ${-118 - armReach * 60} l17 -8 q12 4 9 17 l-18 12 q-12 0 -15 -11Z`} fill="#f2eee8" stroke="#172638" strokeWidth="6" />
        </g>
        {/* neck and head */}
        <path d="M-19 -247 L-18 -224 Q0 -208 18 -224 L19 -247" fill="#e8c7aa" />
        <path d="M-59 -293 Q-54 -353 0 -356 Q57 -351 61 -293 L54 -250 Q35 -218 0 -218 Q-39 -220 -55 -254Z" fill="#f2d5bd" stroke="#182638" strokeWidth="9" />
        <path d="M-62 -294 Q-69 -352 -14 -371 Q35 -385 62 -336 Q67 -321 58 -300 Q33 -322 8 -327 Q-22 -307 -62 -294Z" fill="#202b3c" />
        <path d="M-54 -307 Q-35 -342 -7 -344" fill="none" stroke="#46566a" strokeWidth="8" strokeLinecap="round" />
        <ellipse cx="-21" cy="-281" rx="5" ry={6 * blink} fill="#172638" />
        <ellipse cx="22" cy="-281" rx="5" ry={6 * blink} fill="#172638" />
        <path d="M-10 -255 Q0 -248 11 -255" fill="none" stroke="#9e6655" strokeWidth="4" strokeLinecap="round" />
        <path d="M-38 -233 Q0 -215 38 -233" fill="none" stroke="#d88b55" strokeWidth="8" strokeLinecap="round" />
      </g>
      <circle cx="0" cy="-130" r="4" fill="#f0b77b" opacity={settle} />
    </g>
  );
};

const ForestScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const camera = interpolate(frame, [0, 150, 300], [0, -32, -80], clamp);
  const orbPulse = 1 + Math.sin(frame / 8) * 0.09;
  const orbReveal = interpolate(frame, [95, 145], [0, 1], clamp);
  const orbTouch = interpolate(frame, [198, 225], [0.6, 1.7], clamp);
  const mist = interpolate(frame, [0, 300], [0.15, 0.27], clamp);

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#071426 0%,#102c3b 48%,#263b42 100%)'}}>
      <svg viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" style={{position:'absolute',width:'100%',height:'100%'}}>
        <defs>
          <radialGradient id="moonGlow"><stop offset="0" stopColor="#d9e9dc" stopOpacity=".7"/><stop offset="1" stopColor="#9dc9c2" stopOpacity="0"/></radialGradient>
          <radialGradient id="orbGlow"><stop offset="0" stopColor="#fff8d5"/><stop offset=".25" stopColor="#ffd18a"/><stop offset="1" stopColor="#ffb45b" stopOpacity="0"/></radialGradient>
          <linearGradient id="pathGlow" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#c1a17a" stopOpacity=".1"/><stop offset="1" stopColor="#d6a56f" stopOpacity=".55"/></linearGradient>
        </defs>
        <circle cx="790" cy="310" r="330" fill="url(#moonGlow)" />
        <circle cx="790" cy="310" r="72" fill="#dce8d9" opacity=".78" />
        {/* distant mountain silhouettes */}
        <g transform={`translate(${camera * .18} 0)`}>
          <path d="M-80 1050 L130 690 L300 920 L500 610 L730 970 L930 700 L1170 1040 L1170 1600 L-80 1600Z" fill="#172f3a"/>
          <path d="M-80 1190 L180 870 L380 1100 L600 820 L840 1160 L1080 890 L1180 1180 L1180 1650 L-80 1650Z" fill="#203e45"/>
        </g>
        {/* tree layers */}
        <g transform={`translate(${camera * .35} 0)`} fill="#102832">
          {[40,210,890,1050].map((x,i)=><g key={x}>
            <path d={`M${x} 1500 L${x+18} 520 L${x+42} 1500Z`} />
            <path d={`M${x-120} 870 Q${x+20} 470 ${x+150} 850 Q${x+95} 1040 ${x-120} 870Z`} />
            <path d={`M${x-100} 1080 Q${x+20} 690 ${x+150} 1080 Q${x+70} 1250 ${x-100} 1080Z`} />
          </g>)}
        </g>
        <g transform={`translate(${camera * .65} 0)`} fill="#1b3b40">
          {[120,360,760,980].map((x)=><g key={x}>
            <path d={`M${x} 1590 L${x+15} 900 L${x+35} 1590Z`} />
            <path d={`M${x-95} 1080 Q${x+20} 760 ${x+125} 1080 Q${x+65} 1220 ${x-95} 1080Z`} />
          </g>)}
        </g>
        {/* forest floor and winding trail */}
        <path d="M0 1330 Q280 1210 540 1335 Q800 1450 1080 1280 L1080 1920 L0 1920Z" fill="#172d32"/>
        <path d="M420 1920 Q475 1660 530 1510 Q600 1380 720 1280 Q840 1200 1080 1220 L1080 1920Z" fill="url(#pathGlow)"/>
        <path d="M0 1640 Q250 1550 470 1660" stroke="#78918a" strokeWidth="9" opacity=".24" fill="none"/>
        {/* foreground leaves */}
        <g fill="#0a2028" opacity=".9">
          <path d="M0 1480 Q100 1260 240 1370 Q150 1510 0 1480Z"/>
          <path d="M1080 1510 Q950 1280 830 1390 Q930 1540 1080 1510Z"/>
          <path d="M0 1800 Q160 1600 310 1740 Q180 1880 0 1800Z"/>
          <path d="M1080 1840 Q920 1620 790 1760 Q910 1910 1080 1840Z"/>
        </g>
        {/* floating pollen and fireflies */}
        {Array.from({length:24},(_,i)=>{
          const x = (i*173 + 61) % 1080;
          const y = 430 + ((i*227)%950);
          const drift = Math.sin(frame/23+i)*18;
          return <circle key={i} cx={x+drift} cy={y-Math.cos(frame/31+i)*22} r={i%4===0?5:2.5} fill="#d8c99c" opacity={.25+((Math.sin(frame/12+i)+1)*.22)} />;
        })}
        {/* glowing discovery */}
        <g opacity={orbReveal} transform={`translate(770 1190) scale(${orbPulse * orbTouch})`}>
          <circle r="150" fill="url(#orbGlow)" opacity=".5"/>
          <circle r="44" fill="#ffd58e" opacity=".23"/>
          <path d="M0 -25 Q25 -5 0 28 Q-25 -5 0 -25Z" fill="#fff4c7"/>
          <circle r="8" fill="#fffdf0"/>
        </g>
        <rect width="1080" height="1920" fill="#9bc2c4" opacity={mist} />
      </svg>
      <svg viewBox="0 0 1080 1920" style={{position:'absolute',width:'100%',height:'100%',overflow:'visible'}}>
        <Character frame={frame} fps={fps}/>
      </svg>
      <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 50% 48%, transparent 38%, rgba(2,10,18,.48) 100%)',pointerEvents:'none'}}/>
    </AbsoluteFill>
  );
};

export const NovaEpisode: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background:'#071426',overflow:'hidden'}}>
      <ForestScene/>
      <div style={{position:'absolute',inset:0,border:'8px solid rgba(225,237,232,.10)',borderRadius:32,pointerEvents:'none'}}/>
      <Audio src={staticFile('audio/dialogue.mp3')} startFrom={0} volume={1}/>
      <Audio src={staticFile('audio/sfx.wav')} startFrom={0} volume={0.28}/>
    </AbsoluteFill>
  );
};
