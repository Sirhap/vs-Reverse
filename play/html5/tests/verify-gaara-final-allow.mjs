import assert from "node:assert/strict";
// Complete the original #500 air action input/permission equivalence matrix.
// Media of the individually signed J/U was accepted in the dedicated earlier
// real routes; this fixture tests physical input, budgets and no extra action.
export async function verifyGaaraFinalAllow({p,wait,cdp}){
 const K="Numpad2",J="Numpad1",U="Numpad4",L="Numpad3",I="Numpad5",W="ArrowUp",S="ArrowDown";
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),ground=570,upper=493.2;
 const at=async(fn,label,step=2)=>(await wait(w=>fn(w.f),label,step)).f;
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 const noDamage=f=>f.p1.hp===1000&&f.p2.hp===1000;
 const idle=(y2=ground)=>at(f=>noDamage(f)&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p1.y===ground&&(y2===null||Math.abs(f.p2.y-y2)<.1)&&!f.freeze,"actual Gaara idle at "+y2,10);
 const rawTouch=async keys=>{
  if(!keys.length)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const rects=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox()));assert(rects.every(r=>r?.height));
  return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:rects.map((r,i)=>({id:i+1,x:r.x+r.width/2,y:r.y+r.height/2}))});
 };
 async function point(seat,x,minus,plus){
  let b=await idle(null),q=b[seat];if(Math.abs(q.x-x)>3){const right=q.x<x,k=right?plus:minus;await down(k);await at(f=>right?f[seat].x>=x:f[seat].x<=x,"native walk "+seat+" to "+x);await up(k);b=await idle(null);assert(Math.abs(b[seat].x-x)<10);}
 }
 async function launch(){await down(K);await at(f=>f.p2.frame===50,"ordinary #500 F50 launch");await up(K);return at(f=>f.p2.frame===50&&f.p2.gaaraMove?.airHits===1&&f.p2.y<565,"native airborne permission");}
 function summary(rows){return rows.filter((q,i)=>!i||q.p2.active!==rows[i-1].p2.active||q.p2.frame!==rows[i-1].p2.frame).map(q=>[q.tick,q.p2.active,q.p2.frame,q.p2.y,q.p2.gaaraMove?.jumps,q.p2.gaaraMove?.airHits]);}
 const starts=(rows,active)=>rows.filter((q,i)=>q.p2.active===active&&rows[i-1]?.p2.active!==active);
 function noNew(rows,k){assert.equal(starts(rows,k).length,0);}
 async function farRight(){
  let f=await idle(null);
  if(f.p1.x>f.p2.x){await down("KeyA");await down("KeyK");await at(q=>q.p1.x<q.p2.x-70,"native P1 cross left");await up("KeyA");await up("KeyK");f=await idle(null);}
  await point("p2",640,"ArrowLeft","ArrowRight");await point("p1",450,"KeyA","KeyD");
  f=await idle();if(f.p2.facing!==-1){await down("ArrowLeft");await at(q=>q.p2.pose==="walk"&&q.p2.facing===-1,"native left orientation");await up("ArrowLeft");f=await idle();}
  assert(f.p2.x-f.p1.x>150);return f;
 }
 await idle();assert.equal(await p.locator('#local-duel-controls [data-key="'+I+'"]').isHidden(),true);
 await farRight();
 // Charge is ordinary Mode40 recovery, not injected. With full Qi, lack of
 // an action after physical Numpad5 cannot be attributed to insufficient Qi.
 let base=await at(f=>noDamage(f)&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p2.y===ground&&f.p2.qi>=100,"naturally charged airborne I counterexample",10);
 const start=base.tick;const flight=await launch();await down(I);await p.clock.runFor(130);await up(I);
 const stop=await idle(),ir=await trace(start);assert(ir.some(r=>r.p2.frame===50&&r.p2.gaaraMove?.airHits===1));
 assert.equal(ir.flatMap(r=>r.contacts).length,0);assert(ir.every(r=>![12,13].includes(r.p2.actionState)));noNew(ir,"gaara-air-u");noNew(ir,"gaara-air-j");
 assert.equal(stop.p2.qi>=base.p2.qi,true,"no absent-air-super charge may be spent");
 console.log(JSON.stringify({gaaraFinalI:{start,flight:flight.tick,qi:[base.p2.qi,stop.p2.qi],frames:summary(ir)}}));
 async function direction(name,dir,action,{touch=false,priority=false,tryI=false}={}){
  const b=await idle(),air=await launch(),keys=[dir,action,...(priority?[action===J?U:K]:[])];
  if(touch){
   // Gaara does not expose a dedicated directional/guard touch button in
   // this signed training scope. Hold the real hardware modifier and touch
   // the visible U control; do not reveal/inject a hidden UI affordance.
   assert.equal(await p.locator('#local-duel-controls [data-key="'+dir+'"]').isHidden(),true);
   await down(dir);await rawTouch([action]);
  }else for(const k of keys)await down(k);
  const kind=action===J?"gaara-air-j":"gaara-air-u",other=action===J?"gaara-air-u":"gaara-air-j";
  const entered=await at(f=>f.p2.active===kind,"actual "+name+" ordinary air action");
  if(touch){await rawTouch([]);await up(dir);}else for(const k of [...keys].reverse())await up(k);
  if(tryI){
   const grant=await at(f=>f.p2.active==="gaara-air-j"&&f.p2.frame===87&&f.p2.gaaraAirJ?.skillGrant,"F87 only authorizes U");
   await down(I);await at(f=>f.tick>grant.tick&&f.p2.active==="gaara-air-j"&&f.p2.frame>=88,"I cannot consume native U-only grant");await up(I);
  }
  const last=await idle(),rows=await trace(b.tick),moves=rows.filter(q=>q.p2.active===kind);
  assert.equal(starts(rows,kind).length,1);noNew(rows,other);noNew(rows,"candidate-j");noNew(rows,"dash");assert.equal(rows.flatMap(q=>q.contacts).length,0);
  assert(moves.every(q=>(q.p2.gaaraAirJ??q.p2.gaaraAirU).jumpTimes===0&&(q.p2.gaaraAirJ??q.p2.gaaraAirU).airHitTimes===0));
  assert(rows.every(q=>![12,13].includes(q.p2.actionState)));assert.equal(last.p2.frame,1);
  console.log(JSON.stringify({gaaraFinalDirection:name,base:b.tick,air:air.tick,entered:[entered.tick,entered.p2.frame],frames:summary(rows)}));
 }
 await direction("W+J+U: J precedence",W,J,{priority:true,tryI:true});
 await direction("S+J: original air J",S,J);
 await direction("W+U+K: U precedence",W,U,{priority:true});
 await direction("S held key + real touch U",S,U,{touch:true});
 // Ground lower floor has no drop. The physical S+K is not a third jump.
 base=await idle();await down(S);await down(K);await p.clock.runFor(120);await up(K);await up(S);
 const lower=await idle(),low=await trace(base.tick);assert(low.every(q=>q.p2.frame===1&&q.p2.y===ground));console.log(JSON.stringify({gaaraFinalBottomDrop:{start:base.tick,end:lower.tick}}));
 // Authenticate actual platform from ordinary visible K, not an injected
 // platform y/counter. Cross P1 naturally before walking to x220.
 let b=await idle(null);
 if(b.p2.x>b.p1.x){await down("ArrowLeft");await down(K);await at(f=>f.p2.x<f.p1.x-65,"native P2 cross to left platform");await up("ArrowLeft");await up(K);await idle(null);}
 await point("p2",220,"ArrowLeft","ArrowRight");b=await idle(null);
 assert(b.p2.x<297&&b.p2.x>5);
 if(Math.abs(b.p2.y-upper)>.1){assert.equal(b.p2.y,ground);await down(K);await at(f=>f.p2.pose==="jump"&&f.p2.y<520,"real ascent above original upper platform");await up(K);b=await idle(upper);}
 assert(Math.abs(b.p2.y-upper)<.1&&b.p2.frame===1);
 const old=b.tick;
 await down(S);await down(K);const drop=await at(f=>f.p2.gaaraMove?.phase==="drop"&&f.p2.frame===60,"real source S+K on platform");
 await up(K);await up(S);assert.deepEqual([drop.p2.gaaraMove.jumps,drop.p2.gaaraMove.airHits],[0,1]);assert(drop.p2.y>upper);
 await at(f=>f.tick>drop.tick&&f.p2.gaaraMove?.phase==="fall"&&f.p2.gaaraMove.airHits===1,"genuine drop retains unspent air attack");
 await down(J);const droppedJ=await at(f=>f.p2.active==="gaara-air-j","native drop→air J");await up(J);assert.equal(droppedJ.p2.gaaraAirJ.jumpTimes,0);assert.equal(droppedJ.p2.gaaraAirJ.airHitTimes,0);
 const landed=await at(f=>f.p2.gaaraMove?.phase==="landing"&&f.p2.y===ground&&f.p2.gaaraMove.jumps===2&&f.p2.gaaraMove.airHits===1,"actual bottom landing replenishes both original budgets");
 const end=await idle(),dr=await trace(old);assert.equal(starts(dr,"gaara-air-j").length,1);assert.equal(dr.flatMap(q=>q.contacts).length,0);
 // After actual landing the next jump may spend its newly issued air strike.
 // Move clear of platform first so the regular runner can resume at bottom.
 b=await idle();if(b.p2.x<b.p1.x){await down("ArrowRight");await down(K);await at(f=>f.p2.x>f.p1.x+65,"native P2 crosses back from platform side");await up("ArrowRight");await up(K);await idle(null);}
 await point("p2",640,"ArrowLeft","ArrowRight");const newBase=await idle();await launch();await down(U);
 const next=await at(f=>f.p2.active==="gaara-air-u"&&f.p2.gaaraAirU.from==="jump","new real jump re-arms one free U");await up(U);
 const final=await idle(),lastRows=await trace(newBase.tick);assert.equal(starts(lastRows,"gaara-air-u").length,1);assert.equal(lastRows.flatMap(q=>q.contacts).length,0);
 console.log(JSON.stringify({gaaraFinalPlatform:{on:old,y:upper,drop:[drop.tick,drop.p2.y],droppedJ:[droppedJ.tick,droppedJ.p2.frame],landing:[landed.tick,landed.p2.y,landed.p2.gaaraMove],end:end.tick,renewed:[next.tick,next.p2.frame],final:final.tick,frames:summary(dr)}}));
}
