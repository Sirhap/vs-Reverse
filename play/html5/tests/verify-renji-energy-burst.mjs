import assert from "node:assert/strict";
export async function verifyRenjiEnergyBurst({p,cdp,read,wait,touch=false,dashes=0,corner=false}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle";
 await wait(idle,"two idle actors");
 await p.evaluate(()=>{const orig=CanvasRenderingContext2D.prototype.drawImage;window.burstDraws=[];window.burstYellow=0;const seen=new WeakSet();CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(image?.width===966&&image?.height===2433&&this.canvas.id==="duel")burstDraws.push([args[0],args[1],args[4],args[5],this.globalCompositeOperation]);if(image instanceof OffscreenCanvas&&this.canvas.id==="duel"&&args.length===2&&!seen.has(image)){seen.add(image);const q=image.getContext("2d").getImageData(0,0,image.width,image.height).data;let yellow=0;for(let i=0;i<q.length;i+=4)if(q[i]>240&&q[i+1]>240&&q[i+2]<5&&q[i+3]>25)yellow++;if(yellow>25)window.burstYellow+=yellow;}return orig.call(this,image,...args);};});
 await p.keyboard.down("Numpad6");await p.clock.runFor(75);await p.keyboard.up("Numpad6");const first=(await read()).f;assert(!first.p2.burst&&first.p2.qi===300,"standing O is not hurt break");
 if(corner){await p.keyboard.down("KeyA");await wait(w=>w.f.p1.x<19,"true map wall");await p.keyboard.up("KeyA");await wait(idle,"p1 stopped");await p.keyboard.down("KeyD");await wait(w=>w.f.p1.facing===1&&w.f.p1.x>19,"turn back at left wall");await p.keyboard.up("KeyD");await wait(idle,"p1 faces right");}
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<32,"walk into front contact");await p.keyboard.up("ArrowLeft");await wait(idle,"both lined up");
 const energy=[];
 for(let i=0;i<dashes;i++){const dir=i%2?"ArrowLeft":"ArrowRight";await p.clock.runFor(70);
  const pt=async(k,id)=>{const q=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();return {x:q.x+q.width/2,y:q.y+q.height/2,id};};
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await pt(dir,1),await pt("Numpad3",2)]});
  const w=await wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame===32,"original dash "+i);energy.push(w.f.p2.energy);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(idle,"brake after dash");}
 const start=(await read()).f.tick;
 await p.keyboard.down("KeyJ");const hurt=await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"actual signed P1 J1");await p.keyboard.up("KeyJ");
 assert.equal(hurt.f.p2.actionState,21);
 if(dashes===4){assert(hurt.f.p2.energy<50);await p.keyboard.down("Numpad6");await wait(w=>w.f.p2.active==="move"&&w.f.p2.frame===1,"energy-starved O never broke hurt");await p.keyboard.up("Numpad6");
  const rows=await p.evaluate(lo=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=lo),start);
  assert.deepEqual(energy,[80,60,40,20]);assert(rows.some(r=>r.p2.active==="candidate-hurt")&&rows.every(r=>!r.p2.burst&&r.p2.qi===300));console.log("Renji hurt break denied",JSON.stringify({energy,hurtEnergy:hurt.f.p2.energy}));return;}
 if(touch){const box=await p.locator('#local-duel-controls [aria-label="二号受击爆气 O"]').boundingBox();assert(box);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]});}else await p.keyboard.down("Numpad6");
 await wait(w=>w.f.p2.burst?.hold>30,"true held O while hurt");if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad6");
 await wait(w=>w.hitRows.some(r=>r.tick>=start&&r.contacts.some(h=>h.attacker==="p2"&&h.hitType===5&&h.hitVO.power===50)),"first native burst contact");
 if(corner){
  const getup=await wait(w=>w.f.p1.active==="move"&&w.f.p2.burst?.steel>0,"real knockdown completed before super steel expiry");
  console.log("window for super steel",getup.f.p1.x,getup.f.p2.x,getup.f.p2.burst);
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<35,"close after real knockback");await p.keyboard.up("ArrowLeft");
  await p.keyboard.down("KeyJ");const steel=await wait(w=>w.hitRows.some(r=>r.tick>=start&&r.contacts.some(h=>h.kind==="steel"&&h.target==="p2")),"real J1 against native super steel");await p.keyboard.up("KeyJ");
  const h=steel.hitRows.filter(r=>r.tick>=start).flatMap(r=>r.contacts).find(h=>h.kind==="steel"&&h.target==="p2");assert(h.superSteel);assert.equal(h.hpBefore-h.hpAfter,12);assert.equal(h.energyAfter,Math.max(0,h.energyBefore-8));console.log("native super steel",h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter);}
 await wait(w=>!w.f.p2.burst&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&idle(w),"both training actors genuinely restore");
 const {rows,draws,sounds,yellow}=await p.evaluate(s=>({rows:bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=s),draws:burstDraws,sounds:rooftopObserved.formats,yellow:burstYellow}),start);
 const active=rows.filter(r=>r.p2.burst),hold=active.filter(r=>r.p2.burst.hold>0),firstBurst=hold[0],last=hold.at(-1),h=rows.flatMap(r=>r.contacts).filter(x=>x.attacker==="p2"&&x.hitType===5&&x.hitVO.power===50);
 assert.equal(firstBurst.p2.burst.hold,42);assert.equal(last.p2.burst.hold,1);
 assert.equal(new Set(hold.map(r=>r.p2.burst.hold)).size,42);
 assert.deepEqual([...new Set(hold.map(r=>r.p1.frame+","+r.p2.frame+","+r.p1.x+","+r.p2.x))].length,1,"stopped fighter poses/positions");
 assert.equal(firstBurst.p2.qi,200);assert.equal(firstBurst.p2.energy,0);assert.equal(firstBurst.p2.burst.overload,dashes===2);if(dashes===2){assert.deepEqual(energy,[80,60]);assert(hurt.f.p2.energy>=50&&hurt.f.p2.energy<100);}
 assert(h.length===1&&h[0].hpBefore===1000&&h[0].hpAfter===950&&h[0].hurtVelocity.x===-15&&h[0].hurtVelocity.y===0,JSON.stringify(h));
 assert(active.some(r=>r.p2.burst.hit===8&&r.p2.frame===1));assert(active.some(r=>r.p2.burst.steel===1));
 assert(yellow>50,"original knockout yellow halo");assert(draws.length>10&&draws.every(q=>q.at(-1)==="source-over"));for(const n of [21572,31505])assert.equal(sounds.filter(v=>v.join()===[22050,1,n].join()).length,1);
 console.log("Renji authentic hurt break",JSON.stringify({hold:hold.length,frame:firstBurst.p2.frame,yellow,touch,dashes,hurtEnergy:hurt.f.p2.energy,hits:h.map(x=>[x.hpBefore,x.hpAfter,x.hurtVelocity]),draws:draws.length,pcm:[21572,31505]}));
}
