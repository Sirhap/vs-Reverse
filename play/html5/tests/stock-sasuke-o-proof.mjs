import assert from "node:assert/strict";
export async function proveSasukeAssist(p,c,read,wait){
 const cdp=await c.newCDPSession(p),button=p.locator('#local-duel-controls [data-key="Numpad6"]');
 assert(await button.isVisible());
 const ready=w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300&&w.f.p2.fzqi>=100;
 async function close(){
  await wait(ready,"full native training values");
  if((await read()).f.p1.y!==570){const k=(await read()).f.p1.x<500?"d":"a";await p.keyboard.down(k);await wait(w=>w.f.p1.y===570,"true roof descent");await p.keyboard.up(k);await wait(ready,"ground rest");}
  const f=(await read()).f,k=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";
  if(Math.abs(f.p2.x-f.p1.x)>34){await p.keyboard.down(k);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=30,"approach");await p.keyboard.up(k);await wait(ready,"close rest");}
 }
 for(const guard of [false,true]){
  await close();
  if(guard){await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard"&&w.f.p2.frame===783,"source warm guard");}
  const from=(await read()).f.tick;
  if(guard){const r=await button.boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]});}
  else await p.keyboard.down("Numpad6");
  const joined=await wait(w=>w.f.garra?.frame>=2&&w.f.garra.frame<84,"native assist O");
  if(guard){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.keyboard.up("ArrowDown");}
  else await p.keyboard.up("Numpad6");
  assert.equal(joined.f.p2.qi,300);
  await wait(w=>w.f.p1.hp===950,"true original detached assist contact");
  await wait(w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.fzqi>=100,"native assist exit");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from),events=rows.flatMap(r=>r.garra?.events??[]);
  const summon=events.find(e=>e.type==="garra-summon");assert(summon&&events.some(e=>e.type==="garra-detach"));assert.equal(summon.fzqiBefore,100);assert.equal(summon.fzqiAfter,0);assert(!rows.some(r=>r.p2.burst||r.p2.narutoReplacement));
  const hit=rows.flatMap(r=>r.contacts??[]).find(h=>h.attacker==="garra");assert(hit&&hit.hpAfter===950&&hit.sourceFrame===7);
  console.log(JSON.stringify({guard,qi:joined.f.p2.qi,fzqi:[summon.fzqiBefore,summon.fzqiAfter],hit:[hit.sourceFrame,hit.hpBefore,hit.hpAfter],events:[...new Set(events.map(e=>e.type))]}));
 }
 const proof=await p.evaluate(()=>sasukeObserved);
 assert(proof.garraActor>0&&proof.garraChild>0);for(const n of [11520,4130,8992,13248])assert(proof.sounds.includes(n));
 console.log(JSON.stringify({proof:{actor:proof.garraActor,child:proof.garraChild,pcm:proof.sounds}}));
}
