import assert from "node:assert/strict";
export async function verifyRenjiGarraInput({p,cdp,read,wait}){
 const summon=r=>r?.garra?.events?.find(e=>e.type==="garra-summon");
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p2.fzqi===100&&!w.f.garra?.visible&&!w.f.garra?.child?.visible;
 await wait(idle,"both default actors ready");
 await p.evaluate(()=>{window.renjiGarraDraw=[0,0];const orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){if(im.width===62&&im.height===1513)renjiGarraDraw[0]++;if(im.width===108&&im.height===802)renjiGarraDraw[1]++;}return orig.call(this,im,...args);};});
 const point=async(k,id)=>{const bb=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(bb);return {id,x:bb.x+bb.width/2,y:bb.y+bb.height/2};};
 for(const guarded of [false,true]){
  if(guarded){await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===1020&&w.f.p2.renjiGuard?.active,"retain actual sword guard");}
  const before=(await read()).f,start=before.tick;
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point("Numpad6",1)]});
  await wait(w=>w.f.p2.fzqi<100&&w.f.garra?.visible,"original shared O summon with real FZ");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const spent={f:await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.find(r=>r.tick>=t&&r.garra?.events?.some(e=>e.type==="garra-summon")),start)};assert(spent.f);
  assert([0,.2].includes(spent.f.p2.fzqi)&&spent.f.p2.qi===300&&!spent.f.p2.burst);
  assert.equal(spent.f.p2.actionState,guarded?20:0);assert.equal(spent.f.garra.x,before.p2.x-30*before.p2.facing);
  await wait(w=>w.f.garra?.frame===16&&w.f.garra.mapHidden,"native Gaara focus");
  await wait(w=>w.f.garra?.frame>=38&&!w.f.garra.mapHidden,"native Gaara map resume");
  const hit=await wait(w=>w.hitRows.some(r=>r.tick>=start&&r.contacts.some(h=>h.attacker==="garra"&&h.hpAfter===950)),"authentic detached sand hit");
  const h=hit.hitRows.filter(r=>r.tick>=start).flatMap(r=>r.contacts).find(h=>h.attacker==="garra");assert.deepEqual([h.sourceFrame,h.hitType,h.hpBefore,h.hpAfter],[7,5,1000,950]);
  await wait(w=>w.f.garra?.frame===84&&!w.f.garra.visible,"authentic assist exits");
  if(guarded)await p.keyboard.up("ArrowDown");await wait(idle,"both restored");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),start);
  assert(rows.some(r=>r.garra?.events?.some(e=>e.type==="garra-scene-restore"&&e.frame===38)));
  assert.equal(rows.filter(summon).length,1);assert(rows.some(r=>r.garra?.events?.some(e=>e.type==="garra-detach"&&e.frame===44&&e.symbolId===50)));
  assert(rows.some(r=>r.garra?.mapHidden&&!r.worldRan));assert(rows.every(r=>!r.p2.burst));console.log("Renji O assist",guarded,spent.f.garra.frame,h.sourceFrame,h.hpAfter);
 }
 const media=await p.evaluate(()=>({draw:renjiGarraDraw,audio:rooftopObserved.formats}));assert(media.draw[0]>10&&media.draw[1]>10);
 for(const pcm of [[22050,1,11520],[11025,1,4130],[22050,1,8992],[11025,1,13248]])assert(media.audio.some(v=>v.join()===pcm.join()),"wrong/missing original Gaara PCM "+pcm);
 console.log("Gaara original media",JSON.stringify({draw:media.draw,pcm:[11520,4130,8992,13248]}));
}
