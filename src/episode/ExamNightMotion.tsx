import React from 'react';
import {PERSIAN_FONT_FAMILY} from '../engine/typography/config';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const C = {
  bg:'#081421', panel:'#102438', panel2:'#17334a', ink:'#f4f5ef',
  muted:'#a9bdc8', mint:'#7ce0c3', gold:'#ffc777', coral:'#ff806f',
  blue:'#72b8f5', line:'rgba(210,235,239,.16)'
};
const clamp = {extrapolateLeft:'clamp' as const, extrapolateRight:'clamp' as const};
const fa = PERSIAN_FONT_FAMILY;

const Fade: React.FC<{children:React.ReactNode; delay?:number; y?:number}> = ({children,delay=0,y=28}) => {
  const f=useCurrentFrame();
  const {fps}=useVideoConfig();
  const p=spring({frame:f-delay,fps,config:{damping:18,stiffness:105}});
  return <div style={{opacity:interpolate(p,[0,1],[0,1]),transform:`translateY(${interpolate(p,[0,1],[y,0])}px)`}}>{children}</div>;
};

const Text: React.FC<{children:React.ReactNode;size?:number;color?:string;weight?:number;align?:'right'|'center'|'left';style?:React.CSSProperties}> =
({children,size=48,color=C.ink,weight=800,align='right',style={}})=>
<div dir="rtl" style={{fontFamily:fa,fontSize:size,color,fontWeight:weight,textAlign:align,lineHeight:1.42,letterSpacing:'-.7px',...style}}>{children}</div>;

const Eyebrow: React.FC<{children:string; color?:string}> = ({children,color=C.mint}) =>
<div dir="rtl" style={{fontFamily:fa,color,fontSize:22,fontWeight:800,letterSpacing:1,display:'flex',alignItems:'center',gap:12}}>
  <span style={{width:34,height:3,background:color,borderRadius:4}}/>{children}
</div>;

const Backdrop: React.FC<{accent?:string; variant?:number}> = ({accent=C.mint,variant=0}) => {
  const f=useCurrentFrame();
  return <AbsoluteFill style={{background:`radial-gradient(ellipse at ${70+(variant%3)*-16}% ${18+(variant%2)*25}%, ${accent}19 0%, transparent 44%), linear-gradient(145deg,#07121e,#0d2132 60%,#091724)`}}>
    <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{position:'absolute'}}>
      {Array.from({length:9},(_,i)=><circle key={i} cx={100+i*133} cy={170+(i%3)*550} r={2+(i%3)} fill={accent} opacity={.12+.08*Math.sin(f/26+i)}/>)}
      <path d={`M-100 ${700+Math.sin(f/45)*24} Q420 ${560+Math.cos(f/50)*30} 1180 ${760+Math.sin(f/55)*35}`} fill="none" stroke={accent} strokeOpacity=".09" strokeWidth="2"/>
      <path d="M-80 1470 Q450 1280 1160 1480" fill="none" stroke="#d8edf5" strokeOpacity=".06" strokeWidth="2"/>
    </svg>
  </AbsoluteFill>;
};

const Glass: React.FC<{children:React.ReactNode;style?:React.CSSProperties}> = ({children,style={}})=>
<div style={{background:'linear-gradient(145deg,rgba(28,57,77,.92),rgba(12,31,47,.92))',border:'1px solid rgba(205,233,239,.14)',borderRadius:28,boxShadow:'0 28px 80px rgba(0,0,0,.24)',...style}}>{children}</div>;

const Clock = ({time='23:47'}:{time?:string}) => <div style={{fontFamily:'ui-monospace,monospace',fontSize:34,fontWeight:700,color:C.gold,letterSpacing:2}}>{time}</div>;

