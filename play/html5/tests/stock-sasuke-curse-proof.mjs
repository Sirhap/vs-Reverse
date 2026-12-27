import assert from "node:assert/strict";
export async function proveSasukeCurse(p,c,read,wait){
 const touch=process.env.BVN_SASUKE_REVERSED==="1";
 await p.keyboard.down("ArrowLeft");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<65,"within converted attack");await p.keyboard.up("ArrowLeft");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.qi===300,"fresh base");
 const t=(await read()).f.tick,cdp=await c.newCDPSession(p),keys=["Numpad1","Numpad2"];
 if(touch){const list=await Promise.all(keys.map(async(key,id)=>{const e=p.locator('#local-duel-controls [data-key="'+key+'"]');assert(await e.isVisible());const r=await e.boundingBox();return {id:id+1,x:r.x+r.width/2,y:r.y+r.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:list});}
 else{await p.keyboard.down(keys[0]);await p.keyboard.down(keys[1]);}
 const begin=await wait(w=>w.f.p2.active==="sasuke-transform","standing J+K");assert.equal(begin.f.p2.qi,0);
 if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up(keys[0]);await p.keyboard.up(keys[1]);}
 const frozen=await wait(w=>w.f.p2.sasukeForm?.event==="start-wankai"||w.f.p2.sasukeForm?.only,"F1034 frozen");
 await wait(w=>w.f.p2.id==="sasuke_zy"&&w.f.p2.sasukeForm?.symbol===966,"replacement F886");
 await wait(w=>w.f.p2.id==="sasuke_zy"&&w.f.p2.pose==="idle"&&w.f.p2.frame===1,"native cursed idle");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),cast=rows.filter(r=>r.p2.sasukeForm?.only);
 assert.equal(new Set(cast.map(r=>r.world)).size,1);assert(cast.every(r=>r.p1.x===frozen.f.p1.x&&r.p1.frame===frozen.f.p1.frame));
 assert(cast.some(r=>r.p2.frame===886&&r.p2.sasukeForm.outer===3));assert(rows.some(r=>r.p2.frame===922&&!r.p2.sasukeForm.only));
 const media=await p.evaluate(()=>sasukeObserved);for(const n of [17280,110660,31104,17792])assert.equal(media.sounds.filter(x=>x===n).length,1);assert(media.bishaFace>0);
 const x=(await read()).f.p2.x;await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>x+55,"new #966 walks right");await p.keyboard.up("ArrowRight");
 await p.keyboard.down("ArrowLeft");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<57,"new #966 approaches");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===-1,"new #966 neutral");
 const after=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","real cursed J");await p.keyboard.up("Numpad1");
 await wait(w=>w.f.p1.hp===970,"original #966 J1 damage");await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.hp===1000,"training recovery");
 const hits=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.contacts??[]),after);assert.equal(hits.length,1);assert([134,135].includes(hits[0].sourceFrame));assert.equal(hits[0].hitType,2);
 const draws=await p.evaluate(()=>[sasukeObserved.transformPaint,sasukeObserved.cursePaint,sasukeObserved.curseJ]);assert(draws.every(n=>n>0));
 console.log(JSON.stringify({touch,draws,freeze:cast.length,forms:[...new Set(rows.map(r=>r.p2.id))],hits,pcm:media.sounds}));
}
