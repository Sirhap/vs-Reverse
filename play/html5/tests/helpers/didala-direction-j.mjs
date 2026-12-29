import assert from "node:assert/strict";
export async function exerciseDidalaDirectionJ({p,c}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(pred,label){for(let i=0;i<500;i++){const r=await read();if(pred(r))return r;await p.clock.runFor(22);}throw Error(label+" "+JSON.stringify(await read()));}
 const idle=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p1.hp===1000,"both restored");
 const rows=from=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);
 const cdp=await c.newCDPSession(p),z=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(z);
 const press=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:3,x:z.x+z.width/2,y:z.y+z.height/2}]});
 const release=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const key=async(x,cond)=>{await p.keyboard.down(x);const r=await wait(cond,"key "+x);await p.keyboard.up(x);return r;};
 const approach=async(gap=65)=>{let r=await idle();const face=r.p2.x>r.p1.x?-1:1,ctrl=face===-1?"ArrowLeft":"ArrowRight";await p.keyboard.down(ctrl);
  r=await wait(r=>Math.abs(r.p2.x-r.p1.x)<gap&&r.p1.y===570&&r.p2.y===570&&r.p2.facing===face,"native floor approach");await p.keyboard.up(ctrl);await idle();return face;};
 let face=await approach(),t=(await read()).tick;
 await p.keyboard.down("ArrowDown");await press();await wait(r=>r.p2.frame>=215&&r.p2.frame<246,"true S+J");await release();await p.keyboard.up("ArrowDown");
 const grant=await wait(r=>r.p2.frame===229,"native K grant F229");await p.keyboard.down("Numpad2");const jump=await wait(r=>r.p2.pose==="jump"&&r.p2.frame<50,"S+J -> K");await p.keyboard.up("Numpad2");
 await idle();let trace=await rows(t),hit=trace.flatMap(r=>r.contacts).find(h=>h.attacker==="p2"&&h.id==="kj1");assert(hit&&hit.hpAfter===920&&hit.hurtVelocity.y===-14&&hit.hurtVelocity.x===2*face);assert(!trace.some(r=>r.tick>grant.tick&&r.tick<jump.tick&&r.p2.frame===1));console.log("true down-J and jump",JSON.stringify([hit,jump.p2.frame,jump.narutoJump]));
 // W+J and its ordinary J follow-up, then further J from the original F278 grant, not a restart.
 face=await approach(65);t=(await read()).tick;
 await p.keyboard.down("ArrowUp");await press();await wait(r=>r.p2.frame>=250&&r.p2.frame<270,"true W+J");await p.keyboard.up("ArrowUp");
 await wait(r=>r.p2.frame>=271&&r.p2.frame<290,"native WJ follow");await wait(r=>r.p2.frame>=182&&r.p2.frame<210,"native follow to J4");await release();await idle();
 trace=await rows(t);const hits=trace.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");console.log("true up-J follow",JSON.stringify({hits,shadow:trace.filter(r=>r.xzJ4?.shadow?.length).length}));
 assert.deepEqual(hits.map(h=>h.id),["kj2","kj21","k4"]);assert.deepEqual(hits.map(h=>h.hpAfter),[920,890,840]);assert.deepEqual(hits.map(h=>h.hitType),[6,1,3]);assert.deepEqual(hits.map(h=>h.hurtVelocity),[{x:6*face,y:0},{x:-3*face,y:0},{x:3*face,y:-13}]);
 assert(trace.some(r=>r.p2.frame===252&&r.p2.vecX===25*face));assert(trace.some(r=>r.xzJ4?.shadow?.some(a=>a.rgb?.join()==="200,200,200")));assert(trace.some(r=>r.xzJ4?.effects?.some(e=>e.source===507)));assert(trace.some(r=>r.xzJ4?.effects?.some(e=>e.source===519)));
 const media=await p.evaluate(()=>didalaObserved);console.log(JSON.stringify(media));assert(media.direction>20&&media.shadow>0);for(const n of [6234,9216,4156,4130,9024])assert(media.pcm.some(a=>a[2]===n),"missing actual PCM "+n);
}
