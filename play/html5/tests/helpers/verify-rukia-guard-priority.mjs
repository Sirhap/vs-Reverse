import assert from "node:assert/strict";
export async function verifyRukiaGuardPriority({p,c,until,actorSymbol}){
 const shikai=actorSymbol===952,guardMode=shikai?"shikai-guard":"guard",guardFrame=shikai?929:833;
 const cdp=await c.newCDPSession(p),point=async(key,id)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);return {id,x:r.x+r.width/2,y:r.y+r.height/2};};
 const ready=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&w.g.r.p1.hp===1000&&w.g.r.p2.hp===1000&&w.g.r.p1Qi===300&&!w.g.r.freeze;
 for(const [keys,mode,frame] of [
  [["KeyJ","KeyK"],shikai?"shikai-down-j":"down-j",shikai?292:251],
  [["KeyW","KeyU"],shikai?"shikai-down-u":"down-u",shikai?442:385],
  [["KeyJ","KeyU","KeyI"],shikai?"shikai-super-bisha":"super-bisha",shikai?798:726],
 ]){
  await until(ready,"full original training before guard combination");
  const down=await point("KeyS",1);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[down]});
  const held=await until(w=>w.g.r.p1Mode===guardMode&&w.g.r.p1.frame===guardFrame&&w.g.r.p1.defenseActive,"true original guard");
  const from=held.g.r.world,more=await Promise.all(keys.map((k,i)=>point(k,i+2)));
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[down,...more]});await p.clock.runFor(45);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>=t),from),entry=rows.find(r=>r.p1Mode!==guardMode);
  assert(entry&&entry.p1Mode===mode&&[frame,frame+1].includes(entry.p1.frame),JSON.stringify({actorSymbol,keys,actual:entry?.p1,mode:entry?.p1Mode,tail:rows.at(-1)?.p1}));
  assert(rows.every(r=>r.p1.actorSymbol===actorSymbol&&r.p1.actionState!==50&&!r.burst));
  if(keys.includes("KeyI"))assert.equal(entry.p1Qi,0);
  console.log("original Rukia guard multi-input",actorSymbol,keys.join("+"),entry.p1.frame,entry.p1Qi);
  await until(ready,"genuine original priority action returns");
 }
 await cdp.detach();
}
