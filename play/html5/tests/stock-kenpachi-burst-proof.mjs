import assert from "node:assert/strict";
export async function proveKenpachiBurst(p,c,read,wait){
 await p.evaluate(()=>{chadObserved.burstDraws=0;const orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"&&im.width===966&&im.height===2433)chadObserved.burstDraws++;return orig.call(this,im,...args);};});
 const ready=w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300;
 const cdp=await c.newCDPSession(p);
 async function close(){
  await wait(ready,"ready Qi");
  if((await read()).f.p1.y!==570){const key=(await read()).f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(key);await wait(w=>w.f.p1.y===570&&Math.abs(w.f.p1.x-500)<180,"original roof descent");await p.keyboard.up(key);await wait(ready,"ground rest");}
  const f=(await read()).f,k=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";
  if(Math.abs(f.p2.x-f.p1.x)>34){await p.keyboard.down(k);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=30,"approach 50");await p.keyboard.up(k);await wait(ready,"close rest");}
 }
 const point=async(k,id)=>{const z=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(z);return {id,x:z.x+z.width/2,y:z.y+z.height/2};};
 async function rowsAfter(t){return p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);}
 async function assist(guard){await close();if(guard){await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard"&&w.f.p2.frame===1039&&w.f.p2.kenpachiGuard.active,"authentic Kenpachi guard");}
  const from=(await read()).f.tick;
  await p.keyboard.down("Numpad6");await wait(w=>w.f.garra?.events?.some(x=>x.type==="garra-summon")||w.f.p2.fzqi===0,"ordinary Garra O");await p.keyboard.up("Numpad6");if(guard)await p.keyboard.up("ArrowDown");
  await wait(w=>w.f.garra?.hit?.kind==="hit"||w.f.p1.hp===950,"native detached Garra hit");await wait(w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.fzqi===100,"Garra exit and restore");
  const rows=await rowsAfter(from);assert(rows.some(r=>r.garra?.events?.some(x=>x.type==="garra-summon")));assert(!rows.some(r=>r.p2.burst));console.log(JSON.stringify({assist:guard?"guard":"stand",frames:[...new Set(rows.flatMap(r=>r.garra?.events?.map(e=>e.type)??[]))]}));
 }
 // Hold O during a remote J. It is forbidden throughout the attack and
 // summons on recovery without an invented second button press.
 const away=(await read()).f.p2.x>(await read()).f.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>240,"remote empty swing");await p.keyboard.up(away);await wait(ready,"remote rest");
 const initial=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","remote J");await p.keyboard.up("Numpad1");await p.keyboard.down("Numpad6");await wait(w=>w.f.p2.fzqi<1,"held O waits for recovery");await p.keyboard.up("Numpad6");const heldRows=await rowsAfter(initial),spawn=heldRows.findIndex(r=>r.garra?.events?.some(x=>x.type==="garra-summon"));assert(spawn>0&&heldRows[spawn-1].p2.actionState===0&&!heldRows.slice(0,spawn).some(r=>r.contacts.some(h=>h.attacker==="p2")));assert(heldRows.some(r=>r.p2.active==="candidate-j"));console.log(JSON.stringify({heldRemote:heldRows[spawn].p2.frame}));
 await wait(w=>ready(w)&&w.f.p2.fzqi===100,"assist full recovery");await assist(false);await assist(true);
 await close();const from=(await read()).f.tick;
 await p.keyboard.down("KeyJ");await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"authentic original hurt");await p.keyboard.up("KeyJ");
 const box=await point("Numpad6",7);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[box]});
 await wait(w=>w.f.p2.burst?.hold>30,"trusted O true hurt break");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(w=>w.f.p1.hp===950,"native burst hit");await wait(w=>!w.f.p2.burst&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","burst restore");
 const rows=await rowsAfter(from),holds=rows.filter(r=>r.p2.burst?.hold>0),hit=rows.flatMap(r=>r.contacts).find(h=>h.attacker==="p2"&&h.hitVO.power===50),formats=await p.evaluate(()=>chadObserved.formats);
 assert.equal(holds.length,42);assert.equal(holds[0].p2.qi,200);assert.equal(holds[0].p2.fzqi,100);assert.equal(holds[0].p2.energy,0);assert.equal(hit.hpAfter,950);assert(hit.energyBurst);assert(rows.some(r=>r.kenpachiHeavy?.effects?.some(e=>e.source===679)));assert(rows.some(r=>r.p2.burst?.steel===1));assert(!rows.some(r=>r.garra?.events?.some(x=>x.type==="garra-summon")));for(const n of [21572,31505])assert(formats.some(x=>x[0]===n));console.log(JSON.stringify({burst:holds.length,hit,formats:formats.filter(x=>[21572,31505].includes(x[0])),paints:await p.evaluate(()=>chadObserved.burstDraws)}));
 assert(await p.evaluate(()=>chadObserved.burstDraws)>0,"original 875/911 drawings");
}
