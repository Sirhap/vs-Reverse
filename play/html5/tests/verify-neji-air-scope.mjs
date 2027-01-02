import assert from "node:assert/strict";
// Final native ordinary #539 permission matrix: controls only; original media
// and each attack's exact PCM/geometry were verified by the individual routes.
export async function verifyNejiAirScope({p,wait,cdp}){
 const K="Numpad2",J="Numpad1",U="Numpad4",L="Numpad3",I="Numpad5",W="ArrowUp",S="ArrowDown",ground=570,upper=493.2;
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),at=async(fn,label,step=2)=>(await wait(w=>fn(w.f),label,step)).f;
 const noDamage=f=>f.p1.hp===1000&&f.p2.hp===1000;
 const idle=(y2=ground)=>at(f=>noDamage(f)&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p1.y===ground&&(y2===null||Math.abs(f.p2.y-y2)<.1)&&!f.freeze,"real Neji idle at "+y2,10);
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),starts=(r,k)=>r.filter((q,i)=>q.p2.active===k&&r[i-1]?.p2.active!==k),state=k=>k===J?"neji-air-j":"neji-air-u";
 const summary=rows=>rows.filter((q,i)=>!i||q.p2.active!==rows[i-1].p2.active||q.p2.frame!==rows[i-1].p2.frame).map(q=>[q.tick,q.p2.active,q.p2.frame,q.p2.y,q.p2.nejiJump?.jumpTimes,q.p2.nejiJump?.airHitTimes]);
 const touch=async(key,active)=>{if(!active)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r?.height);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]});};
 async function point(seat,x,minus,plus){let b=await idle(null),q=b[seat];if(Math.abs(q.x-x)>3){const right=q.x<x,k=right?plus:minus;await down(k);await at(f=>right?f[seat].x>=x-5:f[seat].x<=x+5,"native walk "+seat+" within5 of "+x,Math.abs(q.x-x)>100?10:4);await up(k);b=await idle(null);assert(Math.abs(b[seat].x-x)<9);}}
 async function far(){let b=await idle(null);assert(b.p1.x<b.p2.x);await point("p2",640,"ArrowLeft","ArrowRight");await point("p1",330,"KeyA","KeyD");b=await idle();if(b.p2.facing!==-1){await down("ArrowLeft");await at(f=>f.p2.pose==="walk"&&f.p2.facing===-1,"far Neji faces opponent");await up("ArrowLeft");b=await idle();}assert(b.p2.x-b.p1.x>=290);return b;}
 async function launch(){await down(K);await at(f=>f.p2.frame===50,"native #539 first launch");await up(K);return at(f=>f.p2.frame===50&&f.p2.nejiJump?.airHitTimes===1&&f.p2.y<565,"native air grant");}
 const checkOne=(r,k)=>{assert.equal(starts(r,k).length,1);assert.equal(starts(r,k==="neji-air-j"?"neji-air-u":"neji-air-j").length,0);assert(r.filter(q=>q.p2.active===k).every(q=>{const a=q.p2.nejiAirJ??q.p2.nejiAirU;return a.jumpTimes===0&&a.airHitTimes===0;}));};
 await idle();await far();
 // This UI has no Numpad5 stock Neji binding. Real rejection of supplied
 // super input at full qi is asserted in the separate source test; never
 // count pressing an unbound key as a native action/permission measurement.
 assert(await p.locator('#local-duel-controls [data-key="'+I+'"]').isHidden());
 async function direction(name,dir,key,{other,touchKey=false}={}){
  const b=await idle(),air=await launch(),keys=[dir,key,...(other?[other]:[])];
  if(touchKey){await down(dir);await touch(key,true);}else for(const k of keys)await down(k);
  const kind=state(key),entered=await at(f=>f.p2.active===kind,"native "+name);
  if(touchKey){await touch(key,false);await up(dir);}else for(const k of [...keys].reverse())await up(k);
  const last=await idle(),r=await trace(b.tick);checkOne(r,kind);assert.equal(starts(r,"dash").length,0);assert.equal(starts(r,"candidate-j").length,0);assert(r.every(q=>![12,13].includes(q.p2.actionState)));assert.equal(r.flatMap(q=>q.contacts).length,0);assert.equal(last.p2.frame,1);
  console.log(JSON.stringify({nejiFinalDirection:name,base:b.tick,air:air.tick,entered:[entered.tick,entered.p2.frame],frames:summary(r)}));
 }
 await direction("W+J+U: J priority",W,J,{other:U});await direction("S+J",S,J);await direction("W+U+K: U priority",W,U,{other:K});await direction("S held + real touch U",S,U,{touchKey:true});
 const low=await idle();await down(S);await down(K);await p.clock.runFor(120);await up(K);await up(S);const lower=await idle(),lowRows=await trace(low.tick);assert(lowRows.length&&lowRows.every(q=>q.p2.frame===1&&q.p2.y===ground));console.log(JSON.stringify({nejiFinalBottomDrop:[low.tick,lower.tick]}));
 async function afterDash(key){
  const b=await far();await launch();await at(f=>f.p2.nejiJump?.inAir&&f.p2.y<=475,"high original dash height, retains one jump",4);await down(L);await at(f=>f.p2.active==="dash"&&f.p2.frame===29,"native high F29 dash");await up(L);
  const end=await at(f=>f.p2.nejiJump?.event==="dash-end"&&f.p2.nejiJump.inAir,"native F40 returns to fall");assert.deepEqual([end.p2.nejiJump.jumpTimes,end.p2.nejiJump.airHitTimes],[0,1]);
  await down(key);const entered=await at(f=>f.p2.active===state(key),"unspent original air attack after dash");await up(key);
  const spent=await at(f=>f.p2.nejiJump?.inAir&&f.p2.nejiJump.airHitTimes===0&&f.p2.nejiJump.jumpTimes===0,"real remaining permissions spent");
  await down(key);await down(K);await down(L);await p.clock.runFor(40);await up(L);await up(K);await up(key);
  const landed=await at(f=>f.p2.nejiJump?.phase==="landing"&&f.p2.y===ground&&f.p2.nejiJump.jumpTimes===2&&f.p2.nejiJump.airHitTimes===1,"genuine floor re-arms full budgets");
  const last=await idle(),r=await trace(b.tick);checkOne(r,state(key));assert.equal(starts(r,"dash").length,1);assert.equal(r.flatMap(q=>q.contacts).length,0);
  await far();const nextBase=await idle();await launch();await down(key);const renewed=await at(f=>f.p2.active===state(key),"following real jump renewed attack");await up(key);await idle();checkOne(await trace(nextBase.tick),state(key));
  console.log(JSON.stringify({nejiFinalDashAir:key,after:[end.tick,end.p2.nejiJump],entered:[entered.tick,entered.p2.frame],spent:[spent.tick,spent.p2.nejiJump],landed:[landed.tick,landed.p2.nejiJump],last:last.tick,renewed:[renewed.tick,renewed.p2.frame]}));
 }
 await afterDash(J);await afterDash(U);
 // Reach the source #26 left roof using a physical crossing and walking route;
 // keep both actors on their natural sides and within the camera's view.
 await far();await point("p1",500,"KeyA","KeyD");let b=await idle();
 if(b.p2.x>b.p1.x){await down("ArrowLeft");await down(K);await at(f=>f.p2.x<f.p1.x-65,"native Neji crosses toward left roof",4);await up("ArrowLeft");await up(K);await idle(null);}
 await point("p2",220,"ArrowLeft","ArrowRight");b=await idle(null);assert(b.p2.x<297&&b.p2.x>5);
 if(Math.abs(b.p2.y-upper)>.1){assert.equal(b.p2.y,ground);await down(K);await at(f=>f.p2.pose==="jump"&&f.p2.y<520,"real Neji ascends signed left roof");await up(K);b=await idle(upper);}
 const roof=b;assert(Math.abs(roof.p2.y-upper)<.1&&roof.p2.frame===1);
 await down(S);await down(K);const drop=await at(f=>f.p2.nejiJump?.phase==="drop"&&f.p2.frame===60,"actual Neji roof S+K drop");await up(K);await up(S);assert.deepEqual([drop.p2.nejiJump.jumpTimes,drop.p2.nejiJump.airHitTimes],[0,1]);assert(drop.p2.y>upper);
 await at(f=>f.tick>drop.tick&&f.p2.nejiJump?.phase==="fall"&&f.p2.nejiJump.airHitTimes===1,"actual drop becomes falling air grant");await down(J);const droppedJ=await at(f=>f.p2.active==="neji-air-j","native roof drop to air J");await up(J);assert.deepEqual([droppedJ.p2.nejiAirJ.jumpTimes,droppedJ.p2.nejiAirJ.airHitTimes],[0,0]);
 const landed=await at(f=>f.p2.nejiJump?.phase==="landing"&&f.p2.y===ground&&f.p2.nejiJump.jumpTimes===2&&f.p2.nejiJump.airHitTimes===1,"actual bottom landing re-arms");const end=await idle(),dr=await trace(roof.tick);checkOne(dr,"neji-air-j");assert.equal(dr.flatMap(q=>q.contacts).length,0);
 // Move beyond left roof without crossing the opponent, so the subsequent
 // ordinary jump happens on the bottom and proves a newly issued air U.
 await point("p1",550,"KeyA","KeyD");await point("p2",350,"ArrowLeft","ArrowRight");const newBase=await idle();await launch();await down(U);const renewed=await at(f=>f.p2.active==="neji-air-u"&&f.p2.nejiAirU.from==="jump","new true jump supplies U");await up(U);const final=await idle(),r=await trace(newBase.tick);checkOne(r,"neji-air-u");assert.equal(r.flatMap(q=>q.contacts).length,0);
 console.log(JSON.stringify({nejiFinalRoof:{roof:[roof.tick,roof.p2.x,roof.p2.y],drop:[drop.tick,drop.p2.y,drop.p2.nejiJump],air:[droppedJ.tick,droppedJ.p2.frame],landed:[landed.tick,landed.p2.nejiJump],end:end.tick,renewed:[renewed.tick,renewed.p2.frame],final:final.tick,frames:summary(dr)}}));
}
