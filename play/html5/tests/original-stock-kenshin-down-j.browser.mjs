import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-kenshin.mjs",process.env.BVN_PREVIEW_URL).href);
 const proof=await p.evaluate(async()=>{
  const S=await import("./original-stock-kenshin.mjs"),J=await import("./stock-kenshin-first-j.mjs");
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import("./stock-training-candidate-lane.mjs");
  const {createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const pack=await S.loadOriginalKenshinDownJ(),chainPack=await S.loadOriginalKenshinChain();
  if(!pack||!chainPack)throw Error("missing original down");
  const step=(s,input={},animation=true,targetBody=null)=>J.stepKenshinFirstJ(s,{animation,input,chainPack,downPack:pack,targetBody});
  const init=d=>J.enterKenshinFirstJ({id:"kenshin",actorSymbol:618,x:500,y:570,facing:d,vecX:0,vecY:0,frame:1,pose:"idle"},{attack:true},{alive:true,grounded:true});
  const to=(s,f)=>{for(let n=0;s.frame!==f&&n<60;n++)s=step(s);if(s.frame!==f)throw Error("frame "+f);return s;};
  const down=(s,input={attack:true,down:true})=>step(s,input,false);
  const traces=[];
  for(const d of [-1,1]){
   const j2=step(to(init(d),164),{attack:true},false);
   const grants=[179,180,185,186].map(f=>down(to(j2,f)).frame);
   const neutralDown=down(init(d)),doubleDir=down(to(j2,180),{attack:true,down:true,up:true});
   const start=down(to(j2,180)),gate=to(start,223),gbox=pack.checkerArea(gate.frame,gate.x,gate.y,d);
   const nearBox={x:gbox.x+(d===1?10:65),y:gbox.y+1,width:12,height:10};
   const early=step(gate,{},false,nearBox),damage=to(early,235);
   let a=start,far=[];while(a.frame!==1){a=step(a);far.push(a);}
   const exactEdge=step(gate,{},false,{x:gbox.x+(d===1?8.4:-8.4)+gbox.width,y:gbox.y,width:12,height:10});
   const body0=pack.bodyArea(221,500,570,d),body1=pack.bodyArea(223,500,570,d);
   traces.push({d,grants,neutral:neutralDown.frame,both:doubleDir.frame,early:[gate.frame,early.frame,early.earlyFrom,early.vecX,early.dampingX,early.shadow,early.checkArmed],
    edge:exactEdge.frame,noDamageAtGate:J.readKenshinFirstJHitVO(pack,gate)===null&&!pack.attackArea(gate.frame,gate.x,gate.y,d),
    noDamageAtEntry:J.readKenshinFirstJHitVO(pack,early)===null,damage:J.readKenshinFirstJHitVO(pack,damage),
    farFrames:far.map(s=>s.frame),gain:far.filter(s=>s.qiDelta).map(s=>[s.frame,s.qiDelta]),natural234:far.filter(s=>s.frame===234).map(s=>[s.earlyFrom,s.shadow,s.checkArmed,s.vecX]),bodyShift:body1.x-body0.x,
    cancel:[244,245,254,255].map(f=>step(to(early,f),{attack:true},false).frame)});
  }
  const sounds=[222,223,234].map(f=>{const a=pack.sound(f);return {f,len:a.length,hz:a.sampleRate,ch:a.numberOfChannels,last:a.getChannelData(0).at(-1),nonzero:a.getChannelData(0).some(v=>v!==0),right:a.getChannelData(1).some(v=>v!==0),silence:a.getChannelData(0).slice(33367).every(v=>v===0)&&a.getChannelData(1).slice(33367).every(v=>v===0)};});
  // Start real signed runtime lane with 0 and 295 Qi, no manufactured
  // hit: confirm F222 is the only explicit gain even on a whiff.
  const e=await loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true}),h=createTrainingCandidateHooks(e),resources=[];
  for(const qi of [0,295]){
   const target={...createLocalStockActor("ichigo",{slot:"p1",x:825,y:570,facing:-1}),qi:0};
   let a={...createLocalStockActor("kenshin",{slot:"p2",x:250,y:570,facing:1}),qi,energy:100,energyMax:100,fzqi:100};
   const rows=[];for(let world=1;world<170;world++){
    const c={stage,mode:40,tick:world,outerTick:world,actionEnabled:true,animation:world%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    a=h.stepActor(a,target,{attack:world===1||a.frame===164||a.frame===180,down:a.frame===180},c);
    rows.push([a.frame,a.qi,a.energy,a.candidateJ?.qiDelta??0]);
   }
   resources.push({qi,end:a.qi,energy:a.energy,gains:rows.filter(r=>r[3]),endFrame:a.frame});
  }
  e.dispose();pack.dispose();chainPack.dispose();return {traces,sounds,resources};
 });
 console.log(JSON.stringify(proof));
 for(const t of proof.traces){
  assert.deepEqual(t.grants,[179,221,221,186]);assert.equal(t.neutral,156);assert.equal(t.both,180);
  assert.deepEqual(t.early,[223,234,223,9.6*t.d,.96,false,false]);assert.equal(t.edge,223);
  assert(t.noDamageAtGate&&t.noDamageAtEntry);assert.equal(t.damage.power,50);assert.equal(t.damage.hitType,1);
  assert(t.farFrames.includes(233)&&t.farFrames.includes(234));assert.deepEqual(t.gain,[[222,10]]);
  assert.deepEqual(t.natural234,[[null,true,true,9.6*t.d]]);assert(Math.abs(t.bodyShift-31*t.d)<1e-8);
  assert.deepEqual(t.cancel,[244,194,194,255]);
 }
 assert.deepEqual(proof.sounds.map(s=>[s.len,s.hz,s.ch,s.nonzero,s.right]),[[59075,44100,2,true,true],[39168,44100,2,true,true],[4130,11025,2,true,true]]);
 assert(proof.sounds[1].silence);
 for(const t of proof.resources){assert.equal(t.end,Math.min(300,t.qi+10));assert.equal(t.energy,100);assert.equal(t.endFrame,1);assert.deepEqual(t.gains,[[222,Math.min(300,t.qi+10),100,10]]);}
}finally{await b.close();}
