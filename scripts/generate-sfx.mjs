import fs from 'node:fs';
const rate = 44100, seconds = 10, count = rate * seconds;
const data = Buffer.alloc(44 + count * 2);
data.write('RIFF',0); data.writeUInt32LE(36 + count*2,4); data.write('WAVE',8);
data.write('fmt ',12); data.writeUInt32LE(16,16); data.writeUInt16LE(1,20); data.writeUInt16LE(1,22);
data.writeUInt32LE(rate,24); data.writeUInt32LE(rate*2,28); data.writeUInt16LE(2,32); data.writeUInt16LE(16,34);
data.write('data',36); data.writeUInt32LE(count*2,40);
let seed=1234567;
const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647*2-1;};
for(let i=0;i<count;i++){
  const t=i/rate;
  let sample=0;
  // Soft wind bed, two quiet footstep clusters and a transition whoosh.
  sample += (random()*0.035) * (0.5+0.5*Math.sin(t*0.7));
  for(const at of [0.7,1.35,2.0,2.65,3.3,4.0,4.7,5.4,7.8,8.5]){
    const d=t-at;
    if(d>=0 && d<0.16) sample += Math.sin(d*2*Math.PI*(75+25*Math.exp(-d*25)))*Math.exp(-d*24)*0.12;
  }
  const w=t-4.25;
  if(w>0 && w<1.1) sample += random()*Math.sin(Math.PI*w/1.1)*0.18;
  const v=Math.max(-1,Math.min(1,sample));
  data.writeInt16LE(Math.round(v*32767),44+i*2);
}
fs.mkdirSync('public/audio',{recursive:true}); fs.writeFileSync('public/audio/sfx.wav',data);
