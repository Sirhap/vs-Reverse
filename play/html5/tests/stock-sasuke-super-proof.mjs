import assert from "node:assert/strict";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
export async function proveSasukeSuper(p,c,read,wait){
 const miss=process.env.BVN_SASUKE_SUPER_MISS==="1",guard=process.env.BVN_SASUKE_SUPER_GUARD==="1",touch=process.env.BVN_SASUKE_REVERSED==="1",key=touch?"ArrowRight":"ArrowLeft";
 if(touch){
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<80,"center");await p.keyboard.up("ArrowLeft");
  await p.keyboard.down("d");await p.keyboard.down("k");await wait(w=>w.f.p1.x>w.f.p2.x+70,"cross through real jump");await p.keyboard.up("k");await p.keyboard.up("d");
  await wait(w=>w.f.p1.pose==="idle"&&w.f.p1.y===570&&w.f.p2.facing===1,"reversed grounded players");
 }
 if(!miss){
  await p.keyboard.down(key);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<83,"within real cbs1 travel");await p.keyboard.up(key);
 }else{await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>400,"outside range");await p.keyboard.up("ArrowRight");}
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.qi===300,"fresh ordinary Sasuke");
 if(guard){await p.keyboard.down("s");await wait(w=>w.f.p1.active==="guard"&&w.f.p1.frame===756,"P1 genuine grounded defense");}
 const t=(await read()).f.tick,cdp=await c.newCDPSession(p),keys=["ArrowDown","Numpad5"];
 if(touch){const list=await Promise.all(keys.map(async(key,id)=>{const e=p.locator('#local-duel-controls [data-key="'+key+'"]');assert(await e.isVisible());const r=await e.boundingBox();return {id:id+1,x:r.x+r.width/2,y:r.y+r.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:list});}
 else{await p.keyboard.down(keys[0]);await p.keyboard.down(keys[1]);}
 const begin=await wait(w=>w.f.p2.active==="sasuke-super","real down + I, not neutral I");assert.equal(begin.f.p2.qi,0);if(!miss)assert.equal(begin.f.p2.facing,touch?1:-1);
 if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up(keys[0]);await p.keyboard.up(keys[1]);}
 await wait(w=>w.f.p2.sasukeSuper?.only,"super cinematic");await wait(w=>w.f.p2.frame>=667&&w.f.p2.frame<=683,"cbs1 attack");
 await wait(w=>w.f.p2.active!=="sasuke-super","F683 miss or F753 success");
 if(guard)await p.keyboard.up("s");
 const finished=await wait(w=>w.f.p2.pose==="idle"&&!w.f.p2.sasukeSuper?.fire&&w.f.p1.pose==="idle","native settlement and fire disposal");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),cast=rows.filter(r=>r.p2.sasukeSuper?.only),hits=rows.flatMap(r=>r.contacts??[]),media=await p.evaluate(()=>sasukeObserved);
 const proof={miss,guard,touch,cut:cast.length,hits:hits.map(h=>[h.id,h.kind,h.sourceFrame,h.hpAfter,h.detachedSymbol??null]),qiAt:rows.filter(r=>r.contacts?.length).map((r)=>[r.tick,r.p2.qi,rows[rows.indexOf(r)-1]?.p2.qi]),rootRange:[Math.min(...rows.filter(r=>r.p2.active==="sasuke-super").map(r=>r.p2.frame)),Math.max(...rows.filter(r=>r.p2.active==="sasuke-super").map(r=>r.p2.frame))],child:[...new Set(rows.map(r=>r.p2.sasukeSuper?.fire).filter(Number.isInteger))],media,phases:[...new Set(rows.map(r=>r.p1.actionState))],endY:finished.f.p2.y};
 console.log(JSON.stringify(proof));assert.equal(cast.length,24);assert.equal(new Set(cast.map(r=>r.world)).size,1);assert(cast.every(r=>r.p1.x===cast[0].p1.x&&r.p1.frame===cast[0].p1.frame));
 if(miss||guard){if(guard){assert.equal(hits[0].kind,"block");assert.equal(hits[0].id,"cbs1");}else assert.equal(hits.length,0);assert.equal(proof.rootRange[1],682);assert(!media.superParent);assert.deepEqual(proof.child,[]);}
 else{assert.equal(hits[0].id,"cbs1");assert.equal(hits[0].hpAfter,900);assert(rows.some(r=>r.p2.frame===684)&&rows.some(r=>r.p2.frame===739));assert(media.superParent>0);assert(proof.child.includes(1)&&proof.child.includes(33));assert.deepEqual(proof.hits,[["cbs1","hit",669,900,null],["cbs2","hit",691,870,null],["cbs2","hit",700,840,null],["cbs2","hit",709,810,null],["cbs2","hit",718,780,null],["cbs3","hit",725,725,null],["cbs","hit",3,445,401]]);
  const q=hits.at(-1).sourceQi;assert(q&&Math.abs(q.gain-36.4)<1e-8&&q.after===Math.min(300,q.before+q.gain),"pre-training-restore detached source Qi");assert(!rows.some(r=>r.p1.frame===805));assert(rows.some(r=>r.p1.frame===814)&&rows.some(r=>r.p1.frame===823));assert([50840,51350,33888].every(v=>media.sounds.includes(v)));}
 const a=finished.f.p2;assert(a.y===XIANSHI_STAGE.playerBottom||XIANSHI_STAGE.floors.some(f=>f.y===a.y&&a.x>f.xFrom&&a.x<f.xTo),"actual floor or rooftop at actor x");assert(media.sounds.includes(31104)&&media.sounds.includes(8261));
}


