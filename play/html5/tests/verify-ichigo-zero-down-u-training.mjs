import assert from "node:assert/strict";
export async function verifyIchigoZeroDownUTraining({p,cdp,wait,read}){
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,
 obs=()=>p.evaluate(()=>({formats:rooftopObserved.formats,ink:rooftopObserved.zeroDownUInk??0}));
 async function place(gap){
  await wait(w=>idle(w)&&w.f.p1.hp===1000&&w.f.p2.hp===1000,"both restore");let a=(await read()).f;
  if(Math.abs(a.p2.x-a.p1.x)<gap+28){const away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>gap+25,"real spacing");await p.keyboard.up(away);await wait(idle,"remote stand");a=(await read()).f;}
  const dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<gap,"real approach");await p.keyboard.up(dir);await wait(idle,"real stand");
 }
 async function cast(touch=false){if(touch){const d=await p.locator('#local-duel-controls [data-key="ArrowDown"]').boundingBox(),u=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(d&&u);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:d.x+d.width/2,y:d.y+d.height/2},{id:8,x:u.x+u.width/2,y:u.y+u.height/2}]});}
  else{await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad4");}
  await wait(w=>w.f.p2.active==="zero-down-u","native S+U");if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");}}
 await place(150);const before=await obs(),tick=(await read()).f.tick;await cast();
 await wait(w=>w.hitRows.some(r=>r.tick>=tick&&r.contacts.some(h=>h.id==="zh2"&&h.hpAfter===920)),"actual floor slash hit");
 await wait(w=>idle(w)&&w.f.p1.hp===1000,"native lift and recovery");
 const rows=(await trace()).filter(r=>r.tick>=tick),h=rows.flatMap(r=>r.contacts).find(h=>h.id==="zh2"),floor=rows.find(r=>r.p2.zeroDownU?.floor==="floor-impact");
 assert(floor&&floor.p2.frame===270&&floor.p2.y===570&&rows.some(r=>r.p2.y<560)&&!rows.some(r=>r.p1.actionState===22));assert.equal(h.hitVO.hurtType,0);assert.equal(h.hurtVelocity.y,-12);assert([274,275,276].includes(h.sourceFrame));
 const after=await obs(),heard=after.formats.slice(before.formats.length);assert(after.ink>before.ink);assert(heard.some(f=>f.join()==="22050,1,11742")&&heard.filter(f=>f.join()==="11025,1,9216").length>=2,JSON.stringify({heard}));
 console.log(JSON.stringify({zeroDownU:true,hit:h,floor:floor.p2,peak:Math.min(...rows.map(r=>r.p2.y)),ink:after.ink-before.ink,heard}));
 const far=(await read()).f,away=far.p2.x>far.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>140&&w.f.p2.facing===(away==="ArrowLeft"?-1:1),"actual reverse");await p.keyboard.up(away);await wait(idle,"reverse stand");
 const reverseTick=(await read()).f.tick;await cast(true);await wait(idle,"reverse original restores");const tail=(await trace()).filter(r=>r.tick>=reverseTick);assert(!tail.some(r=>r.contacts.length)&&tail.some(r=>r.p2.frame===270)&&tail.some(r=>r.p2.frame===274));console.log(JSON.stringify({zeroDownU:true,reverse:true,empty:true}));
 const comboTick=(await read()).f.tick;await cast(true);await wait(w=>w.f.p2.frame===279&&w.f.p2.zeroDownU?.follow===true,"real F279 source grant");
 await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="zero-ground-projectile"&&w.f.p2.frame===308,"actual lower-to-upper skill cancel");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");await wait(w=>idle(w)&&!w.f.p2.zeroShots?.length,"cancel projectile retired");
 assert((await trace()).some(r=>r.tick>=comboTick&&r.p2.zeroShots?.some(s=>s.symbol===129)));console.log(JSON.stringify({zeroDownU:true,follow:[279,308,315]}));
 const beforeSteel=(await read()).f;
 if(beforeSteel.p1.y!==570){const walk=beforeSteel.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(walk);await wait(w=>w.f.p1.y===570,"real roof-edge return");await p.keyboard.up(walk);await wait(idle,"real ground stand");}
 await place(35);const direction=(await read()).f.p1.x>(await read()).f.p2.x?"KeyA":"KeyD";await p.keyboard.down(direction);await wait(w=>w.f.p1.facing===(direction==="KeyA"?-1:1),"victim faces attacker");await p.keyboard.up(direction);await wait(idle,"victim idle");const steelTick=(await read()).f.tick;
 await p.keyboard.down("KeyJ");await wait(w=>w.f.p1.frame===129,"P1 source J prepares");await p.keyboard.up("KeyJ");await cast();
 await wait(w=>w.hitRows.some(r=>r.tick>=steelTick&&r.contacts.some(h=>h.kind==="steel"&&h.target==="p2")),"actual ordinary J steel contact");await wait(w=>idle(w)&&w.f.p2.hp===1000,"steel action returns");
 const steelRows=(await trace()).filter(r=>r.tick>=steelTick),steel=steelRows.find(r=>r.contacts.some(h=>h.kind==="steel"&&h.target==="p2")),c=steel.contacts.find(h=>h.kind==="steel"&&h.target==="p2");assert.equal(c.hpAfter,974);assert.equal(steel.p2.energy,84);assert(steel.p2.zeroDownU?.steel&&steelRows.some(r=>r.p2.frame===270));console.log(JSON.stringify({zeroDownU:true,steel:{contact:c,energy:steel.p2.energy,frame:steel.p2.frame}}));

}
