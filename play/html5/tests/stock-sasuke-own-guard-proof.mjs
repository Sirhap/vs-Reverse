import assert from "node:assert/strict";
export async function proveOwnSasukeGuard(p,read,wait){
 await p.keyboard.down("ArrowLeft");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<33,"near original standing opponent");await p.keyboard.up("ArrowLeft");
 await wait(w=>w.f.p2.pose==="idle","settled");
 const t=(await read()).f.tick;
 const obs=await p.evaluate(()=>{const m={slash:0,guard:0,pcm:[]};window.sasukeGuardProof=m;const old=CanvasRenderingContext2D.prototype.drawImage,src=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(a,...b){if(this.canvas.id==="duel"){if(a.width===162&&a.height===1135)m.slash++;if(a.width===47&&a.height===115)m.guard++;}return old.call(this,a,...b);};AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.pcm.push(this.buffer.length);return src.apply(this,a);};return true;});
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard"&&w.f.p2.frame===783&&w.f.p2.ownGuard.active,"real #548 grounded defence");
 await p.keyboard.down("j");await wait(w=>w.f.p1.active==="attack","one actual J");await p.keyboard.up("j");
 const block=await wait(w=>w.f.p2.hp<1000,"real guarded J damages only chip");assert.equal(block.f.p2.hp,998);assert.equal(block.f.p2.energy,92);
 await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.frame===786,"original recovery");await wait(w=>w.f.p2.pose==="idle","native idle");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t),m=await p.evaluate(()=>sasukeGuardProof),h=rows.flatMap(r=>r.contacts).find(c=>c.kind==="block");
 assert.equal(h.chip,2);assert.equal(h.energyCost,8);assert.equal(h.hitType,1);assert(m.guard>0&&m.slash>0&&m.pcm.includes(13750),JSON.stringify({m,fx:rows.filter(r=>r.contacts.length).map(r=>r.sasukeDownJ)}));
 assert(rows.some(r=>r.p2.frame===780||r.p2.frame===781));assert(rows.some(r=>r.p2.frame===782||r.p2.frame===783));
 // Same real standing Guard grants down-I without waiting for idle.
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard"&&w.f.p2.ownGuard.active&&w.f.p2.qi===300,"guard again");
 await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.active==="sasuke-super"&&w.f.p2.qi===0,"original guard setBishaSUPER");await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
 console.log(JSON.stringify({block:h,frames:[...new Set(rows.map(r=>r.p2.frame))],m,guardSuper:true}));
}

export async function proveSasukeGuardDerive(p,read,wait){
 const t=(await read()).f.tick,actions=[];
 for(const [key,act,start] of [["Numpad1","sasuke-down-j",269],["Numpad4","sasuke-down-u",416]]){
  await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard"&&w.f.p2.ownGuard.active&&w.f.p2.frame===783,"original held #548 guard");
  await p.keyboard.down(key);const n=await wait(w=>w.f.p2.active===act,"guard source grants "+act);await p.keyboard.up(key);await p.keyboard.up("ArrowDown");
  assert([start,start+1].includes(n.f.p2.frame));assert.equal(n.f.p2.actionState,11);assert(!n.f.p2.ownGuard&&!n.f.p2.guarding);
  await wait(w=>w.f.p2.active==="move"&&w.f.p2.frame===1,"actual derived move finishes");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t),i=rows.findIndex(r=>r.p2.active===act),a=rows[i].p2,prev=rows[i-1].p2;
  assert.equal(prev.active,"guard");assert.equal(prev.frame,783);assert(Math.abs(a.x-prev.x-prev.vecX*.5)<1e-7);actions.push({from:prev.frame,to:a.frame,act,dx:a.x-prev.x});
 }
 console.log(JSON.stringify(actions));
}

