import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";

// Actual default Mode22, no injected RNG or game state. Seek early source J
// pressure, then inspect the actual AI draw and subsequent real actor frames.
await withDefaultCpuFight(async({p,errors})=>{
 await p.evaluate(()=>{
   const records=window.actualPressureAudio=[],draws=window.actualPressureDraws=[];
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
     if(image?.width===57&&image?.height===502&&args.length===8)
       draws.push({tick:(window.bvnLocalDuelEvidence?.rows.at(-1)?.tick??-1)+1,rect:args.slice(0,4)});
     return draw.call(this,image,...args);
   };
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer){const b=this.buffer;
     records.push({tick:(window.bvnLocalDuelEvidence?.rows.at(-1)?.tick??-1)+1,n:b.length,hz:b.sampleRate,ch:b.numberOfChannels,context:this.context.state});}
     return start.apply(this,args);
   };
 });
 let axis="",j=false,release=0,seen=null,after=-1;
 const rows=[];
 async function key(want){
   if(axis===want)return;
   if(axis)await p.keyboard.up(axis);
   if(want)await p.keyboard.down(want);
   axis=want;
 }
 for(let i=0;i<4200;i++){
   await p.clock.runFor(16);
   const fresh=await p.evaluate(after=>bvnLocalDuelEvidence.rows.filter(r=>r.tick>after).map(r=>({
     t:r.tick,active:r.sourceActionOpen,a:r.p1,b:r.p2,human:r.p2HumanInput,
     decision:r.cpu?.lastDecision?.tick===r.tick?r.cpu.lastDecision:null,contacts:r.contacts})),after);
   assert.deepEqual(errors,[]);
   if(!fresh.length)continue;
   rows.push(...fresh);const r=rows.at(-1);after=r.t;
   const grant=fresh.find(r=>r.decision?.pressure?.reason==="zhao3-counter"&&r.decision.commands.zhao3);
   if(grant&&!seen){seen=grant;if(j){await p.keyboard.up("j");j=false;}await key("");}
   if(seen&&r.t>seen.t+100){
     const hits=rows.filter(v=>v.t>=seen.t&&v.t<=seen.t+100).flatMap(v=>v.contacts);
     if(hits.some(h=>h.attacker==="p2"&&h.target==="p1"&&[496,497,498,504,505].includes(h.sourceFrame)))break;
     seen=null;
   }
   if(seen)continue;
   if(!r.active)continue;
   if(j&&r.t>=release){await p.keyboard.up("j");j=false;}
   if(j)continue;
   const dx=r.b.x-r.a.x;
   if(["idle","walk"].includes(r.a.pose)&&["idle","walk"].includes(r.b.pose)&&Math.abs(dx)>=35&&Math.abs(dx)<=80){
     await key("");await p.keyboard.down("j");j=true;release=r.t+5;
   }else if(r.a.pose==="idle"||r.a.pose==="walk"){
     await key(Math.abs(dx)>55?(dx>0?"d":"a"):Math.abs(dx)<35?(dx>0?"a":"d"):"");
   }else await key("");
 }
 if(j)await p.keyboard.up("j");await key("");
 const early=rows.filter(r=>r.decision?.pressure&&r.a.frame>=127&&r.a.frame<=129);
 console.log(JSON.stringify({samples:rows.length,early:early.length,passing:early.filter(r=>r.decision.pressure.draws.some(v=>v.id==="zhao3"&&v.passed)).map(r=>[r.t,r.a.frame,r.b.frame,r.decision.pressure.reason,r.decision.boundary,Math.abs(r.a.x-r.b.x)]),jFrames:rows.filter(r=>r.a.frame>=127&&r.a.frame<=129).length}));
 assert(seen,"no natural source pressure 招3 grant");
 const d=seen.decision.pressure.draws.find(v=>v.id==="zhao3");
 assert.equal(d.threshold,2);assert(d.value<.2);
 assert(seen.a.frame>=127&&seen.a.frame<=129);
 const entered=rows.find(r=>r.t>seen.t&&r.t<=seen.t+3&&[490,491].includes(r.b.frame));
 assert(entered,"the natural AI grant must enter source 招3 in the real host");
 assert(rows.some(r=>r.t>entered.t&&r.b.frame===494));
 assert(rows.some(r=>r.t>entered.t&&r.b.frame===496));
 assert(rows.every(r=>!r.human));
 const contacts=rows.filter(r=>r.t>=entered.t&&r.t<=entered.t+100).flatMap(r=>r.contacts);
 assert(contacts.some(c=>c.attacker==="p2"&&c.target==="p1"&&[496,497,498,504,505].includes(c.sourceFrame)&&c.hpBefore>c.hpAfter),
   "natural source 招3 must cause a real damage contact");
 const drawn=await p.evaluate(()=>window.actualPressureDraws);
 assert(drawn.some(e=>e.tick>=entered.t&&e.tick<=entered.t+100&&e.rect[0]===1&&e.rect[1]===1&&e.rect[2]===35&&e.rect[3]===47),"actual original F490 atlas cell not drawn");
 const skill=rows.filter(r=>r.t>=entered.t&&r.b.pose==="zhao3");
 const heard=await p.evaluate(()=>window.actualPressureAudio);
 const expected=[[494,8064,22050,2],[495,8064,44100,1]];
 for(const [frame,n,hz,ch] of expected){const r=skill.find(r=>r.b.frame===frame);assert(r);
   assert(heard.some(e=>e.tick===r.t&&e.n===n&&e.hz===hz&&e.ch===ch),"missing actual source sound F"+frame);}

 console.log(JSON.stringify({decision:seen.t,player:seen.a.frame,roll:d.value,entered:entered.t,frame:entered.b.frame,
  contacts:rows.filter(r=>r.t>=entered.t&&r.t<entered.t+90).flatMap(r=>r.contacts).map(c=>[c.attacker,c.target,c.kind,c.sourceFrame,c.hpBefore,c.hpAfter])}));
});
