import assert from "node:assert/strict";

export async function practiceItachiInterrupt(p,route){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(pred,label){
  for(let i=0;i<350;i++){
   const row=await read();
   if(pred(row))return row;
   await p.clock.runFor(10);
  }
  throw Error(label+" "+JSON.stringify(await read()));
 }
 async function press(key,pred){
  await p.keyboard.down(key);
  const row=await wait(pred,key);
  await p.keyboard.up(key);
  return row;
 }
 const slash=["j","trade"].includes(route),absent=route==="void";
 await press("ArrowLeft",r=>r.p2.x-r.p1.x<=(absent?240:46));
 const start=await wait(r=>r.p2.pose==="idle"&&r.p1.pose==="idle"&&!r.freeze,"idle");
 const base=await p.evaluate(()=>itachiGroundObserved);
 await press("Numpad2",r=>r.p2.frame===46&&r.p2.vecY<0);
 await wait(r=>r.p2.frame===51&&r.p2.y<=439&&r.p2.vecY===0,"apex");
 const low=await wait(r=>r.p2.frame===51&&r.p2.y>=(absent?474:route==="j"?530:545)&&r.p2.y<570,"descent");
 const active=slash?"itachi-air-j":"itachi-air-u";
 if(route==="j")await press("KeyJ",r=>r.p1.frame===128);
 if(route==="trade")await p.keyboard.down("KeyJ");
 await press(slash?"Numpad1":"Numpad4",r=>r.p2.active===active);
 if(route==="trade")await p.keyboard.up("KeyJ");
 if(!slash){
  await wait(r=>r.p2.frame===(absent?106:99),"time cut");
  await press("KeyJ",r=>r.p1.active==="attack");
 }
 await p.clock.runFor(2100);
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),start.tick);
 const media=await p.evaluate(()=>itachiGroundObserved);
 const hits=rows.flatMap(r=>r.contacts);
 const pcm=media.pcm.slice(base.pcm.length),art=(slash?media.airArt.length-base.airArt.length:media.diveArt.length-base.diveArt.length);
 const windows=rows.filter(r=>r.worldRan&&[131,132].includes(r.p1.frame));
 const incoming=hits.filter(h=>h.attacker==="p1"),outgoing=hits.filter(h=>h.attacker==="p2");
 const hurt=rows.find(r=>r.p2.itachiAirHurt);
 console.log(JSON.stringify({route,gap:start.p2.x-start.p1.x,low:low.p2.y,art,pcm,hits,windows:windows.map(r=>[r.tick,r.p1.frame,r.p2.frame,r.p2.x-r.p1.x,r.p2.y]),hurt:hurt?.p2.itachiAirHurt}));
 assert(art>0,"original action was drawn");
 if(absent){
  // A stale F107 body at the current coordinates must actually have intersected;
  // a distant miss would not detect accidentally reusing the last body marker.
  const overlaps=await p.evaluate(async windows=>{
   const {loadOriginalItachiAirU}=await import(new URL("core/original-stock-itachi.mjs",location.href));
   const {readStockFirstJFrame}=await import(new URL("core/stock-first-j.mjs",location.href));
   const {stockSecondJWorldRect,stockSecondJIntersection}=await import(new URL("core/stock-second-j.mjs",location.href));
   const pack=await loadOriginalItachiAirU();
   try{return windows.map(({p1,p2})=>{
    const body=f=>pack.bodyArea(f,p2.x,p2.y,p2.facing),old=body(107);
    const cut=stockSecondJWorldRect(readStockFirstJFrame("ichigo",p1.frame).attack,p1);
    return {f:p2.frame,absent:body(p2.frame)===null,stale:stockSecondJIntersection(cut,{left:old.x,right:old.x+old.width,top:old.y,bottom:old.y+old.height})};
   });}finally{pack.dispose();}
  },windows.filter(r=>r.p2.frame>=108&&r.p2.frame<=114).map(({p1,p2})=>({p1,p2})));
  console.log(JSON.stringify({overlaps}));
  assert(overlaps.some(o=>o.absent&&o.stale),"a stale F107 body would receive a false hit");
  assert(windows.some(r=>r.p2.frame>=108&&r.p2.frame<=114),"Ichigo's active first cut faced the bodyless dive");
  assert.equal(incoming.length,0);assert.equal(hurt,undefined);
  assert.equal(outgoing.length,1);assert.equal(outgoing[0].hitType,6);assert.equal(outgoing[0].hpAfter,880);
  assert(outgoing[0].sourceFrame>=108&&outgoing[0].sourceFrame<=114);
  return;
 }
 assert.equal(incoming.length,1,"Ichigo must interrupt the signed air body");
 const h=incoming[0];assert.deepEqual([h.kind,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],["hit",131,1000,960,3,-3]);
 assert(h.hitRect.width>0&&h.hitRect.height>0);
 assert.deepEqual([hurt?.p2.frame,hurt?.p2.itachiAirHurt.from,hurt?.p2.itachiAirHurt.jumps,hurt?.p2.itachiAirHurt.airHits],[968,active,0,0]);
 assert.equal(hurt.itachiDive,null);
 assert(rows.some(r=>r.p2.frame===975&&r.p2.y!==hurt.p2.y),"native airborne hurt physics");
 assert(media.hurtArt.length>base.hurtArt.length);
 if(route==="u")assert(pcm.some(x=>x[2]===6086),"original F99 dive cue");
 assert.equal(pcm.filter(([hz,,len])=>hz===22050&&len===7423).length,hits.length,"one source hit cue per contact");
 if(route==="j")assert.equal(outgoing.length,0,"interrupted before #61 launch");
 if(route==="trade")assert.deepEqual(outgoing.map(h=>[h.id,h.detachedSymbol,h.hpBefore,h.hpAfter]),[["tk",61,1000,970]],"already spawned #61 survives; the second does not spawn");
}
