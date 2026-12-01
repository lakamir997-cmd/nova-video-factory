import {sampleEntrance,sampleFloat,sampleProgress,sampleStackedBarProgress} from "../src/engine/graphics/motion";

const kinds=["reveal","assemble","transform","follow","settle","exit"] as const;
for(const kind of kinds){
  const before=sampleEntrance(kind,0,30);
  const middle=sampleEntrance(kind,30,30);
  const end=sampleEntrance(kind,90,30);
  if(!Number.isFinite(before.opacity)||!Number.isFinite(middle.scale)||!Number.isFinite(end.translateY))
    throw new Error(`Non-finite motion sample for ${kind}`);
  if(kind!=="exit" && (before.opacity!==0 || end.opacity!==1))
    throw new Error(`Entrance ${kind} must begin hidden and settle fully visible`);
  if(kind==="exit" && (before.opacity!==1 || end.opacity!==0))
    throw new Error("Exit must begin visible and finish hidden");
}
const floatA=sampleFloat(45,30,2,14);
const floatB=sampleFloat(45,30,2,14);
if(floatA.x!==floatB.x||floatA.y!==floatB.y) throw new Error("Float motion must be deterministic for a frame.");
if(sampleProgress(-10,100)!==0||sampleProgress(150,100)!==1) throw new Error("Progress must clamp to [0,1].");
const barDuration=Math.round(30*.7);
if(sampleStackedBarProgress(0,barDuration,60,0,"exit")!==1 ||
   sampleStackedBarProgress(59,barDuration,60,0,"exit")!==1 ||
   sampleStackedBarProgress(60,barDuration,60,0,"exit")!==1)
  throw new Error("Exit charts must remain fully filled throughout the exit animation.");
if(sampleStackedBarProgress(59,barDuration,60,0,"assemble")!==0 ||
   sampleStackedBarProgress(60,barDuration,60,0,"assemble")!==0 ||
   sampleStackedBarProgress(80,barDuration,60,0,"assemble")!==1)
  throw new Error("Entrance chart bars must respect their configured delay and duration.");
if(sampleStackedBarProgress(80,barDuration,60,1,"assemble")!==0)
  throw new Error("Each entrance chart bar must retain its stagger delay.");
console.log("Graphic motion primitives passed: deterministic samples, bounded progress and complete entrance/exit states.");
