import assert from "node:assert/strict";
export async function verifyIchigoZeroDirectionTraining({p,cdp,wait,read}){
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 const obs=()=>p.evaluate(()=>({formats:rooftopObserved.formats,ink:rooftopObserved.zeroDirectionInk??0,fx:rooftopObserved.j4Fx??0,shine:rooftopObserved.zeroBlueShine??0,dust:rooftopObserved.obitoDustCels?.length??0}));
 async function close(){await wait(w=>idle(w)&&w.f.p1.hp===1000&&w.f.p2.hp===1000,"both source actors recovered");const w=(await read()).f,dir=w.p2.x>w.p1.x?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<34,"real source approach");await p.keyboard.up(dir);await wait(idle,"near original stand");}
 async function cast(direction,entry,touch){
  const key=direction==="down"?"ArrowDown":"ArrowUp";
  if(touch){const d=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox(),j=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(d&&j);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:d.x+d.width/2,y:d.y+d.height/2},{id:8,x:j.x+j.width/2,y:j.y+j.height/2}]});
  }else{await p.keyboard.down(key);await p.keyboard.down("Numpad1");}
  await wait(w=>w.f.p2.active==="zero-direction-j"&&w.f.p2.frame>=entry&&w.f.p2.frame<entry+2,"actual zero direction slash");
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad1");await p.keyboard.up(key);}
 }
 await close();const before=await obs(),start=(await read()).f.tick;await cast("down",157,false);
 await wait(w=>w.hitRows.some(r=>r.contacts.some(h=>h.id==="kj1"&&h.hpAfter===920)),"actual lower hit");await wait(w=>idle(w)&&w.f.p1.hp===1000,"native down recovery");
 const low=(await trace()).filter(r=>r.tick>=start),h1=low.flatMap(r=>r.contacts).find(h=>h.id==="kj1");
 assert([163,164,165].includes(h1.sourceFrame)&&h1.hitVO.hurtType===0);assert(low.some(r=>r.p2.zeroDirectionJ?.triggered===true&&r.p2.frame>=163&&r.p2.frame<167));
 await close();const highTick=(await read()).f.tick;await cast("up",197,false);
 await wait(w=>w.hitRows.some(r=>r.tick>=highTick&&r.contacts.some(h=>h.id==="kj2"&&h.hpAfter===920)),"actual upper hit");await wait(w=>idle(w)&&w.f.p1.hp===1000,"native upper recovery");
 const high=(await trace()).filter(r=>r.tick>=highTick),h2=high.flatMap(r=>r.contacts).find(h=>h.id==="kj2");assert(h2.hitVO.isBreakDef&&h2.hitVO.hurtType===0&&h2.hurtVelocity.y===-13);assert(high.some(r=>r.p1.y<540)&&!high.some(r=>r.p1.actionState===22));
 const m=await obs(),heard=m.formats.slice(before.formats.length);console.log(JSON.stringify({directionJ:true,hit:[h1,h2].map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hurtVelocity]),draw:m.ink-before.ink,fx:m.fx-before.fx,shine:m.shine-before.shine,dust:m.dust-before.dust,heard}));
 assert(m.ink>before.ink&&m.fx>before.fx&&m.shine>before.shine&&m.dust>before.dust);
 for(const f of [[22050,1,11742],[22050,1,14390],[22050,2,8261],[22050,1,17952],[22050,1,9024]])assert(heard.some(x=>x.join()===f.join()),"missing "+f);
 await close();const cancelTick=(await read()).f.tick;
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===119||w.f.p2.frame===120,"actual J2 after J1");await p.keyboard.up("Numpad1");
 await wait(w=>w.f.p2.frame===123,"real original down slash grant");
 await cast("down",157,false);await wait(w=>idle(w)&&w.f.p1.hp===1000,"original cancelled down slash restores");
 const cancelled=(await trace()).filter(r=>r.tick>=cancelTick),chainHits=cancelled.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
 assert.deepEqual(chainHits.slice(0,2).map(h=>h.id),["k1","k2"]);assert(cancelled.some(r=>r.p2.frame===157&&r.p2.active==="zero-direction-j")&&!cancelled.some(r=>r.p2.frame===135));
 console.log(JSON.stringify({j2Down:true,frames:[123,157],hits:chainHits.map(h=>[h.id,h.sourceFrame,h.hpAfter])}));
 const far=(await read()).f,away=far.p2.x>far.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>145&&w.f.p2.facing===(away==="ArrowLeft"?-1:1),"true reverse");await p.keyboard.up(away);await wait(idle,"far stand");
 const reverse=(await read()).f.tick;await cast("down",157,true);await wait(idle,"empty lower restores");await cast("up",197,true);await wait(idle,"empty upper restores");
 const tail=(await trace()).filter(r=>r.tick>=reverse);assert(tail.some(r=>r.p2.frame===163)&&tail.some(r=>r.p2.frame===205)&&!tail.some(r=>r.p2.zeroDirectionJ?.triggered||r.contacts.length));console.log(JSON.stringify({directionJ:true,reverseTouch:true,empty:true}));
}
