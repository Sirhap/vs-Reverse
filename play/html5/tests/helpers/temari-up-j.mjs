import assert from "node:assert/strict";
export async function verifyTemariUpJ({p,cdp,read,wait}){
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const restored=()=>wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000,"training restores");
 async function near(){
  if((await read()).f.p1.y<570){await p.keyboard.down("d");await wait(w=>w.f.p1.y===570,"walk off rooftop");await p.keyboard.up("d");await wait(w=>w.f.p1.pose==="idle","same ground");}
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.facing===-1&&w.f.p2.x-w.f.p1.x<=36,"near from right");await p.keyboard.up("ArrowLeft");
  await wait(w=>w.f.p2.pose==="idle","near standing");
 }
 async function attack(route){
  const start=(await read()).f,media=await p.evaluate(()=>rooftopObserved);
  if(route==="walk"){assert.equal(start.p2.pose,"walk");await p.keyboard.up("ArrowLeft");}
  if(route==="far"){
   const rect=async k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox(),u=await rect("ArrowUp"),j=await rect("Numpad1");assert(u&&j);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:5,x:u.x+u.width/2,y:u.y+u.height/2},{id:6,x:j.x+j.width/2,y:j.y+j.height/2}]});
  }else{await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");}
  await wait(w=>[279,280].includes(w.f.p2.frame),"true W+J source");
  if(route==="far")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  else{await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");}
  if(route==="void"){
   await wait(w=>w.f.p2.frame===281,"timed before absent body");await p.keyboard.down("j");await wait(w=>w.f.p1.pose==="attack","P1 true J1");await p.keyboard.up("j");
  }
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","original action returns");
  const rows=(await trace()).filter(r=>r.tick>start.tick),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved),art=(obs.temariUpJ??0)-(media.temariUpJ??0),tint=(obs.temariUpTint??0)-(media.temariUpTint??0),pcm=obs.formats.slice(media.formats.length),frames=[...new Set(rows.map(r=>r.p2.frame))];
  console.log(JSON.stringify({route,gap:start.p2.x-start.p1.x,startPose:start.p2.pose,frames,hits,art,tint,pcm,launch:rows.filter(r=>r.p2.frame===285).map(r=>[r.p2.vecX,r.p2.x])}));
  assert([280,285,287,289,290,291,296,300,309].every(f=>frames.includes(f)));assert(art>40&&tint>10);
  assert(rows.some(r=>r.p2.frame===285&&r.p2.vecX===9*start.p2.facing));
  assert.equal(pcm.filter(f=>f.join()==="11025,1,5250").length,1);assert.equal(pcm.filter(f=>f.join()==="44100,1,39168").length,1);
  assert(rows.filter(r=>r.p2.frame>=279&&r.p2.frame<=309).every(r=>r.p2.qi===300));
  if(route==="far"){assert.equal(hits.length,0);assert((obs.temariChainTouch??0)>(media.temariChainTouch??0));return;}
  assert.deepEqual(hits.map(h=>[h.id,h.hpAfter]),[["kj2",900]]);
  const h=hits[0];assert.deepEqual([h.hitType,h.hitVO.isBreakDef,h.hurtVelocity.x,h.hurtVelocity.y],[5,true,-10,-16]);assert(h.sourceFrame>=287&&h.sourceFrame<=289&&h.hitRect.width>0&&h.hitRect.height>0);
  const at=rows.findIndex(r=>r.contacts.some(c=>c.id==="kj2"));let end=at+1;while(!rows[end].worldRan)end++;assert.equal(end-at,24);
  assert(rows.some(r=>r.temariChainFx?.effects.some(e=>e.source===679)));assert.equal(pcm.filter(f=>f.join()==="11025,1,9216").length,1);assert(rows.some(r=>r.p1.pose==="hurt"&&r.p1.y<550));
  if(route==="void"){
   const windows=rows.filter(r=>r.worldRan&&[131,132].includes(r.p1.frame)&&r.p2.frame>=285&&r.p2.frame<=290);
   const checks=await p.evaluate(async a=>{
    const {loadOriginalTemariUpJ}=await import("./core/original-stock-temari.mjs"),
     {readStockFirstJFrame}=await import("./core/stock-first-j.mjs"),
     {stockSecondJWorldRect,stockSecondJIntersection}=await import("./core/stock-second-j.mjs"),pack=await loadOriginalTemariUpJ();
    try{return a.map(({p1,p2})=>{const current=pack.bodyArea(p2.frame,p2.x,p2.y,p2.facing),old=pack.bodyArea(284,p2.x,p2.y,p2.facing);
     return {frame:p2.frame,absent:current===null,stale:stockSecondJIntersection(stockSecondJWorldRect(readStockFirstJFrame("ichigo",p1.frame).attack,p1),{left:old.x,right:old.x+old.width,top:old.y,bottom:old.y+old.height})};
    });}finally{pack.dispose();}
   },windows.map(({p1,p2})=>({p1,p2})));
   console.log(JSON.stringify({checks}));assert(checks.some(v=>v.absent&&v.stale),"a stale body would create a false hit");
  }
 }
 await attack("void");await restored();await near();
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>105,"walking preparation");await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.p2.pose==="idle","walk readiness");
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.x-w.f.p1.x<66,"actual walk W+J");await attack("walk");
 await restored();await near();
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x-w.f.p1.x>230,"far reverse");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","far idle");
 await attack("far");await near();
 // Existing shared entry regression expects the real ordinary J1 cue and hit.
 // W+J-only paths do not create those; explicitly verify the preserved J1.
 const begin=(await read()).f.tick;
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","ordinary J1 still available");await p.keyboard.up("Numpad1");
 await wait(w=>w.hitRows.some(r=>r.tick>begin&&r.contacts.some(c=>c.attacker==="p2"&&c.id==="k1"&&c.hpAfter===970)),"ordinary J1 still hits");
 await restored();await near();
}
