import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 await p.evaluate(()=>{
  const audio=window.actualAirJAudio=[],draws=window.actualAirJDraws=[];
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer){const b=this.buffer;audio.push({tick:(bvnLocalDuelEvidence.rows.at(-1)?.tick??-1)+1,n:b.length,hz:b.sampleRate,ch:b.numberOfChannels,state:this.context.state});}return start.apply(this,args);};
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(image?.width===72&&image?.height===577&&args.length===8)draws.push({tick:(bvnLocalDuelEvidence.rows.at(-1)?.tick??-1)+1,rect:args.slice(0,4)});return draw.call(this,image,...args);};
 });
 let axis="",jump=false,release=0,lastJump=-100,after=-1,seen=null;const rows=[];
 async function key(want){if(axis===want)return;if(axis)await p.keyboard.up(axis);if(want)await p.keyboard.down(want);axis=want;}
 for(let i=0;i<4200;i++){
  try{await p.clock.runFor(16);}catch(e){console.log(JSON.stringify(await p.evaluate(()=>bvnLocalDuelEvidence.rows.slice(-4))));throw e;}
  const fresh=await p.evaluate(after=>bvnLocalDuelEvidence.rows.filter(r=>r.tick>after).map(r=>({
     t:r.tick,active:r.sourceActionOpen,a:r.p1,b:r.p2,human:r.p2HumanInput,animation:r.animation,
     d:r.cpu?.lastDecision?.tick===r.tick?r.cpu.lastDecision:null,fx:r.effects?.p2,contacts:r.contacts,boundary:r.narutoAirJBoundary})),after);
  assert.deepEqual(errors,[]);if(!fresh.length)continue;
  rows.push(...fresh);const r=rows.at(-1);after=r.t;
  const grant=fresh.find(v=>v.d?.commands?.airJ===true);
  if(grant&&!seen){seen=grant;await key("");if(jump){await p.keyboard.up("k");jump=false;}}
  if(seen&&r.t>seen.t+100){
   if(rows.some(v=>v.t>seen.t&&v.t<=seen.t+100&&v.contacts.some(c=>c.sourceAction==="naruto-air-j")))break;
   seen=null;
  }
  if(seen||!r.active)continue;
  if(jump&&r.t>=release){await p.keyboard.up("k");jump=false;}
  const dx=r.b.x-r.a.x,d=Math.abs(dx),toward=dx>0?"d":"a";
  if(d>(r.b.inAir?38:47)&&["idle","walk","jump"].includes(r.a.pose))await key(toward);
  else if(d<(r.b.inAir?12:19)&&["idle","walk","jump"].includes(r.a.pose))await key(dx>0?"a":"d");
  else await key("");
  if(!jump&&r.t-lastJump>=40&&!r.b.inAir&&["idle","walk"].includes(r.b.pose)&&["idle","walk"].includes(r.a.pose)&&d<=95){
   await p.keyboard.down("k");jump=true;release=r.t+8;lastJump=r.t;
  }
 }
 if(jump)await p.keyboard.up("k");await key("");
 const decisions=rows.filter(r=>r.d?.airJ);
 console.log(JSON.stringify({samples:rows.length,air:decisions.length,range:decisions.filter(r=>r.d.airJ.attackRange).length,above:decisions.filter(r=>r.b.y<r.a.y).length,ground:decisions.filter(r=>r.d.airJ.groundTarget).length,
  groundRanges:decisions.filter(r=>r.d.airJ.groundTarget).map(r=>[r.t,r.d.airJ.attackRange,r.a.y,r.b.y,r.a.x,r.b.x,r.a.facing,r.b.facing]),nativeJump:rows.filter(r=>r.b.pose==="jump"&&r.b.y<570).length,grants:rows.filter(r=>r.d?.commands?.airJ).map(r=>[r.t,r.a.frame,r.b.frame,r.a.y,r.b.y,Math.abs(r.a.x-r.b.x)]),
  boundaries:rows.filter(r=>r.boundary).slice(0,3)}));
 assert(seen,"no natural source Air J grant with actual hit");
 const d=seen.d.airJ;assert(d.groundTarget&&d.attackRange&&seen.b.y<seen.a.y);
 assert(d.draws.find(v=>v.id==="attackAIR").threshold===10);
 const cycle=rows.filter(r=>r.t>=seen.t&&r.t<=seen.t+100);
 const air=cycle.filter(r=>r.b.pose==="naruto-air-j");
 assert(air.some(r=>[85,86].includes(r.b.frame))&&air.some(r=>r.b.frame>=89&&r.b.frame<=92));
 const hits=cycle.flatMap(r=>r.contacts).filter(h=>h.sourceAction==="naruto-air-j");
 assert(hits.length&&hits.every(h=>h.hpBefore-h.hpAfter===30&&h.hitType===2&&h.hitVO.id==="tk"));
 assert(cycle.some(r=>r.a.frame>=777&&r.a.frame<=784&&r.a.pose==="hurt"));
 assert(cycle.some(r=>r.fx?.source===662));
 for(const row of cycle.filter(r=>r.contacts.some(c=>c.sourceAction==="naruto-air-j"))){
   const before=rows.findLast(v=>v.t<row.t);
   assert(Math.abs(row.a.qi-Math.min(300,before.a.qi+2.4))<1e-7);
   assert(Math.abs(row.b.qi-Math.min(300,before.b.qi+5.1))<1e-7);
 }
 assert(cycle.filter(r=>r.d?.commands?.airJ).length===1,"one air-J grant before source landing");
 assert(cycle.some(r=>r.b.pose==="jump"&&r.b.frame===69)&&cycle.some(r=>r.b.pose==="jump"&&r.b.frame===74)&&cycle.some(r=>r.b.pose==="idle"&&r.b.frame===1));
 assert(rows.every(r=>!r.human));
 const draws=await p.evaluate(()=>window.actualAirJDraws),audio=await p.evaluate(()=>window.actualAirJAudio);
 assert(draws.some(r=>r.tick>=seen.t&&r.tick<=seen.t+100&&r.rect.join(",")==="1,193,70,95"));
 assert(audio.some(r=>r.tick>=seen.t&&r.tick<=seen.t+100&&r.n===5286&&r.hz===44100&&r.ch===1&&r.state==="running"));
 assert(audio.some(r=>r.tick>=seen.t&&r.tick<=seen.t+100&&r.n===16128&&r.hz===22050&&r.ch===1&&r.state==="running"));
 console.log(JSON.stringify({grant:seen.t,range:Math.abs(seen.a.x-seen.b.x),height:seen.a.y-seen.b.y,draw:d.draws.find(v=>v.id==="attackAIR"),entry:air[0],hits:hits.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),draws:draws.filter(r=>r.tick>=seen.t&&r.tick<=seen.t+100).length,
 audio:audio.filter(r=>r.tick>=seen.t&&r.tick<=seen.t+100).map(r=>[r.n,r.hz,r.ch,r.state])}));
});
