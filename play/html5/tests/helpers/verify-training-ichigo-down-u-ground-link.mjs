import assert from "node:assert/strict";
import {STOCK_ICHIGO_GROUND_U} from "../../core/stock-ichigo-ground-u.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect,readNarutoSecondJTargetBody} from "../../core/stock-second-j.mjs";
export {observeIchigoU} from "./verify-training-ichigo-u.mjs";
export async function verifyTrainingIchigoDownUGroundLink({p,cdp,waitFight}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&!r.p1.u&&(r.groundUShots?.length??0)===0,"same original actors idle");
 const toward=async()=>{
  await p.keyboard.down("a");await waitFight(r=>r.p1.x<316,"P1 left edge of main street");await p.keyboard.up("a");
  if((await idle()).last.p2.x>709){await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x<704&&r.p2.y===570,"P2 actually returns from right side");await p.keyboard.up("ArrowLeft");await idle();}
  await p.keyboard.down("ArrowRight");await waitFight(r=>r.p2.x>705,"P2 right edge of main street");await p.keyboard.up("ArrowRight");
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p1.facing===1&&r.p2.facing===-1,"both face opposite from far");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  const q=(await idle()).last;assert(q.p2.x-q.p1.x>360,JSON.stringify(q));return q;
 };
 const cast=async()=>{await p.keyboard.down("s");await p.keyboard.down("u");const q=await waitFight(r=>r.p1.admitted===306,"true S+U");await p.keyboard.up("u");await p.keyboard.up("s");return q.last.tick;};
 const readPoint=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();return {id:31,x:b.x+b.width/2,y:b.y+b.height/2};};
 for(const touch of [false,true]){
  const start=await toward(),from=await cast(),g=await waitFight(r=>r.p1.frame===328,"original F328 ground U grant");
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await readPoint("KeyU")]});else await p.keyboard.down("u");
  const next=await waitFight(r=>r.p1.frame===274||r.p1.frame===275,"F328 consumes real neutral U grant");
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("u");
  const shot=await waitFight(r=>r.groundUShots?.length>0,"one original F281 detached bullet");
  const hit=await waitFight(r=>r.contacts.some(c=>c.id==="zh1"),"actual lower opponent hit by U after missed S+U");
  await idle();
  const trace=(await rows()).filter(r=>r.tick>=from),hits=trace.flatMap(r=>r.contacts),media=await p.evaluate(()=>({draw:__uCells,voice:__uVoices}));
  console.log(JSON.stringify({touch,start:[start.p1.x,start.p2.x],grant:[g.last.p1.frame,g.last.p2.frame],next:next.last.p1.frame,shot:shot.last.groundUShots,hits:hits.map(h=>[h.id,h.hpBefore,h.hpAfter]),draw:[...new Set(media.draw.map(a=>a[0]))],pcm:[...new Set(media.voice.map(x=>x[2]))]}));
  assert.deepEqual(hits.map(c=>[c.id,c.hpBefore,c.hpAfter]),[["zh1",1000,920]]);
  assert(!trace.some(r=>r.p1.downUTriggered));assert(trace.some(r=>r.p1.frame===281&&r.groundUShots.length===1));assert(!trace.slice(0,trace.findIndex(r=>r.p1.frame===274||r.p1.frame===275)).some(r=>r.p1.frame===1));
  for(const n of ["caster","bullet","victim-fly","impact","floor","low-floor"])assert(media.draw.some(a=>a[0]===n));
  for(const n of [15868,11291,9216,26262,15296])assert(media.voice.some(x=>x[2]===n));
 }
 // The linked input also works after an actual S+U body contact; if the
 // authored projectile passes behind/over the victim, it must remain a miss.
 await p.keyboard.down("a");await waitFight(r=>r.p1.x<425,"center first subsequent test");await p.keyboard.up("a");await idle();
 await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1,"center first faces target");await p.keyboard.up("d");await idle();
 await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.y===570&&r.p2.x-r.p1.x<100&&r.p2.x>r.p1.x,"actual near contact approach");await p.keyboard.up("ArrowLeft");await idle();
 const start=await cast();
 await waitFight(r=>r.contacts.some(c=>c.id==="zh2"&&c.hpAfter===920),"first S+U genuinely hits");
 await waitFight(r=>r.p1.frame===328,"same live hit chain grant");
 await p.keyboard.down("u");await waitFight(r=>r.p1.frame===274||r.p1.frame===275,"neutral U after real hit");await p.keyboard.up("u");
 await waitFight(r=>r.groundUShots?.length>0,"same #107 emitted after real hit");
 await idle();
 const near=(await rows()).filter(r=>r.tick>=start),hitList=near.flatMap(r=>r.contacts),p0=STOCK_ICHIGO_GROUND_U.projectile;
 const airOverlap=[];
 for(const r of near){
  const b=readNarutoSecondJTargetBody(r.p2.frame);
  if(!b||r.p2.actionState!==21||r.p2.y===570)continue;
  for(const shot of r.groundUShots??[]){
    if(shot.phase!=="flight")continue;
    if(stockSecondJIntersection(stockSecondJWorldRect(p0.rect,{...shot,y:570+p0.outerY+p0.localY}),stockSecondJWorldRect(b,r.p2)))airOverlap.push([r.tick,r.p2.frame,r.p2.x,r.p2.y,shot.x]);
  }
 }
 console.log(JSON.stringify({nearHits:hitList.map(h=>[h.id,h.hpBefore,h.hpAfter]),airOverlap}));
 assert.equal(hitList[0].id,"zh2");assert(!airOverlap.length||hitList.some(h=>h.id==="zh1"),"actual signed air body overlap should not be suppressed");

}
