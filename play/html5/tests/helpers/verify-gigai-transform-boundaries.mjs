import assert from "node:assert/strict";
export async function verifyGigaiTransformBoundaries({p,c,until,down,up,touchCombat}){
 const wait=(fn,label,step=4)=>until(fn,label,{step,n:1600}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.pose==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;let before=[];
 async function keys(next){
  if(cdp){if(before.length&&next.some((k,i)=>!!before[i]&&before[i]!==k)){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
   const boxes=await Promise.all(next.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:next.length?"touchStart":"touchEnd",touchPoints:boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1}))});}
  else{for(const k of before.filter(k=>!next.includes(k)).reverse())await up(k);for(const k of next.filter(k=>!before.includes(k)))await down(k);}
  before=next;
 }
 async function ready(){return (await wait(w=>idle(w)&&w.g.r.restore.seats.p1.qi===300,"actual full-Qi base form")).g.r;}
 async function reject(label,combo){
  const stamp=(await rows()).at(-1).world;await keys(combo);
  const r=(await wait(w=>w.g.r.held.j&&w.g.r.held.k,label+" actual J+K held",2)).g.r;assert(r.p1.actorSymbol===499&&r.restore.seats.p1.qi===300);await keys([]);await ready();
  const trace=(await rows()).filter(w=>w.world>stamp);assert(!trace.some(w=>w.p1.actorSymbol===952||w.events.some(e=>e.type==="wankai-request")));
  console.log(JSON.stringify({rejected:label,mode:r.p1Mode,frame:r.p1.frame,qi:r.restore.seats.p1.qi}));
 }
 await ready();await keys(["s"]);await wait(w=>w.g.r.p1Mode==="guard"&&w.g.r.p1.frame===833&&w.g.r.p1.defenseActive,"real warm guard");
 await reject("directional guard J+K",["s","j","k"]);
 await keys(["k"]);await wait(w=>w.g.r.p1Mode==="jump"&&w.g.r.p1.y<530,"actual airborne actor");await keys([]);await reject("airborne J+K",["j","k"]);
 await ready();await keys(["a","l"]);await wait(w=>w.g.r.p1Mode==="dash"&&w.g.r.p1.frame>=29&&w.g.r.p1.frame<38,"actual source dash",2);await keys([]);await reject("dash J+K",["j","k"]);
 // The original early J1 asks for a label that #499 does not have.
 await ready();await keys(["j"]);await wait(w=>w.g.r.p1Mode==="j1"&&[149,150].includes(w.g.r.p1.frame),"genuine early J1",2);
 await reject("early directional missing WanKaiW",["j","k","w"]);
 // Valid neutral from a real settled base stance still succeeds after all rejected chords.
 await ready();const stamp=(await rows()).at(-1).world;await keys(["j","k"]);await wait(w=>w.g.r.p1Mode==="wankai","valid neutral Wankai",2);await keys([]);
 await wait(w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p1.actorSymbol===952,"actual original form handoff and opening",15);
 const r=(await rows()).filter(w=>w.world>stamp),events=r.flatMap(w=>w.events);const req=events.filter(e=>e.type==="wankai-request");
 assert.equal(req.length,1);assert(req[0].grantFrame===1&&req[0].qiBefore===300&&req[0].qiAfter===0);
 assert(r.some(w=>w.p1.frame===1096&&w.p1.actorSymbol===499)&&r.some(w=>w.p1.actorSymbol===952&&w.p1Mode==="shikai"));
 console.log(JSON.stringify({validAfterNegatives:true,originalHandoff:[499,952],qi:[300,0]}));
}
