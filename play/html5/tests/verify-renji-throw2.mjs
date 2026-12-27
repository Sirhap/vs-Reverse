import assert from "node:assert/strict";
export async function verifyRenjiThrow2({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000;
 await wait(idle,"recover");const f=(await read()).f,toward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",away=toward==="ArrowLeft"?"ArrowRight":"ArrowLeft",face=toward==="ArrowLeft"?-1:1;
 const rowsSince=start=>p.evaluate(start=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=start),start),from=async()=>(await read()).f.tick;
 await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>165,"away");await p.keyboard.up(away);await wait(idle,"remote");
 const miss=await from();await p.keyboard.down(toward);await p.keyboard.down("Numpad4");await p.clock.runFor(88);await p.keyboard.up("Numpad4");await p.keyboard.up(toward);await wait(idle,"remote U");assert(!(await rowsSince(miss)).some(r=>r.p2.active==="renji-throw"));
 await p.keyboard.down(toward);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<26,"body contact");
 const start=await from(),ix=await p.evaluate(()=>{const m=rooftopObserved,draw=CanvasRenderingContext2D.prototype.drawImage;m.catchInk=m.t6Ink=0;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"&&i.width===134&&i.height===630)m.catchInk++;if(this.canvas.id==="duel"&&i.width===283&&i.height===2547&&this.globalCompositeOperation==="lighter")m.t6Ink++;return draw.call(this,i,...a);};return m.formats.length;});
 const b=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(b);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:4,x:b.x+b.width/2,y:b.y+b.height/2}]});await wait(w=>w.f.p2.active==="renji-throw","trusted U throw");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.keyboard.up(toward);await wait(idle,"fly, land, bounce, recover");
 const rows=await rowsSince(start),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),summary=hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]);console.log(JSON.stringify({summary,v:hits[1]?.hurtVelocity,flight:[...new Set(rows.filter(r=>r.p1.active==="zhao3-fly").map(r=>r.p1.frame))]}));
 assert.deepEqual(summary,[["sh2",451,1000,1000],["sh22",457,1000,850]]);assert.deepEqual(hits[1].hurtVelocity,{x:5*face,y:-14});
 const i=rows.findIndex(r=>r.contacts.some(h=>h.id==="sh2")),j=rows.findIndex(r=>r.contacts.some(h=>h.id==="sh22"));assert(rows.slice(i,j).every(r=>r.p1.frame===777));for(const k of [i,j])assert.equal(rows.slice(k+1).findIndex(r=>r.worldRan),23);
 assert(rows.filter(r=>r.p2.active==="renji-throw").every(r=>r.p2.vecX===0));for(const f of [790,795,805,814,823])assert(rows.some(r=>r.p1.frame===f));
 const a=await p.evaluate(ix=>({sounds:rooftopObserved.formats.slice(ix),capture:rooftopObserved.catchInk,hit:rooftopObserved.t6Ink}),ix);console.log(JSON.stringify(a));assert(a.capture>0&&a.hit>0);for(const n of [5344,36864,8261,9024])assert(a.sounds.some(r=>r[2]===n));for(const n of [25,456,457,29,16,22])assert(rows.some(r=>r.renjiDirection.cues.includes(n)));
}