export async function proveSasukeJ2Super(p,read,wait){
 const last=(await read()).f.tick;
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.frame===190,"real J1 grant to J2");await p.keyboard.up("Numpad1");
 // Before F203: tap S+I entirely inside the pre-grant interval and release.
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");await p.clock.runFor(45);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
 const pre=await read();assert(pre.f.p2.active==="candidate-j"&&pre.f.p2.frame<203&&pre.f.p2.qi===300);
 await wait(w=>w.f.p2.frame===203,"original F203 setBishaSUPER");await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");
 const begun=await wait(w=>w.f.p2.active==="sasuke-super","real J2 into S+I");await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),last),i=rows.findIndex(r=>r.p2.active==="sasuke-super"),prev=rows[i-1].p2,cur=rows[i].p2;
 assert(prev.frame>=203&&prev.frame<210);assert.equal(prev.active,"candidate-j");assert.equal(cur.qi,0);assert.equal(begun.f.p2.qi,0);
 assert(Math.abs(cur.x-prev.x-prev.vecX*.5)<1e-7,"old native world displacement lost on cancel");
 await wait(w=>w.f.p2.sasukeSuper?.only,"caster-only");await wait(w=>w.f.p2.active==="move"&&w.f.p2.frame===1,"miss ends, no phantom continuation");
 const end=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),last);assert(!end.some(r=>r.contacts?.length||r.p2.frame===684));
 console.log(JSON.stringify({accepted:prev.frame,pre:pre.f.p2.frame,dx:cur.x-prev.x,raw:prev.vecX,qi:cur.qi,cut:end.filter(r=>r.p2.sasukeSuper?.only).length}));
}

export async function proveSasukeDashBisha(p,read,wait){
 const attack=process.env.BVN_SASUKE_DASH_BISHA,keys=attack==="upper"?["ArrowUp","Numpad5"]:attack==="super"?["ArrowDown","Numpad5"]:["Numpad5"];
 const action=attack==="super"?"sasuke-super":"sasuke-bisha",cost=attack==="super"?300:100;
 // Dash away from P1 so only the cancellation is evaluated, not a lethal or near-contact branch.
 await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad3");
 const started=await wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame===33,"native ground F33");
 await p.keyboard.up("Numpad3");await p.keyboard.up("ArrowRight");
 assert.equal(started.f.p2.energy,80);assert.equal(started.f.p2.vecX,18.4);assert(started.f.p2.sasukeDash.cross);
 const t=started.f.tick;
 for(const k of keys)await p.keyboard.down(k);
 const start=await wait(w=>w.f.p2.active===action,"F33 original cancel to "+attack);
 for(const k of keys)await p.keyboard.up(k);
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t),i=rows.findIndex(r=>r.p2.active===action),a=rows[i].p2,b=rows[i-1].p2;
 assert(b.frame>=33&&b.frame<44);assert.equal(a.qi,300-cost);
 assert(rows.some(r=>r.sasukeDownJ?.airDash?.groundDust?.length)&&!rows.some(r=>r.sasukeDownJ?.airDash?.dust?.length));assert((await p.evaluate(()=>sasukeObserved.sounds)).includes(17952));
 assert(Math.abs(a.x-b.x-b.vecX*.5)<1e-7);assert.equal(a.sasukeDash.phase,"cancel");assert(!a.sasukeDash.cross&&!a.sasukeDash.invulnerable&&a.sasukeDash.gravity);
 await wait(w=>w.f.p2.active==="move"&&w.f.p2.frame===1,"end of cancelled bisha");
 console.log(JSON.stringify({attack,cost,from:b.frame,dx:a.x-b.x,vector:b.vecX,energy:started.f.p2.energy,cancel:a.sasukeDash}));
}

export async function proveSasukeSuperSteel(p,read,wait){
 await p.keyboard.down("ArrowLeft");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<34,"near true body overlap");await p.keyboard.up("ArrowLeft");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","both warmed");
 const t=(await read()).f.tick;
 await p.keyboard.down("j");await wait(w=>w.f.p1.active==="attack"&&w.f.p1.frame===129,"P1 true prelaunch J");await p.keyboard.up("j");
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.active==="sasuke-super","S+I before original J hit");await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
 const result=await wait(w=>w.f.contacts?.some(v=>v.kind==="steel"&&v.attacker==="p1"),"actual super steel absorbs P1 J");
 const hit=result.f.contacts.find(v=>v.kind==="steel");
 assert.equal(result.f.p2.hp,988);assert.equal(result.f.p2.energy,92);assert(result.f.p2.sasukeSuper.steel);assert(result.f.p2.frame>=667&&result.f.p2.frame<=672);
 await wait(w=>w.f.p2.frame>=673,"original super steel removed");const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const r=rows.filter(r=>r.p2.frame>=667&&r.p2.frame<=673),recovered=r.find(r=>r.p2.frame===result.f.p2.frame+4);assert(recovered&&recovered.p2.hitGap===0);
 const before=r.find(r=>r.contacts.some(h=>h.kind==="steel")),i=r.indexOf(before);const prev=r[i+1];assert(prev.p2.x===before.p2.x||Math.abs(prev.p2.x-(before.p2.x+before.p2.vecX*.5))<1e-6);
 console.log(JSON.stringify({hit,rows:r.map(r=>[r.p1.frame,r.p2.frame,r.p2.hp,r.p2.energy,r.p2.hitGap,r.p2.x])}));
}
