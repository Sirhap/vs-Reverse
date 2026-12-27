import assert from "node:assert/strict";
export async function trialNarutoDownBisha(p){
 const read=()=>p.evaluate(()=>{const g=window.bvnStockBleachFirstIntro.ground,a=g.p1,v=g.p2;return {reason:g.reason,frame:a.frame,phase:a.active,pose:a.pose,qi:a.qi,hp:a.hp,x:a.x,y:a.y,facing:a.facing,vx:v.x,vy:v.y,vhp:v.hp,vqi:v.qi,vpose:v.pose,shots:g.shots.length,cut:a.bishaState?.casterOnly,cue:a.bishaState?.cue,tick:g.tick,face:g.bisha.face,clone:g.clones.find(c=>c.symbol===581),events:g.cloneEvents,contacts:g.contacts,fx:g.downImpact.cues};});
 const run=async ms=>{await p.clock.runFor(ms);const r=await read();if(r.reason)throw Error(JSON.stringify(r));return r;};
 await p.keyboard.down("s");await p.keyboard.down("u");let r=await read();
 for(let i=0;i<450&&r.qi<300;i++)r=await run(180);
 assert.equal(r.qi,300);await p.keyboard.up("s");await p.keyboard.up("u");for(let i=0;i<400&&(r.pose!=="idle"||r.vpose!=="idle"||r.shots);i++)r=await run(24);
 const initial=r;assert.equal(initial.pose,"idle");const n=await p.evaluate(()=>window.bleachSound.length);
 await p.keyboard.down("s");await p.keyboard.down("i");let started=false,held=true;const cues=new Set(),freezes=new Set(),ownPhases=new Set(),hits=new Map(),floor=new Set(),anchors=new Set();let low=initial.y;
 for(let i=0;i<1200;i++){
  r=await run(17);if(r.phase==="naruto-down-bisha"){started=true;if(held){held=false;await p.keyboard.up("s");await p.keyboard.up("i");}if(r.cut)freezes.add(r.tick+":"+r.vx);if(r.cue)cues.add(r.cue);low=Math.min(low,r.y);}
  if(r.phase==="naruto-down-bisha-self")ownPhases.add(r.frame);
  if(r.clone)anchors.add(r.clone.x+":"+r.clone.y);
  for(const k of r.contacts)if(k.tick>initial.tick&&k.attacker==="p1")hits.set(k.tick,k);
  for(const c of r.fx)floor.add(c);
  if(started&&r.pose==="idle"&&r.vpose==="idle"&&r.events.some(c=>c.symbol===581&&c.kind==="remove"))break;
  if(i%120===0)console.log("S+I",i,JSON.stringify([r.frame,r.phase,r.qi,r.vhp,r.vpose,r.x,r.vx,r.y,r.vy,r.clone?.frame]));
 }
 const pcm=await p.evaluate(i=>window.bleachSound.slice(i).filter(v=>!v[1]).map(v=>v[0]),n);
 const proof={initial,r,cues:[...cues],freezes:[...freezes],ownPhases:[...ownPhases],hits:[...hits.values()],floor:[...floor],anchors:[...anchors],low,pcm};console.log(JSON.stringify(proof));
 assert(started&&r.pose==="idle"&&r.vpose==="idle"&&r.hp===initial.hp&&r.vhp<initial.vhp&&anchors.size===1&&freezes.size===1&&low<=initial.y-140&&ownPhases.has(1046)&&ownPhases.has(1070)&&floor.has(16)&&floor.has(22));
 assert.deepEqual(r.events.filter(c=>c.symbol===581).map(c=>[c.kind,c.frame]),[["spawn",1],["remove",39]]);
 assert([29952,18432,9792,24192,10445].every(n=>pcm.includes(n)));assert([...hits.values()].some(h=>h.cloneSymbol===581));
}
