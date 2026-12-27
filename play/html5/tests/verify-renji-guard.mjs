import assert from "node:assert/strict";
export async function verifyRenjiGuard({p,cdp,wait,read}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.hp===1000&&w.f.p1.hp===1000&&w.f.p2.qi===300;
 await wait(idle,"guard baseline");const f=(await read()).f,toward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",away=toward==="ArrowLeft"?"ArrowRight":"ArrowLeft";
 const counter=await p.evaluate(()=>{const m=rooftopObserved;m.renjiBlock=m.renjiGuardCells=0;const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===162&&i.height===1135&&this.globalCompositeOperation==="lighter")m.renjiBlock++;if(i.width===137&&i.height===3034)m.renjiGuardCells++;}return draw.call(this,i,...a);};return m.formats.length;});
 async function approach(){await p.keyboard.down(toward);await wait(w=>Math.abs(w.f.p1.x-w.f.p2.x)<35,"stand against genuine body");await p.keyboard.up(toward);await wait(idle,"near and ready");}
 await approach();await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.renjiGuard?.active&&w.f.p2.frame===1020,"original guard held");const from=(await read()).f.tick;
 await p.keyboard.down("KeyJ");const block=await wait(w=>w.hitRows.some(r=>r.tick>=from&&r.contacts.some(h=>h.kind==="block"&&h.target==="p2")),"genuine front guard");await p.keyboard.up("KeyJ");
 const r=block.hitRows.find(r=>r.tick>=from&&r.contacts.some(h=>h.kind==="block")),h=r.contacts.find(h=>h.kind==="block");assert.equal(h.sourceFrame,131);assert.deepEqual([h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter,h.hitGap,h.holdAnimation,h.vectorX],[1000,998,100,92,4,5,3]);assert.equal(r.p2.actionState,20);
 await wait(w=>w.f.p2.renjiGuard?.active&&!w.f.p2.renjiGuard.hiting&&w.f.p1.pose==="idle","original guard hit recovers");
 await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.pose==="idle","guard recovery");
 const sequence=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t).map(r=>r.p2.frame),from);assert(sequence.includes(1023));
 const m=await p.evaluate(t=>({ink:rooftopObserved.renjiBlock,guard:rooftopObserved.renjiGuardCells,pcm:rooftopObserved.formats.slice(t).map(f=>f[2])}),counter);assert(m.ink>0&&m.guard>4&&m.pcm.includes(13750));assert(!m.pcm.includes(7423));console.log("front",JSON.stringify({h,media:m}));
 await wait(idle,"recovery to full health");await approach();await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.renjiGuard?.active,"guard before true turn");await p.keyboard.down(away);await wait(w=>w.f.p2.facing===(away==="ArrowRight"?1:-1)&&w.f.p2.frame===1020&&w.f.p2.renjiGuard?.active,"opposite-facing native guard");await p.keyboard.up(away);const start=(await read()).f.tick;
 await p.keyboard.down("KeyJ");const rear=await wait(w=>w.hitRows.some(r=>r.tick>=start&&r.contacts.some(h=>h.kind==="hit"&&h.target==="p2")),"actual rear unblocked");await p.keyboard.up("KeyJ");await p.keyboard.up("ArrowDown");const rr=rear.hitRows.find(r=>r.tick>=start&&r.contacts.some(h=>h.target==="p2"));assert.equal(rr.p2.hp,960);assert.equal(rr.contacts[0].hitType,1);await wait(idle,"rear recovery");
 // Use two trusted touch contacts: hold Down until the authored three-frame stop,
 // then add I, so an entry from stand cannot accidentally satisfy this check.
 const point=async(k,id)=>{const r=await p.locator('[data-key="'+k+'"]').boundingBox();assert(r);return {x:r.x+r.width/2,y:r.y+r.height/2,id};},down=await point("ArrowDown",1),superKey=await point("Numpad5",2);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[down]});await wait(w=>w.f.p2.renjiGuard?.active&&w.f.p2.frame===1020,"held touch guard");
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[down,superKey]});await wait(w=>w.f.p2.renjiBisha?.casterOnly&&w.f.p2.renjiBisha.from==="guard"&&w.f.p2.qi===0,"authenticated guard S+I cancel");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(idle,"returned from real guarded super");console.log("rear-and-guard-super",rr.p2.hp);
}
