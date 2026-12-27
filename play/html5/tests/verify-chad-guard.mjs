import assert from "node:assert/strict";
// Called from the ordinary no-query training scene after the initial S+U/miss.
export async function verifyChadGuard({p,read,wait,trace}){
 const stamp=async()=>(await read()).f.tick;
 const data=async()=>p.evaluate(()=>({...window.chadObserved,sounds:[...window.chadObserved.sounds]}));
 await p.keyboard.down("KeyS");await wait(w=>w.f.p1.frame===756,"P1 original guard");
 const hits=[];
 for(let i=0;i<2;i++){
  let side=(await read()).f.p2.x>(await read()).f.p1.x?1:-1,toward=side>0?"ArrowLeft":"ArrowRight",away=side>0?"ArrowRight":"ArrowLeft";
  const dist=w=>(w.f.p2.x-w.f.p1.x)*side;
  if(dist(await read())<160){await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&dist(w)>=165,"step back to make another frontal leap");await p.keyboard.up(away);await wait(w=>w.f.p2.frame===1,"stop walking out");}
  await p.keyboard.down(toward);await wait(w=>w.f.p2.pose==="walk"&&dist(w)<=130,"guard: front gap");await p.keyboard.up(toward);await wait(w=>w.f.p2.frame===1,"guard: P2 settled");
  const t=await stamp(),before=await data();await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad4");
  await wait(w=>w.f.p2.frame>=374&&w.f.p2.frame<388,"Chad strikes guard");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");
  const rows=(await trace()).filter(r=>r.tick>t),h=rows.flatMap(r=>r.contacts??[]).find(h=>h.id==="zh2"),after=await data();
  assert(h,JSON.stringify(rows.slice(-1)));console.log("guard receipt",JSON.stringify({h,fx:rows.flatMap(r=>r.chadType5?.effects??[]).map(e=>e.source).slice(-15),sounds:after.sounds.slice(before.sounds.length),draw:[before.guardDraws,after.guardDraws,before.guard554,after.guard554]}));
  assert.equal(h.kind,i?"break":"block");assert([372,373].includes(h.sourceFrame));assert.equal(h.hpBefore-h.hpAfter,i?12:4);assert.equal(h.holdAnimation,i?42:7);assert.equal(h.energyCost,90);assert.equal(h.energyAfter,i?0:10);
  assert(rows.some(r=>r.chadType5?.effects.some(e=>e.source===554)));assert(!rows.some(r=>r.chadJ4?.effects.some(e=>e.source===651)));assert(after.guardDraws>before.guardDraws&&after.guard554>(before.guard554??0));const pcm=after.sounds.slice(before.sounds.length);assert(pcm.includes(14842)&&!pcm.includes(8064));if(i){assert.equal(h.holdAnimation,42);assert(rows.some(r=>r.chadType5?.effects.some(e=>e.source===679)));assert(pcm.includes(9216));}
  hits.push(h);await wait(w=>w.f.p2.frame===1,"Chad source returns idle");
 }
 await p.keyboard.up("KeyS");console.log("Confirmed full real guard and break",JSON.stringify(hits.map(h=>[h.kind,h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter])));
}
