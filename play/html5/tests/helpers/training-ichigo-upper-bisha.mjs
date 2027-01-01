import assert from "node:assert/strict";
export function observeIchigoUpper(){
 const old=CanvasRenderingContext2D.prototype.drawImage;let actor=0,beam=0;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
  if(this.canvas.id==="duel"&&img.width===154&&img.height===2913){actor++;if(Math.abs(this.getTransform().b)>.1)beam++;}
  return Reflect.apply(old,this,[img,...args]);
 };Object.defineProperty(window,"__upperDraw",{get:()=>[actor,beam]});
}
export async function verifyIchigoUpper({p,cdp,waitFight,missing=false}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&r.p1.qi===300,"return to warm neutral");
 async function chord(){
  const prior=(await read()).at(-1);
  for(const k of ["w","u","i"])await p.keyboard.down(k);
  const j=await waitFight(r=>r.tick>prior.tick&&r.worldRan,"W+U+I");
  for(const k of ["i","u","w"])await p.keyboard.up(k);
  assert.equal(j.last.p1.admitted,617);
  return j;
 }
 if(missing){await p.keyboard.down("w");await p.keyboard.down("i");await p.clock.runFor(270);await p.keyboard.up("w");await p.keyboard.up("i");assert(!(await read()).some(r=>r.p1.admitted===617));await p.keyboard.down("i");await waitFight(r=>r.p1.admitted===486,"ground I still available");await p.keyboard.up("i");console.log("missing upper atlas refuses W+I, retained ground I");return;}
 const miss=await chord();assert.equal(miss.last.p1.qi,200);await waitFight(r=>r.p1.frame===660,"real upper whiff recovery");await idle();const missRows=(await read()).filter(r=>r.tick>=miss.last.tick);
 assert(!missRows.some(r=>r.contacts.length||r.groundBisha.shots.length));const frozen=missRows.filter(r=>r.groundBisha?.casterOnly);assert.equal(new Set(frozen.map(r=>r.world)).size,1);assert(frozen.length>=22);
 const first=await p.evaluate(()=>__ichigoBishaObserved.audio);assert.deepEqual(first,[8,329,341]);
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<43&&r.p1.facing===1&&r.p2.facing===-1,"close source hit range");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 const pts=await Promise.all(["KeyW","KeyI"].map(async(k,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();return{id:30+i,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};}));
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});const start=await waitFight(r=>r.p1.admitted===617,"trusted W+I");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const hit=await waitFight(r=>r.contacts.some(c=>c.id==="sbs"),"native upward hit");const h=hit.last.contacts.find(x=>x.id==="sbs");
 assert.deepEqual([h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y,hit.last.p2.actionState],[637,1000,750,3,-14,22]);
 await waitFight(r=>r.p2.frame===1051,"actual landing");await idle();const rows=(await read()).filter(r=>r.tick>=start.last.tick);
 assert.equal(rows.flatMap(r=>r.contacts).length,1);assert(!rows.some(r=>r.groundBisha.shots.length));
 const out=await p.evaluate(()=>({draw:__upperDraw,audio:__ichigoBishaObserved.audio}));assert(out.draw[0]>60&&out.draw[1]>20);assert.deepEqual(out.audio,[8,329,341,8,329,341,1,6,16,22]);console.log(JSON.stringify({draw:out.draw,audio:out.audio,ground:[h.sourceFrame,h.hpAfter,h.hurtVelocity],frozen:frozen.length}));

 // After a missed upper there is enough for neutral I, but not for S+I.
 // Keep S held so only the original down skill can be granted.
 await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x<375,"reverse for low super");await p.keyboard.up("a");await idle();
 await chord();
 const low=await waitFight(r=>r.p1.frame===1,"end of upper before refill");
 assert.equal(low.last.p1.qi,200);
 for(const k of ["s","i","u"])await p.keyboard.down(k);
 const next=await waitFight(r=>r.worldRan&&r.tick>low.last.tick,"S+I+U after missed upper");
 for(const k of ["u","i","s"])await p.keyboard.up(k);
 assert.equal(next.last.p1.admitted,306);
 const spent=await waitFight(r=>r.p1.frame===308,"down U begins movement");
 assert.equal(spent.last.p1.qi,210);
 await idle();
 assert(!(await read()).filter(r=>r.tick>low.last.tick).some(r=>r.groundBisha.casterOnly||r.contacts.length));
 console.log(JSON.stringify({lowSuper:low.last.p1.qi,fallback:next.last.p1.admitted,qi:spent.last.p1.qi}));
}