export async function proveSasukeGuardDrop(p,read,wait){
 // Same command on the main floor cannot enter a fall.
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===783&&w.f.p2.ownGuard.active,"main floor guard");
 await p.keyboard.down("Numpad2");await p.clock.runFor(180);assert.equal((await read()).f.p2.frame,783);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.p2.pose==="idle","release main floor guard");
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>=990,"right native wall");await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.x===990,"well inside roof span");
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<485,"rise to roof");await p.keyboard.up("Numpad2");
 await wait(w=>w.f.p2.pose==="idle"&&Math.abs(w.f.p2.y-492.2)<1e-9,"original real roof");
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===783&&w.f.p2.ownGuard.active,"true rooftop guard");
 const start=(await read()).f.tick;
 await p.keyboard.down("Numpad2");const w=await wait(w=>w.f.p2.frame===67&&w.f.p2.y>493,"guard direct down through roof");await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
 assert.equal(w.f.p2.actionState,20);assert(!w.f.p2.ownGuard&&!w.f.p2.guarding);
 await wait(w=>w.f.p2.frame===1&&w.f.p2.y===570,"real lower floor idle");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),start),r=rows.find(r=>r.narutoJump?.event==="drop");
 assert(r&&r.p2.frame===67&&r.p2.vecY===5&&r.narutoJump.jumpTimes===0&&r.p2.actionState===20);assert(rows.some(v=>v.p2.frame===76||v.p2.frame===77));
 console.log(JSON.stringify({start:783,drop:[r.p2.frame,r.p2.vecY,r.p2.actionState,r.narutoJump.jumpTimes],end:rows.at(-1).p2.y}));
}

export async function proveSasukeGuardRear(p,read,wait){
 await p.keyboard.down("ArrowLeft");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<31,"real near range");await p.keyboard.up("ArrowLeft");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===-1,"front before turning");
 await p.keyboard.down("ArrowRight");await p.keyboard.down("ArrowDown");
 await wait(w=>w.f.p2.active==="guard"&&w.f.p2.frame===783&&w.f.p2.facing===1&&w.f.p2.ownGuard.active,"actual rear-facing guard");
 await p.keyboard.up("ArrowRight");
 const t=(await read()).f.tick;
 await p.keyboard.down("j");await wait(w=>w.f.p1.active==="attack","one real J");await p.keyboard.up("j");
 await wait(w=>w.f.p2.hp<1000,"ordinary rear hit");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.p2.pose==="idle","native recovery");const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t),hits=rows.flatMap(r=>r.contacts).filter(h=>h.target==="p2");
 assert(hits.length===1&&hits[0].kind==="hit"&&hits[0].hpAfter===960);assert(rows.some(r=>[798,799,800,801,802,803,804,805].includes(r.p2.frame)));assert(!rows.some(r=>r.sasukeDownJ?.effects?.some(v=>v.source===603)));
 console.log(JSON.stringify({hit:hits[0],frames:[...new Set(rows.map(r=>r.p2.frame))]}));
}

export async function proveSasukeGuardBreak(p,read,wait){
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>=990,"P2 at actual wall");await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.x===990,"wall idle");await p.keyboard.down("d");
 await wait(w=>w.f.p2.x-w.f.p1.x<30,"P1 reaches real guard range");await p.keyboard.up("d");
 await wait(w=>w.f.p1.pose==="idle","P1 still");
 const energy=[];
 for(let i=0;i<5;i++){
  await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad3");const w=await wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame===33,"ordinary stamina dash "+i);
  energy.push(w.f.p2.energy);await p.keyboard.up("Numpad3");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"ordinary dash finished");
 }
 assert.deepEqual(energy,[80,60,40,20,0]);
 await p.keyboard.down("ArrowLeft");await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard"&&w.f.p2.ownGuard.active&&w.f.p2.facing===-1&&w.f.p2.frame===783,"front depleted guard");await p.keyboard.up("ArrowLeft");
 const t=(await read()).f.tick;await p.keyboard.down("j");await wait(w=>w.f.p1.active==="attack","one P1 J");await p.keyboard.up("j");const r=await wait(w=>w.f.p2.hp<1000,"real guard-break");
 await p.keyboard.up("ArrowDown");assert.equal(r.f.p2.hp,994);assert.equal(r.f.p2.energy,0);
 await wait(w=>w.f.p2.pose==="idle","actual broken guard recovers");const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t),h=rows.flatMap(r=>r.contacts).find(h=>h.target==="p2");
 assert(h&&h.kind==="break"&&h.energyCost===8&&h.chip===2&&h.extraChip===4);assert(rows.some(r=>r.p2.frame===805));assert(rows.some(r=>r.sasukeDownJ?.effects?.some(e=>e.source===603)&&r.sasukeDownJ?.effects?.some(e=>e.source===679)));
 console.log(JSON.stringify({energy,hit:h,frames:[...new Set(rows.map(r=>r.p2.frame))]}));
}