const Scene1:React.FC=()=> {
 const f=useCurrentFrame();
 const shake=Math.sin(f*1.7)*3;
 return <AbsoluteFill><Backdrop accent={C.coral}/>
  <div style={{position:'absolute',top:125,left:72,right:72,display:'flex',justifyContent:'space-between',alignItems:'center'}}><Eyebrow color={C.coral}>راهنمای شب امتحان</Eyebrow><Clock/></div>
  <div style={{position:'absolute',top:330,left:70,right:70}}>
   <Fade><Text size={76}>فردا امتحان داری؟</Text></Fade>
   <Fade delay={12}><Text size={47} color={C.muted} style={{marginTop:16}}>و هنوز نمی‌دونی از کجا شروع کنی؟</Text></Fade>
  </div>
  <div style={{position:'absolute',left:70,right:70,top:690,height:710,transform:`rotate(${shake*.12}deg)`}}>
   {['فصل ۱','جزوه','تمرین‌ها','فصل ۳'].map((v,i)=><Glass key={v} style={{position:'absolute',width:330,height:410,top:(i%2)*155,left:[25,350,100,420][i],transform:`rotate(${[-8,7,4,-5][i]}deg)`,padding:25,boxSizing:'border-box'}}>
    <div style={{height:9,width:'48%',background:[C.mint,C.gold,C.blue,C.coral][i],borderRadius:8,marginBottom:30}}/>
    <Text size={34} color={C.ink}>{v}</Text>
    {Array.from({length:6},(_,j)=><div key={j} style={{height:8,background:'rgba(230,242,245,.16)',borderRadius:9,marginTop:25,width:`${90-j*7}%`}}/>)}
   </Glass>)}
  </div>
  <div style={{position:'absolute',bottom:220,left:80,right:80}}><Fade delay={24}><Glass style={{padding:'25px 30px',borderColor:'rgba(255,128,111,.42)'}}><Text size={36} color={C.coral} align="center">اول نفس عمیق… هنوز وقت داری.</Text></Glass></Fade></div>
 </AbsoluteFill>;
};

const Scene2:React.FC=()=> <AbsoluteFill><Backdrop accent={C.mint} variant={1}/>
 <div style={{position:'absolute',top:210,left:78,right:78}}><Fade><Eyebrow>قدم اول</Eyebrow><Text size={66} style={{marginTop:22}}>قرار نیست همه‌چیز رو بخونی.</Text><Text size={39} color={C.muted} style={{marginTop:18}}>قرار است مهم‌ترین‌ها را درست انتخاب کنی.</Text></Fade></div>
 <div style={{position:'absolute',top:720,left:90,right:90,display:'flex',flexDirection:'column',gap:22}}>
  {[
   {n:'۰۱',title:'مباحث پرتکرار و مهم',sub:'اولویت اصلی تو',color:C.mint,w:'100%'},
   {n:'۰۲',title:'مباحث متوسط',sub:'بعد از تسلط بر مهم‌ها',color:C.gold,w:'78%'},
   {n:'۰۳',title:'جزئیات کم‌اهمیت',sub:'فقط اگر زمان اضافه داشتی',color:C.coral,w:'54%'}
  ].map((x,i)=><Fade key={x.n} delay={i*10}><Glass style={{padding:28,display:'flex',alignItems:'center',gap:22}}>
   <div style={{fontFamily:'ui-monospace',fontSize:35,color:x.color,fontWeight:900}}>{x.n}</div>
   <div style={{flex:1}}><Text size={34}>{x.title}</Text><Text size={22} color={C.muted} weight={500}>{x.sub}</Text><div style={{height:7,background:'rgba(255,255,255,.08)',borderRadius:8,marginTop:18}}><div style={{height:7,width:x.w,background:x.color,borderRadius:8}}/></div></div>
  </Glass></Fade>)}
 </div>
 <div style={{position:'absolute',bottom:190,left:80,right:80}}><Fade delay={35}><Text size={30} color={C.mint} align="center">از روی بارم‌بندی، نمونه‌سؤال و تأکید معلم تصمیم بگیر.</Text></Fade></div>
</AbsoluteFill>;

