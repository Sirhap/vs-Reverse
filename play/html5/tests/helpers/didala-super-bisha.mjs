import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";
export async function exerciseDidalaSuper({p,boundaries=false}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const tick=async(ms=22)=>{await p.clock.runFor(ms);await sleep(2);};
 const wait=async(pred,label,max=1000)=>{for(let i=0;i<max;i++){const r=await read();if(pred(r))return r;await tick();}throw Error(label+" "+JSON.stringify(await read()));};
 const idle=r=>r.p2.active==="move"&&r.p2.frame===1&&r.p1.pose==="idle";
 const initial=await wait(r=>idle(r)&&r.p2.qi===300,"initial idle"),floor=initial.p2.y;
 assert(initial.didalaBishaSuper.traceReady);
 const span=(a,b)=>p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[a,b]);
 const observed=()=>p.evaluate(()=>({...didalaObserved,pcm:[...didalaObserved.pcm]}));
 async function approach(remote=false){
  const r=await wait(idle,"stand before spacing");const toward=r.p2.x>r.p1.x?"ArrowLeft":"ArrowRight",dir=remote?(toward==="ArrowLeft"?"ArrowRight":"ArrowLeft"):toward;
  const gap=r=>Math.abs(r.p1.x-r.p2.x);
  if(remote?gap(r)<450:gap(r)>31){await p.keyboard.down(dir);await wait(r=>remote?gap(r)>=450:gap(r)<=31,"normal spacing");await p.keyboard.up(dir);}
  return wait(idle,"settle after spacing");
 }
 async function cast(remote=false){
  await wait(r=>idle(r)&&r.p2.qi===300&&r.p1.hp===1000,"full before super");await approach(remote);
  if(remote){await p.keyboard.down("ArrowDown");await wait(r=>r.p2.active==="didala-guard"&&r.p2.actionState===20,"authentic guard grant");await tick(50);}
  const pre=await read(),obs=await observed();
  await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");
  await wait(r=>r.p2.active==="didala-bisha-super","real S+I entry");
  const start=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.find(r=>r.tick>t&&r.p2.active==="didala-bisha-super"),pre.tick);
  await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
  assert.equal(start.p2.frame,709);assert.equal(start.p2.qi,0);assert.equal(start.didalaBishaSuperClock.from,remote?"guard":"idle");
  const end=await wait(r=>r.tick>start.tick&&idle(r),"complete actual super and fall",1600);
  const rows=await span(start.tick,end.tick);
  const contactRows=rows.filter(r=>r.contacts.some(h=>h.attacker==="p2")),hits=contactRows.flatMap(r=>r.contacts.filter(h=>h.attacker==="p2"));
  const now=await observed();
  const phases=[...new Set(rows.filter(r=>r.p2.active==="didala-bisha-super").map(r=>r.p2.frame))],cut=rows.filter(r=>r.didalaBishaSuperClock?.casterOnly),fall=rows.filter(r=>r.p2.frame>=830||r.p2.active==="move").map(r=>[r.tick,r.p2.frame,r.p2.y,r.p2.pose,r.p2.actionState,r.worldRan]);
  const pcm=now.pcm.slice(obs.pcm.length),proof={remote,pre:[pre.p1.x,pre.p1.y,pre.p2.x,pre.p2.y,pre.p2.facing],start:[start.p2.frame,start.p2.qi,start.didalaBishaSuperClock.from],end:[end.p1.hp,end.p1.qi,end.p2.qi,end.p2.frame],phases,cut:cut.map(r=>[r.p2.frame,r.world,r.worldRan,r.didalaBishaSuperZoom]),hits,fall,pcm,draw:Object.fromEntries(["superAtlas","superFlash","bishaFace","bishaBanner","fire825","fire73"].map(k=>[k,now[k]-obs[k]])),witness:end.didalaBishaSuper};
  console.log(JSON.stringify(proof));
  assert.deepEqual(phases,Array.from({length:127},(_,i)=>709+i));
  assert(cut.length>70&&cut.every(r=>r.world===cut[0].world&&r.didalaBishaSuperZoom===3.5&&!r.contacts.length));
  assert.deepEqual([...new Set(cut.map(r=>r.p2.frame))],Array.from({length:62},(_,i)=>711+i));
  if(remote){assert.equal(hits.length,0);assert.equal(end.p1.hp,1000);assert.equal(proof.draw.fire825+proof.draw.fire73,0);}
  else{
   assert.deepEqual(hits.map(h=>[h.sourceFrame,h.id,h.hitType,h.hpAfter]),[[778,"cbs1",7,880],[800,"cbs1",7,760],[804,"cbs1",7,640],[808,"cbs",7,500]]);
   assert(hits.slice(0,3).every(h=>h.hurtVelocity.x===0&&h.hurtVelocity.y===0));assert.deepEqual(hits.at(-1).hurtVelocity,{x:-20,y:-16});
   assert(contactRows.every(r=>r.p2.qi===0));assert(proof.draw.fire825>10&&proof.draw.fire73>10);
  }
  const lift=fall.find(x=>x[1]===830),leave=fall.find(x=>x[1]===60);assert(lift&&lift[2]===floor-250&&leave&&Math.abs(leave[2]-(floor-202.6))<1e-7&&leave[3]==="jump");
  // Original Xianshi right platform: floor container #26 + child #25 original twips/ratio.
  // The remote guard route begins BELOW it; F830 rises through and falls onto the real roof.
  const roofX=(5+14245)/20,roofWidth=16500/20*23608/65536,roofY=5747/20+(600-7903/20),landingY=remote?roofY:floor;
  if(remote)assert(pre.p2.y===floor&&pre.p2.x>roofX&&pre.p2.x<roofX+roofWidth&&Math.abs(roofY-492.2)<1e-8);
  assert(fall.some(x=>x[1]===65&&Math.abs(x[2]-landingY)<1e-8)&&fall.some(x=>x[1]===69&&Math.abs(x[2]-landingY)<1e-8)&&Math.abs(end.p2.y-landingY)<1e-8);
  assert(proof.draw.superAtlas>20&&proof.draw.superFlash>0&&proof.draw.bishaFace>10&&proof.draw.bishaBanner>20);
  const cues=[[22050,1,29952],[11025,1,12844],[11025,1,4496],[11025,1,8064],[11025,1,9523],...Array.from({length:4},()=>[11025,1,16288])];
  assert.deepEqual(pcm.filter(x=>cues.some(y=>y.every((v,i)=>v===x[i]))),cues,"every original super cue once per authored row");
  assert.equal(pcm.filter(x=>x[0]===22050&&x[1]===1&&x[2]===51350).length,remote?0:4);
  assert.equal(pcm.filter(x=>x[0]===22050&&x[1]===1&&x[2]===3990).length,1,"authentic physical landing sound");
 }
 if(!boundaries){await cast(false);return;}
 // Create the low-Qi gap via an authentic neutral cast interrupted by real P1 J.
 await wait(r=>idle(r)&&r.p2.qi===300&&r.p1.hp===1000,"restored practice before interruption");let beforeLow=await approach();
 const right=beforeLow.p2.x>beforeLow.p1.x;
 if(beforeLow.p1.facing!==(right?1:-1)){await p.keyboard.down(right?"KeyD":"KeyA");await wait(r=>r.p1.facing===(right?1:-1),"real P1 facing");await p.keyboard.up(right?"KeyD":"KeyA");beforeLow=await wait(idle,"P1 face and stand");}
 await p.keyboard.down("KeyJ");await wait(r=>r.p1.frame===129,"P1 real J pre-impact");await p.keyboard.up("KeyJ");await p.keyboard.down("Numpad5");await tick();await p.keyboard.up("Numpad5");
 const low=await wait(idle,"recover authentic interrupted neutral"),lowRows=await span(beforeLow.tick+1,low.tick);const lowTrace=lowRows.map(r=>[r.tick,r.p1.frame,r.p1.x,r.p1.facing,r.p2.frame,r.p2.x,r.p2.qi,r.p2.super,r.contacts]);console.log(JSON.stringify({lowSetup:{pre:[beforeLow.p1.x,beforeLow.p1.facing,beforeLow.p2.x,beforeLow.p2.qi],end:[low.p2.hp,low.p2.qi],trace:lowTrace}}));assert(Math.abs(low.p2.qi-203.2)<1e-8);
 const lowAudio=await observed();await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");for(let i=0;i<10;i++)await tick();await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
 const refused=await wait(idle,"low super refusal recovery"),no=await span(low.tick+1,refused.tick);
 assert(no.some(r=>r.p2.super&&r.p2.down));assert(no.every(r=>r.p2.frame!==709&&r.p2.active!=="didala-bisha-super"&&Math.abs(r.p2.qi-low.p2.qi)<1e-8));
 const d=(await observed()).pcm.slice(lowAudio.pcm.length);assert.equal(d.filter(x=>x[0]===22050&&x[2]===29952).length,0);console.log(JSON.stringify({lowQi:low.p2.qi,refusedQi:refused.p2.qi,rows:no.length,superPCM:0}));
 await cast(true);
}
