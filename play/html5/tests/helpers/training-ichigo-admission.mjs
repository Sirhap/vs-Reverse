// Read only what the live canvas paints; no game state or input grants are injected.
import assert from "node:assert/strict";
export function observeIchigoSheets(){
 const sheets=new Map([["97/585","walk"],["72/881","jump"],["102/291","attack"]]);
 const drawn=new Set(),proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
 proto.drawImage=function(image,...args){
  const result=Reflect.apply(draw,this,[image,...args]);
  const name=sheets.get(image.width+"/"+image.height);
  if(name&&this.canvas.id==="duel"&&args.length===8)drawn.add(name+"/"+args[1]);
  return result;
 };
 Object.defineProperty(window,"__ichigoCells",{get:()=>[...drawn]});
}
export async function verifyIchigoAdmission({p,cdp,waitFight,init}){
 assert.equal(init.last.p1.id,"ichigo");assert.equal(init.last.p2.id,"naruto");
 const faces=init.hud.draws.filter(d=>d.maskSymbol===113);
 assert.deepEqual(faces.map(d=>[d.seat,d.id]),[["p1","portrait-ichigo"],["p2","portrait-naruto"]]);
 const down=async code=>{
  const b=p.locator('#local-duel-controls [data-key="'+code+'"]');assert(await b.isVisible());
  const r=await b.boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:8,x:r.x+r.width/2,y:r.y+r.height/2}]});
 };
 const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await down("KeyD");const onFoot=await waitFight(r=>r.p1.right&&r.p1.x>init.last.p1.x+12,"Ichigo touch walk");
 await up();await waitFight(r=>!r.p1.right&&r.p1.frame===1,"Stop walking");
 await down("KeyK");const air=await waitFight(r=>r.p1.k&&r.p1.y<550,"Ichigo touch jump");await up();
 await waitFight(r=>!r.p1.k&&r.p1.y===570&&r.p1.frame===1,"Original landing and release");
 await down("KeyJ");await waitFight(r=>r.p1.j&&r.p1.admitted===127,"Real touch slash on neutral poll");await up();
 await waitFight(r=>!r.p1.j&&r.p1.frame===1,"Slash ends");assert.equal((await p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1))).p2.hp,1000);
 const cells=await p.evaluate(()=>window.__ichigoCells);
 assert(cells.includes("walk/1")&&cells.includes("walk/201")&&cells.includes("jump/111")&&cells.includes("attack/97"),JSON.stringify(cells));
 console.log(JSON.stringify({ichigoAdmission:true,walk:onFoot.last.p1.x,jump:air.last.p1.y,faces:faces.map(d=>d.id),cells}));
}
