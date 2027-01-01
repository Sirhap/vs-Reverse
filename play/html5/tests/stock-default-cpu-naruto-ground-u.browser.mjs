import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 await p.evaluate(()=>{
  const audio=window.actualNarutoUAudio=[],draws=window.actualNarutoUDraws=[];
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer){const b=this.buffer;
    audio.push({tick:(bvnLocalDuelEvidence.rows.at(-1)?.tick??-1)+1,n:b.length,hz:b.sampleRate,ch:b.numberOfChannels,state:this.context.state});}
    return start.apply(this,args);
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(image?.width===512&&image?.height===198&&args.length===8)
    draws.push({tick:(bvnLocalDuelEvidence.rows.at(-1)?.tick??-1)+1,rect:args.slice(0,4)});
    return draw.call(this,image,...args);
  };
 });
 let axis="",retreat=0,j=false,jUntil=0,after=-1,seen=null,attempts=0;const rows=[];
 async function key(want){if(axis===want)return;if(axis)await p.keyboard.up(axis);if(want)await p.keyboard.down(want);axis=want;}
 for(let i=0;i<4200;i++){
  await p.clock.runFor(16);
  const fresh=await p.evaluate(after=>bvnLocalDuelEvidence.rows.filter(r=>r.tick>after).map(r=>({
    t:r.tick,active:r.sourceActionOpen,a:r.p1,b:r.p2,human:r.p2HumanInput,animation:r.animation,
    d:r.cpu?.lastDecision?.tick===r.tick?r.cpu.lastDecision:null,shots:r.narutoGroundUShots,fx:r.narutoGroundUFx,contacts:r.contacts,boundary:r.narutoGroundUBoundary})),after);
  assert.deepEqual(errors,[]);if(!fresh.length)continue;
  rows.push(...fresh);const r=rows.at(-1);after=r.t;
  const grant=fresh.find(v=>v.d?.commands?.zhao1===true);
  if(grant&&!seen){attempts++;seen=grant;await key("");if(j){await p.keyboard.up("j");j=false;}}
  if(seen&&r.t>seen.t+150){
   if(rows.some(v=>v.t>seen.t&&v.t<=seen.t+150&&v.contacts.some(c=>c.sourceAction==="naruto-ground-u")))break;
   seen=null;
  }
  if(seen||!r.active)continue;
  const dx=r.b.x-r.a.x,d=Math.abs(dx);
  if(!["walk","idle"].includes(r.a.pose)){await key("");continue;}
  const toward=dx>0?"d":"a",away=dx>0?"a":"d";
  if(j&&r.t>=jUntil){await p.keyboard.up("j");j=false;retreat=r.t+15;}
  if(j)continue;
  if(d<36&&retreat<r.t){await key("");await p.keyboard.down("j");j=true;jUntil=r.t+5;}
  else if(retreat>=r.t)await key(away);
  else if(d>170||r.a.facing!==Math.sign(dx))await key(toward);
  else await key("");
 }
 if(j)await p.keyboard.up("j");await key("");
 console.log(JSON.stringify({samples:rows.length,attempts,remoteDraws:rows.filter(r=>r.d?.remoteU).length,inRange:rows.filter(r=>r.d?.remoteU?.inRange).length,passing:rows.filter(r=>r.d?.remoteU?.passed).map(r=>[r.t,r.a.facing,r.b.facing,r.a.pose,r.b.pose,r.a.hp,r.b.qi,r.d.remoteU.value,r.d.remoteU.inRange,r.d.boundary,Math.abs(r.a.x-r.b.x)]),grants:rows.filter(r=>r.d?.commands?.zhao1).map(r=>[r.t,Math.abs(r.a.x-r.b.x)]),boundaries:rows.filter(r=>r.boundary).slice(0,4)}));
 assert(seen,"no natural original remote zhao1");
 const grantDraw=seen.d.remoteU;
 assert(grantDraw&&grantDraw.threshold===.2&&grantDraw.value<.02);
 const cycle=rows.filter(v=>v.t>=seen.t&&v.t<=seen.t+150);
 const fired=cycle.find(v=>v.shots?.length);
 assert(fired&&fired.b.frame===408&&fired.shots[0].left===3&&fired.shots[0].phase==="flight");
 const hits=cycle.flatMap(v=>v.contacts).filter(h=>h.sourceAction==="naruto-ground-u");
 assert(hits.length&&hits.every(h=>h.hpBefore-h.hpAfter===20&&h.hitType===1&&h.hitVO.id==="zh1"));
 for(const r of cycle.filter(r=>r.contacts.some(h=>h.sourceAction==="naruto-ground-u"))){const old=rows.findLast(v=>v.t<r.t);
   assert(Math.abs(r.a.qi-Math.min(300,old.a.qi+1.6))<1e-7);assert(Math.abs(r.b.qi-Math.min(300,old.b.qi+2))<1e-7);
 }
 const credit=cycle.find(v=>v.b.frame===402),entry=cycle.find(v=>v.b.frame===401);
 assert(credit&&entry&&Math.abs(credit.b.qi-Math.min(300,entry.b.qi+5))<1e-7);
 assert(cycle.some(v=>v.a.pose==="hurt"&&v.a.frame>=777&&v.a.frame<=784));
 assert(cycle.some(v=>v.t>fired.t&&v.b.frame===1&&v.b.pose==="idle"));
 assert(cycle.some(v=>v.t>fired.t&&v.shots?.length===0));
 assert(cycle.some(v=>v.shots?.some(s=>s.left===2)));
 const travel=cycle.filter(v=>v.shots?.[0]?.left===3&&v.shots?.[0]?.phase==="flight");
 assert(travel.some((v,i)=>i>0&&Math.abs(v.shots[0].x-travel[i-1].shots[0].x)===7.5));
 // The detached collision proves an already spawned shot can advance even
 // when the owner has reached a different action frame.
 assert(cycle.some(v=>v.contacts.some(h=>h.sourceAction==="naruto-ground-u")&&v.b.frame!==408));

 assert(cycle.some(v=>v.fx?.source===519));
 assert(rows.every(v=>!v.human));
 const draw=await p.evaluate(()=>window.actualNarutoUDraws),audio=await p.evaluate(()=>window.actualNarutoUAudio);
 assert(draw.some(v=>v.tick>=seen.t&&v.tick<=seen.t+150&&v.rect.join(",")==="1,1,35,51"));
 assert(draw.some(v=>v.tick>=fired.t&&v.tick<=seen.t+150&&v.rect.join(",")==="148,1,33,16"));
 assert(audio.some(v=>v.tick>=seen.t&&v.tick<=seen.t+150&&v.n===11291&&v.hz===22050&&v.ch===1&&v.state==="running"));
 console.log(JSON.stringify({decision:seen.t,range:Math.abs(seen.a.x-seen.b.x),roll:grantDraw.value,fired:fired.t,first:fired.shots[0],hits:hits.map(h=>[h.bulletFrame,h.hpBefore,h.hpAfter]),draws:draw.filter(v=>v.tick>=seen.t&&v.tick<=seen.t+150).length,
  audio:audio.filter(v=>v.tick>=seen.t&&v.tick<=seen.t+150).map(a=>[a.n,a.hz,a.ch,a.state])}));
});
