import assert from "node:assert/strict";
export async function verifyNeixuSuperBisha({p,read,wait,fighter}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 await wait(idle,"native stand");let a=(await read()).f;
 if(a.p1.y<565){const off=a.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(off);await wait(w=>w.f.p1.y>=568,"P1 main floor");await p.keyboard.up(off);await wait(idle,"P1 stand");a=(await read()).f;}
 const toward=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight",away=toward==="ArrowLeft"?"ArrowRight":"ArrowLeft";
 if(Math.abs(a.p2.x-a.p1.x)<130){await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>150,"standoff");await p.keyboard.up(away);await wait(idle,"standoff stand");}
 await p.keyboard.down(toward);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<125,"face target");await p.keyboard.up(toward);await wait(idle,"cast stand");
 const start=(await read()).f.tick,at=await p.evaluate(()=>rooftopObserved.formats.length);
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.active==="neixu-bisha"&&w.f.p2.frame>=838&&w.f.p2.frame<842,"native super");await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
 await wait(idle,"native super retires");
 const r=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),start),h=r.flatMap(x=>x.contacts).filter(x=>x.attacker==="p2");
 const seen=new Set(),launch=[];
 for(const row of r)for(const sh of row.p2.neixuShots??[])if(sh.kind.startsWith("cbs")&&Math.abs(sh.vx)===13&&!seen.has(sh.kind+":"+row.p2.frame)){seen.add(sh.kind+":"+row.p2.frame);launch.push([row.p2.frame,sh.kind,sh.x,sh.y]);}
 console.log(JSON.stringify({owner:fighter,launch,hit:h,cutFrames:r.filter(x=>x.neixuDirection?.bishaFace!=null).length,other:r.filter(x=>x.p2.frame===985||x.p2.frame===996).map(x=>[x.p2.frame,x.p2.vecX,x.p2.x])}));
 assert(r.every(x=>x.p2.id===fighter));assert(r.some(x=>x.p2.frame===985&&Math.abs(x.p2.vecX)===45));
 assert.deepEqual(launch.map(x=>x.slice(0,2)),Array.from({length:10},(_,i)=>[874+7*i,i%2?"cbs2":"cbs1"]));
 assert(r.some(x=>x.p2.frame===839&&x.neixuDirection?.bishaFace!==null)&&r.some(x=>x.p2.frame===943&&x.neixuDirection?.bishaFace!==null));assert(h.every(x=>["cbs1","cbs2","cbs"].includes(x.id)));assert(h.some(x=>["cbs1","cbs2"].includes(x.id)&&x.detachedSymbol===340&&x.hpBefore-x.hpAfter===40),"real detached source contact, not just launch");
 const voice=await p.evaluate(n=>rooftopObserved.formats.slice(n),at);for(const n of [28701,15980,11291,17280,9792,27703])assert(voice.some(f=>f[2]===n),n);
 // The finishing blade is actually on the rear side of its traveling body.
 // An opponent stationed there must not be struck by a forward projectile.
 await wait(idle,"stand before rear source check");
 a=(await read()).f;
 if(a.p1.x<300||a.p1.x>600||a.p1.y<565){const k=a.p1.x<450?"KeyD":"KeyA";await p.keyboard.down(k);await wait(w=>w.f.p1.x>=350&&w.f.p1.x<=550&&w.f.p1.y>=568,"center stage target");await p.keyboard.up(k);await wait(idle,"center stand");}
 a=(await read()).f;const facingToward=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight",facingAway=facingToward==="ArrowLeft"?"ArrowRight":"ArrowLeft";
 if(Math.abs(a.p2.x-a.p1.x)>28){await p.keyboard.down(facingToward);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<36,"rear start close");await p.keyboard.up(facingToward);await wait(idle,"rear start stand");}
 await p.keyboard.down(facingAway);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(facingAway==="ArrowLeft"?-1:1)&&Math.abs(w.f.p2.x-w.f.p1.x)>=32&&Math.abs(w.f.p2.x-w.f.p1.x)<65,"rear target stays behind source");
 const rearAt=(await read()).f.tick;
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.active==="neixu-bisha"&&w.f.p2.frame>=838&&w.f.p2.frame<842,"cast with genuine reverse walk");await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");await p.keyboard.up(facingAway);
 await wait(idle,"rear cast recovery");
 const back=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),rearAt),hits=back.flatMap(x=>x.contacts).filter(x=>x.attacker==="p2");
 console.log(JSON.stringify({rear:true,owner:fighter,hits,geometry:back.filter(q=>q.worldRan&&q.p2.frame>=985&&q.p2.frame<=995).map(q=>[q.p2.frame,q.p2.x,q.p1.x,q.p1.y,q.p1.actionState,q.p1.frame])}));
 assert(hits.every(x=>x.id==="cbs"),"reverse projectile must miss");assert(hits.some(x=>x.id==="cbs"&&x.sourceFrame>=985&&x.sourceFrame<=995&&x.hpBefore-x.hpAfter===100&&x.hitVO.isBreakDef),"native rear-side finishing blade");

}
