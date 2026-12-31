import assert from "node:assert/strict";
export async function practiceItachiBrakeHurt(p){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(fn,what){for(let i=0;i<300;i++){const r=await read();if(fn(r))return r;await p.clock.runFor(10);}throw Error(what+" "+JSON.stringify(await read()));}
 const idle=()=>wait(r=>r.p2.pose==="idle"&&r.p1.pose==="idle"&&!r.freeze,"ready");
 await p.keyboard.down("ArrowLeft");await wait(r=>r.p2.x<=625&&r.p2.facing===-1,"approach");await p.keyboard.up("ArrowLeft");const start=await idle();
 await p.keyboard.down("Numpad2");await wait(r=>r.p2.frame===46&&r.p2.vecY<0,"jump");await p.keyboard.up("Numpad2");
 const apex=await wait(r=>r.p2.frame===51&&r.p2.y<=439&&r.p2.vecY===0,"apex");
 await wait(r=>r.tick>apex.tick&&r.p2.frame===51&&r.p2.y>=545&&r.p2.y<570,"low");
 await p.keyboard.down("Numpad3");await wait(r=>r.p2.itachiDash&&r.p2.frame===25,"L");await p.keyboard.up("Numpad3");
 const from=await wait(r=>r.p2.itachiDash?.frame===30,"approaching original brake");
 await p.keyboard.down("KeyJ");await wait(r=>r.p1.frame===130&&r.p1.active==="attack","Ichigo first J");await p.keyboard.up("KeyJ");
 await p.clock.runFor(1000);
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from.tick);
 const hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1"&&h.target==="p2");
 const geometry=await p.evaluate(async rows=>{
  const {loadOriginalArcadeCandidateDash}=await import(new URL("core/original-arcade-candidate-dash.mjs",location.href));const pack=await loadOriginalArcadeCandidateDash({id:"itachi"});
  const {readStockFirstJFrame}=await import(new URL("core/stock-first-j.mjs",location.href));const {stockSecondJIntersection,stockSecondJWorldRect}=await import(new URL("core/stock-second-j.mjs",location.href));
  try{return rows.map(r=>{const q=pack.body(r.p2),m=readStockFirstJFrame("ichigo",r.p1.frame)?.attack;return q&&m?stockSecondJIntersection(stockSecondJWorldRect(m,r.p1),{left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height}):null;});}finally{pack.dispose();}
 },rows.filter(r=>[131,132].includes(r.p1.frame)).map(r=>({p1:r.p1,p2:r.p2})));
 console.log(JSON.stringify({route:"brake",geometry,start:[start.p1.x,start.p2.x],windows:rows.filter(r=>[131,132].includes(r.p1.frame)).map(r=>[r.tick,r.p1.x,r.p1.y,r.p2.x,r.p2.y,r.p2.frame,r.p2.itachiDash?.phase]),hits}));
 assert.equal(hits.length,1);assert.deepEqual([hits[0].hpBefore,hits[0].hpAfter,hits[0].hurtVelocity.x,hits[0].hurtVelocity.y],[1000,960,3,-3]);
 const hurt=rows.find(r=>r.p2.active==="candidate-hurt");assert.equal(hurt?.p2.frame,968);assert.equal(hurt.p2.itachiAirHurt?.from,"dash");assert.equal(hurt.p2.itachiAirHurt.jumps,0);assert.equal(hurt.p2.itachiAirHurt.airHits,1);
 assert.equal(hurt.p2.itachiDash.phase,"hurt");assert([34,35].includes(hurt.p2.itachiDash.frame));assert.equal(hurt.p2.itachiDash.cross,false);
}
