import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{const p=await browser.newPage();await p.goto(new URL("assets/stock-renji-air/manifest.json",url).href);
 const result=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-renji.mjs"),m=await import(root+"stock-renji-air.mjs"),{createStockJump}=await import(root+"stock-jump.mjs");
  const j1=await api.loadOriginalRenjiFirstJ(),j23=await api.loadOriginalRenjiJ23({firstJ:j1}),groundU=await api.loadOriginalRenjiGroundU({j23}),pack=await api.loadOriginalRenjiAir({groundU});
  const a=face=>({id:"renji",x:405,y:330,facing:face,alive:true,active:"move",move:{jumpState:createStockJump("renji",{x:405,y:330,facing:face,phase:"midair",inAir:true,controllerOnFloor:false,jumpTimes:1,airHitTimes:1})}}),runs=[];
  for(const face of [-1,1])for(const kind of ["j","u","chain"]){
   const input=face===1?{right:true}:{left:true};let s=m.enterRenjiAir(pack,a(face),{...input,...(kind==="u"?{skill:true}:{attack:true})});
   const landed=[],cues=[],hits=[],motions=[],start=[s.frame,s.actionState,s.x,s.jumpTimes,s.airHitTimes];
   if(s.soundFrame)cues.push(s.soundFrame);
   for(let i=0;i<100&&s.phase!=="fall";i++){
    const old=s,animation=i%2===1;s=m.stepRenjiAir(pack,s,{...input,skill:kind==="chain"&&s.skillGrant},{animation});
    if(s.soundFrame)cues.push(s.soundFrame);if(animation&&[92,102,107].includes(s.frame))motions.push([s.frame,s.vecX,s.vecY,s.dampingX,s.dampingY,s.qiDelta,s.skillGrant]);
    if(animation){const h=m.readRenjiAirHitVO(pack,s);if(h)hits.push([s.frame,h.id,h.power,h.hitType,h.hity,h.hurtType]);}
    if(!s.inAir)landed.push(s.frame);if(m.readRenjiAirHitVO(pack,{...s}))throw Error("unsigned hit");
    if(m.stepRenjiAir&&old.phase!=="fall"&&m.stepRenjiAir(pack,old,{}, {worldRan:false})!==old)throw Error("frozen clock changed");
   }
   runs.push({kind,face,start,cues,hits,motions,end:[s.phase,s.frame,s.jumpTimes,s.airHitTimes],landed});
  }
  const actor=a(1),opt={attack:true},neg=[m.enterRenjiAir(pack,{...actor,y:570},opt),m.enterRenjiAir(pack,{...actor,renjiAirSpent:true},opt),m.enterRenjiAir(pack,{...actor,move:{jumpState:{...actor.move.jumpState,airHitTimes:0}}},opt),m.enterRenjiAir({...pack},actor,opt)];
  // #696 has no 空中必杀 label. The original attackAIR and skillAIR
  // independent key readers still admit their button with I held.
  const mixed=[[{super:true},null],[{attack:true,super:true},"跳砍"],[{skill:true,super:true},"跳招"],[{attack:true,skill:true,super:true},"跳砍"]]
    .map(([input,expect])=>[m.enterRenjiAir(pack,actor,input)?.actionLabel??null,expect]);
  pack.dispose();groundU.dispose();j23.dispose();j1.dispose();return {runs,neg,mixed};
 },new URL("core/",url).href);
 assert(result.neg.every(v=>v===null));assert.deepEqual(result.mixed.map(x=>x[0]),result.mixed.map(x=>x[1]));
 for(const r of result.runs){
  assert.deepEqual(r.end,["fall",65,0,0]);assert.deepEqual(r.start,r.kind==="u"?[101,11,405,0,0]:[85,10,405+4*r.face,0,0]);
  assert.deepEqual(r.cues,r.kind==="u"?[101,107]:r.kind==="j"?[87]:[87,101,107]);
  const j=[89,90,91,92].map(f=>[f,"tk",40,1,6,0]),u=Array.from({length:8},(_,i)=>[107+i,"tz",100,6,6,1]);assert.deepEqual(r.hits,r.kind==="u"?u:r.kind==="j"?j:[...j,...u]);
  if(r.kind!=="j"){assert(r.motions.some(([f,vx,vy,,,q])=>f===102&&vx===-2*r.face&&vy===-4&&q===5));assert(r.motions.some(([f,,,dx,dy])=>f===107&&dx===.2&&dy===.4));}
 }
 console.log(JSON.stringify(result.runs.map(({kind,face,start,end,cues,hits})=>({kind,face,start,end,cues,hitFrames:hits.map(h=>h[0])}))));
}finally{await browser.close();}