const Scene3:React.FC=()=> {
 const f=useCurrentFrame();
 const bars=[{t:'مطالعه متمرکز',m:'۲۵ دقیقه',v:25,c:C.mint},{t:'استراحت کوتاه',m:'۵ دقیقه',v:5,c:C.gold},{t:'مرور فعال',m:'۱۵ دقیقه',v:15,c:C.blue}];
 return <AbsoluteFill><Backdrop accent={C.gold} variant={2}/>
  <div style={{position:'absolute',top:190,left:80,right:80}}><Fade><Eyebrow color={C.gold}>قدم دوم</Eyebrow><Text size={64} style={{marginTop:20}}>زمانت رو تکه‌تکه کن.</Text><Text size={34} color={C.muted}>با بازه‌های کوتاه، تمرکزت رو حفظ کن.</Text></Fade></div>
  <Glass style={{position:'absolute',top:610,left:82,right:82,padding:34}}>
   <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:32}}><Text size={32}>چرخه پیشنهادی</Text><Clock time="00:45"/></div>
   {bars.map((b,i)=><div key={b.t} style={{marginTop:24}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><Text size={27}>{b.t}</Text><Text size={25} color={b.c}>{b.m}</Text></div>
    <div style={{height:18,background:'rgba(255,255,255,.08)',borderRadius:12,marginTop:12,overflow:'hidden'}}><div style={{height:'100%',width:`${interpolate(f,[i*12,i*12+24],[0,b.v/45*100],clamp)}%`,background:b.c,borderRadius:12}}/></div>
   </div>)}
  </Glass>
  <div style={{position:'absolute',top:1310,left:95,right:95}}><Fade delay={24}><Text size={32} color={C.gold} align="center">اگر تمرکزت افت کرد، چند دقیقه از میز فاصله بگیر.</Text></Fade></div>
  <div style={{position:'absolute',bottom:200,left:80,right:80}}><Fade delay={34}><Glass style={{padding:26}}><Text size={29} align="center">گوشی و اعلان‌ها؟ بیرون از محدوده مطالعه!</Text></Glass></Fade></div>
 </AbsoluteFill>;
};

