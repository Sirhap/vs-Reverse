import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";
export async function exerciseDidalaUpper({p}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const tick=async(ms=22)=>{await p.clock.runFor(ms);await sleep(2);};
 const wait=async(pred,label,max=600)=>{for(let i=0;i<max;i++){const r=await read();if(pred(r))return r;await tick();}throw Error(label+" "+JSON.stringify(await read()));};
 const idle=r=>r.p2.active==="move"&&r.p2.frame===1&&r.p1.pose==="idle";
 const initial=await wait(r=>idle(r)&&r.p2.qi===300,"initial idle");
 assert(initial.didalaBishaUp.stripReady&&initial.didalaBishaUp.fireReady&&initial.didalaBishaUp.qdjReady);
 const toward=initial.p2.x>initial.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(toward);await wait(r=>Math.abs(r.p1.x-r.p2.x)<=31,"approach");await p.keyboard.up(toward);
 for(const airborne of [false,true]){
 const full=await wait(r=>idle(r)&&r.p2.qi===300,"full idle"),floor=full.p1.y;
 if(airborne){await p.keyboard.down("KeyK");await wait(r=>r.p1.pose==="jump"&&r.p1.y<floor-20,"real airborne target");await p.keyboard.up("KeyK");}
 const pre=await read(), obs=await p.evaluate(()=>({...didalaObserved,pcm:[...didalaObserved.pcm]}));
 await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");
 await wait(r=>r.p2.active==="didala-bisha-up","real W+I entry");
 const start=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.find(r=>r.tick>t&&r.p2.active==="didala-bisha-up"),pre.tick);
 await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");
 assert.equal(start.p2.frame,583);assert.equal(start.p2.qi,pre.p2.qi-100);
 const end=await wait(r=>r.tick>start.tick&&idle(r),"complete upper bisha",1100);
 const rows=await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[start.tick,end.tick]);
 const contactRows=rows.filter(r=>r.contacts.some(h=>h.attacker==="p2"));
 const hits=contactRows.flatMap(r=>r.contacts.filter(h=>h.attacker==="p2"));
 const observed=await p.evaluate(()=>({...didalaObserved,pcm:[...didalaObserved.pcm]}));
 const phases=[...new Set(rows.filter(r=>r.p2.active==="didala-bisha-up").map(r=>r.p2.frame))],cut=rows.filter(r=>r.didalaBishaUpClock?.casterOnly);
 const pcm=observed.pcm.slice(obs.pcm.length),proof={airborne,pre:[pre.p1.x,pre.p1.y,pre.p2.x,pre.p2.y,pre.p2.facing],positions:rows.filter(r=>r.worldRan&&r.p2.frame>=622&&r.p2.frame<=662).map(r=>[r.p2.frame,r.p1.x,r.p1.y,r.p1.frame,r.p1.hp,r.p2.x,r.p2.y]),start:[start.p2.frame,start.p2.qi],end:[end.p1.hp,end.p1.qi,end.p2.qi,end.p2.frame],phases,cut:cut.map(r=>[r.p2.frame,r.world,r.worldRan]),hits,pcm,draw:Object.fromEntries(["upperAtlas","bishaFace","bishaBanner","bishaFlash","hit662","fire825","fire73","shadow"].map(k=>[k,observed[k]-obs[k]])),witness:end.didalaBishaUp};
 console.log(JSON.stringify(proof));
 assert.deepEqual(phases,Array.from({length:97},(_,i)=>583+i));
 assert(cut.length>40&&cut.every(r=>r.world===cut[0].world&&!r.contacts.length));
 assert.deepEqual([...new Set(cut.map(r=>r.p2.frame))],Array.from({length:36},(_,i)=>585+i));
 assert(!rows.some(r=>r.p2.active==="didala-bisha"));
 const starts=pcm.filter(x=>[[11025,1,13248],[11025,1,4496],[11025,1,6557],[22050,1,27264],[11025,1,9523],[11025,1,16288]].some(y=>y.every((v,i)=>v===x[i])));
 assert.deepEqual(starts,[[11025,1,13248],[11025,1,4496],[11025,1,6557],[22050,1,27264],[11025,1,9523],[11025,1,16288]],"all six original PCM cues exactly once, including F656 after contact");
 if(airborne){
  assert.deepEqual(hits.map(h=>[h.sourceFrame,h.id,h.hitType,h.hpAfter]),[...Array.from({length:7},(_,i)=>[622+i*4,"sbs1",2,990-i*10]),[655,"sbs",7,730]]);
  assert(hits.slice(0,7).every(h=>h.hurtVelocity.x===-8&&h.hurtVelocity.y===-6));assert.deepEqual(hits.at(-1).hurtVelocity,{x:-15,y:-18});
  assert(contactRows.every(r=>r.p2.qi===200),"original bisha gains no attacker qi");
  assert.equal(pcm.filter(x=>x[0]===22050&&x[1]===1&&x[2]===16128).length,7);
  assert.equal(pcm.filter(x=>x[0]===22050&&x[1]===1&&x[2]===51350).length,1);
  assert(proof.draw.hit662>10&&proof.draw.fire825>10&&proof.draw.fire73>10);
 }else {assert.equal(hits.length,0,"signed overhead attack whiffs a grounded target");assert.equal(end.p1.hp,1000);assert.equal(proof.draw.hit662+proof.draw.fire825+proof.draw.fire73,0);}
 assert(proof.draw.upperAtlas>20&&proof.draw.bishaFace>10&&proof.draw.bishaBanner>20&&proof.draw.bishaFlash>0);
 }
}
