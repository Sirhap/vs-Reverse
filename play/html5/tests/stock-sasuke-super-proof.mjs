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