const Scene4:React.FC=()=> {
 const f=useCurrentFrame();
 const steps=['کتاب را ببند','از خودت سؤال بپرس','جواب را با صدای بلند بگو','فقط جاهای فراموش‌شده را مرور کن'];
 return <AbsoluteFill><Backdrop accent={C.blue} variant={3}/>
  <div style={{position:'absolute',top:200,left:80,right:80}}><Fade><Eyebrow color={C.blue}>قدم سوم</Eyebrow><Text size={66} style={{marginTop:20}}>فقط دوباره‌خوانی نکن!</Text><Text size={34} color={C.muted}>مغزت را وادار کن اطلاعات را به یاد بیاورد.</Text></Fade></div>
  <div style={{position:'absolute',top:690,left:90,right:90}}>
   <Glass style={{padding:36,marginBottom:32}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><Text size={30}>آزمون از خود</Text><div style={{width:76,height:76,borderRadius:24,background:'rgba(114,184,245,.16)',display:'grid',placeItems:'center',fontSize:42,color:C.blue}}>?</div></div>
    <Text size={44} style={{marginTop:30}}>«مهم‌ترین نکته این فصل چی بود؟»</Text>
    <div style={{height:2,background:C.line,marginTop:36}}/>
    <Text size={24} color={C.muted} weight={500} style={{marginTop:22}}>بدون نگاه کردن به کتاب، جواب بده.</Text>
   </Glass>
   {steps.map((s,i)=><Fade key={s} delay={i*8}><div style={{display:'flex',alignItems:'center',gap:20,marginTop:20}}>
    <div style={{width:48,height:48,borderRadius:16,background:i===0?C.blue:'rgba(114,184,245,.16)',color:i===0?C.bg:C.blue,display:'grid',placeItems:'center',fontSize:23,fontWeight:900}}>{i+1}</div>
    <Text size={29} weight={700}>{s}</Text>
   </div></Fade>)}
  </div>
 </AbsoluteFill>;
};

const Scene5:React.FC=()=> <AbsoluteFill><Backdrop accent={C.coral} variant={4}/>
 <div style={{position:'absolute',top:220,left:80,right:80}}><Fade><Eyebrow color={C.coral}>قدم چهارم</Eyebrow><Text size={67} style={{marginTop:20}}>تا صبح بیدار نمون.</Text><Text size={36} color={C.muted}>خواب بخشی از فرایند یادگیریه، نه اتلاف وقت.</Text></Fade></div>
 <div style={{position:'absolute',top:720,left:100,right:100,display:'flex',justifyContent:'center'}}>
  <div style={{width:540,height:540,borderRadius:270,border:'2px solid rgba(255,128,111,.3)',display:'grid',placeItems:'center',position:'relative',boxShadow:'0 0 90px rgba(255,128,111,.12)'}}>
   <div style={{fontSize:190}}>🌙</div>
   <div style={{position:'absolute',top:40,right:55,fontSize:44,color:C.gold}}>✦</div><div style={{position:'absolute',bottom:70,left:55,fontSize:34,color:C.mint}}>✧</div>
   <div style={{position:'absolute',bottom:-70}}><Clock time="خواب کافی"/></div>
  </div>
 </div>
 <div style={{position:'absolute',top:1410,left:90,right:90}}><Fade delay={24}><Glass style={{padding:30}}><Text size={33} align="center">وسایل امتحان را آماده کن، مرور سبک انجام بده و بخواب.</Text></Glass></Fade></div>
 <div style={{position:'absolute',bottom:170,left:90,right:90}}><Fade delay={34}><Text size={25} color={C.coral} align="center">شب‌بیداری طولانی می‌تواند تمرکز و یادآوری را مختل کند.</Text></Fade></div>
</AbsoluteFill>;

const Scene6:React.FC=()=> {
 const f=useCurrentFrame();
 const scale=interpolate(f,[0,35],[.82,1],clamp);
 return <AbsoluteFill><Backdrop accent={C.mint} variant={5}/>
  <div style={{position:'absolute',top:360,left:75,right:75,textAlign:'center',transform:`scale(${scale})`}}>
   <Fade><div style={{fontSize:110,color:C.gold,marginBottom:30}}>✦</div><Eyebrow>یادت بمونه</Eyebrow><Text size={72} align="center" style={{marginTop:36}}>شب امتحان، زمانِ یاد گرفتنِ همه‌چیز نیست.</Text><Text size={72} color={C.mint} align="center" style={{marginTop:18}}>زمانِ هوشمندانه انتخاب کردنه.</Text></Fade>
  </div>
  <div style={{position:'absolute',bottom:270,left:100,right:100}}><Fade delay={20}><Glass style={{padding:28}}><Text size={30} align="center">آرامش + اولویت‌بندی + مرور فعال + خواب کافی</Text></Glass></Fade></div>
  <div style={{position:'absolute',bottom:125,left:80,right:80}}><Text size={23} color={C.muted} align="center">Mindora  |  آموزش هوش مصنوعی و مهارت‌های یادگیری</Text></div>
 </AbsoluteFill>;
};

const scenes=[
 {from:0,duration:180,component:Scene1},
 {from:180,duration:210,component:Scene2},
 {from:390,duration:210,component:Scene3},
 {from:600,duration:210,component:Scene4},
 {from:810,duration:210,component:Scene5},
 {from:1020,duration:180,component:Scene6}
];

export const ExamNightMotion:React.FC=()=>{
 const f=useCurrentFrame();
 const {fps}=useVideoConfig();
 const fade=interpolate(f,[0,12,1338,1349],[0,1,1,0],clamp);
 return <AbsoluteFill style={{background:C.bg,opacity:fade,overflow:'hidden'}}>
  {scenes.map(({from,duration,component:Comp},i)=><Sequence key={i} from={from} durationInFrames={duration}><Comp/></Sequence>)}
  <Audio src={staticFile('audio/exam-night-voice.mp3')} volume={1}/>
  <div style={{position:'absolute',top:55,left:70,right:70,display:'flex',justifyContent:'space-between',opacity:.55}}>
   <div style={{fontFamily:fa,fontSize:20,color:'#d9e7eb',fontWeight:800}}>MINDORA</div>
   <div style={{width:140,height:4,background:'rgba(255,255,255,.2)',borderRadius:5,overflow:'hidden'}}><div style={{height:'100%',width:`${f/1350*100}%`,background:C.mint}}/></div>
  </div>
 </AbsoluteFill>;
};
