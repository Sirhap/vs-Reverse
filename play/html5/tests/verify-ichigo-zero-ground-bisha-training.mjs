import assert from "node:assert/strict";
export async function verifyIchigoZeroGroundBishaTraining({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000,trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const ix=await p.evaluate(()=>{const m=rooftopObserved;m.zeroGroundInk=0;m.zeroGroundFace=0;m.zeroGroundStrip=0;m.zeroGroundAudio=[];const old=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===322&&i.height===5085)m.zeroGroundInk++;if(i.width===170&&i.height===120)m.zeroGroundFace++;if(i.width===800&&i.height===669)m.zeroGroundStrip++;}return old.call(this,i,...a);};AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&[17518,31505].includes(this.buffer.length))m.zeroGroundAudio.push([this.buffer.length,this.context.currentTime]);return start.apply(this,a);};return m.formats.length;});
 await wait(idle,"both recover");let a=(await read()).f,dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<80,"actual ground super range");await p.keyboard.up(dir);await wait(idle,"near stand");
 async function cast(touch=false){
  if(touch){const i=await p.locator('#local-duel-controls [data-key="Numpad5"]').boundingBox();assert(i);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:i.x+i.width/2,y:i.y+i.height/2}]});}else await p.keyboard.down("Numpad5");
  await wait(w=>w.f.p2.active==="zero-ground-bisha"&&w.f.p2.frame>=411&&w.f.p2.frame<414,"actual original ground Bisha");if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad5");
 }
 const start=(await read()).f.tick;await cast();await wait(idle,"native branch and recovery");
 const rows=await trace(start),hits=rows.flatMap(r=>r.contacts),held=rows.filter(r=>r.p2.zeroGroundBisha?.only);
 const obs=await p.evaluate(n=>({heard:rooftopObserved.formats.slice(n),ink:rooftopObserved.zeroGroundInk,face:rooftopObserved.zeroGroundFace,strip:rooftopObserved.zeroGroundStrip,dual:rooftopObserved.zeroGroundAudio.slice()}),ix);
 assert.deepEqual(hits.map(h=>[h.id,h.hpAfter,h.sourceFrame,h.hitVO.hurtType]),[["bs1",920,437,0],["bs2",840,447,0],["bs",740,473,1]]);
 assert.deepEqual(hits.map(h=>h.hurtVelocity.y),[0,-11,-11]);assert(rows.some(r=>r.p2.qi===200&&r.p2.active==="zero-ground-bisha"));assert(rows.some(r=>r.p2.zeroGroundBisha?.event==="floor-impact"&&r.p2.frame===468&&r.p2.y===570));assert(rows.some(r=>r.p1.actionState===22));
 assert(held.length>=30&&held.every(r=>!r.p2.zeroGroundBisha.body&&r.p1.x===held[0].p1.x&&r.p1.y===held[0].p1.y&&r.p1.hp===1000)&&held.filter(r=>!r.worldRan).length>=29);
 assert(obs.ink>0&&obs.face>0&&obs.strip>0);for(const n of [13248,17952,17518,31505,17268,27703,9216,9024,11635])assert(obs.heard.some(f=>f[2]===n),"missing "+n+JSON.stringify(obs));assert(obs.dual.length===2&&Math.abs(obs.dual[0][1]-obs.dual[1][1])<.01);
 console.log(JSON.stringify({zeroGround:true,hits,held:held.length,obs}));
 a=(await read()).f;const away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>175&&w.f.p2.facing===(away==="ArrowRight"?1:-1),"actual reverse stance");await p.keyboard.up(away);await wait(idle,"remote stand");
 const reverse=(await read()).f.tick;await cast(true);await wait(idle,"reverse ground returns at first gate");const r=await trace(reverse);assert(!r.some(x=>x.contacts.length)&&r.some(x=>x.p2.frame===445)&&!r.some(x=>x.p2.frame>=447&&x.p2.frame<=485));console.log(JSON.stringify({zeroGround:true,reverseTouch:true,firstGateRejected:true}));
}
