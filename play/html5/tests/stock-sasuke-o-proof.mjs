import assert from "node:assert/strict";
export async function proveSasukeAssist(p,c,read,wait,{guardFrame=783,guardActive="guard",observe=()=>sasukeObserved}={}){
 const cdp=await c.newCDPSession(p),button=p.locator('#local-duel-controls [data-key="Numpad6"]');
 assert(await button.isVisible());
 const ready=w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300&&w.f.p2.fzqi>=100;
 async function close(){
  await wait(ready,"full native training values");
  if((await read()).f.p1.y!==570){const k=(await read()).f.p1.x<500?"d":"a";await p.keyboard.down(k);await wait(w=>w.f.p1.y===570,"true roof descent");await p.keyboard.up(k);await wait(ready,"ground rest");}
  const f=(await read()).f,k=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";
  if(Math.abs(f.p2.x-f.p1.x)>34){await p.keyboard.down(k);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=30,"approach");await p.keyboard.up(k);await wait(ready,"close rest");}
 }
 for(const route of ["stand","guard","walk"]){
  const guard=route==="guard",walk=route==="walk";await close();
  if(guard){await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active===guardActive&&w.f.p2.frame===guardFrame,"source warm guard");}
  const walkingKey=(await read()).f.p2.x>(await read()).f.p1.x?"ArrowLeft":"ArrowRight";
  if(walk){await p.keyboard.down(walkingKey);await wait(w=>w.f.p2.pose==="walk","native moving state0");}
  const from=(await read()).f.tick;
  if(guard){const r=await button.boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]});}
  else await p.keyboard.down("Numpad6");
  const joined=await wait(w=>w.f.garra?.frame>=2&&w.f.garra.frame<84,"native assist O");
  if(guard){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.keyboard.up("ArrowDown");}
  else await p.keyboard.up("Numpad6");
  if(walk)await p.keyboard.up(walkingKey);
  assert.equal(joined.f.p2.qi,300);
  await wait(w=>w.f.p1.hp===950,"true original detached assist contact");
  await wait(w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.fzqi>=100,"native assist exit");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from),events=rows.flatMap(r=>r.garra?.events??[]);
  const summon=events.find(e=>e.type==="garra-summon");assert(summon&&events.some(e=>e.type==="garra-detach"));assert.equal(summon.fzqiBefore,100);assert.equal(summon.fzqiAfter,0);assert(!rows.some(r=>r.p2.burst||r.p2.narutoReplacement));
  const hit=rows.flatMap(r=>r.contacts??[]).find(h=>h.attacker==="garra");assert(hit&&hit.hpAfter===950&&hit.sourceFrame===7);
  console.log(JSON.stringify({route,guard,qi:joined.f.p2.qi,fzqi:[summon.fzqiBefore,summon.fzqiAfter],hit:[hit.sourceFrame,hit.hpBefore,hit.hpAfter],events:[...new Set(events.map(e=>e.type))]}));
 }
 const proof=await p.evaluate(observe);
 assert(proof.garraActor>0&&proof.garraChild>0);for(const n of [11520,4130,8992,13248])assert(proof.sounds.includes(n));
 console.log(JSON.stringify({proof:{actor:proof.garraActor,child:proof.garraChild,pcm:proof.sounds}}));
}

export async function proveSasukeReplacement(p,c,read,wait,{observe=()=>sasukeObserved,reverse=process.env.BVN_SASUKE_REVERSED==="1"}={}){
 const cdp=await c.newCDPSession(p),button=p.locator('#local-duel-controls [data-key="Numpad6"]'),touch=reverse;
 assert(await button.isVisible());
 const dir=touch?1:-1;
 if(touch){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<80,"center crossing");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","center rest");await p.keyboard.down("d");await p.keyboard.down("k");await wait(w=>w.f.p1.x>w.f.p2.x+50,"physical reverse crossing");await p.keyboard.up("d");await p.keyboard.up("k");await wait(w=>w.f.p1.pose==="idle"&&w.f.p1.y===570&&w.f.p2.facing===1,"reverse warm ground");}
 const toward=touch?"ArrowRight":"ArrowLeft";await p.keyboard.down(toward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<34,"near native J");await p.keyboard.up(toward);
 if(touch){await p.keyboard.down("a");await wait(w=>w.f.p1.facing===-1,"reverse J facing");await p.keyboard.up("a");}
 await wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300&&w.f.p2.energy===100,"full native values");
 const from=(await read()).f.tick;await p.keyboard.down("j");const hurt=await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"real source Ichigo J hurt");await p.keyboard.up("j");
 if(touch){const r=await button.boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:8,x:r.x+r.width/2,y:r.y+r.height/2}]});}else await p.keyboard.down("Numpad6");
 const first=await wait(w=>w.f.p2.narutoReplacement?.hold>0,"native Naruto substitute");
 if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad6");
 let rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from),start=rows.find(r=>r.p2.narutoReplacement);
 const r=start.p2.narutoReplacement;assert.equal(start.p2.qi,200);assert.equal(start.p2.energy,0);assert.equal(start.p2.fzqi,100);assert.equal(start.p2.hp,960);assert.equal(r.energyCooldown,23);
 assert(Math.abs(start.p2.x-r.x-125*dir)<1e-9,"native replacement displacement");assert.equal(start.p2.facing,-dir);assert.equal(start.p2.frame,1);assert.equal(r.hold,61);assert.equal(r.resumeFrames,30);assert.equal(r.allowBeHit,true);assert(!start.p2.steelBody);
 await wait(w=>w.f.p2.narutoReplacement?.hold===0,"native effect release");
 // The literal original immediate renderAnimate has already cleared
 // _justHurtResume; the remaining 30-callback timer is NOT invincibility.
 const approach=touch?"d":"a";await p.keyboard.down(approach);await wait(w=>Math.abs(w.f.p1.x-w.f.p2.x)<38&&w.f.p1.pose==="walk","crossed target again");await p.keyboard.up(approach);
 await wait(w=>w.f.p1.pose==="idle","second real J ready");await p.keyboard.down("j");
 const second=await wait(w=>w.f.p2.hp===920&&w.f.p2.active==="candidate-hurt","real post-replacement J while timer active");await p.keyboard.up("j");
 assert(second.f.p2.narutoReplacement?.resumeFrames>0,"source timer still active at real second hit");
 await wait(w=>!w.f.p2.narutoReplacement&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.hp===1000,"native timer and training restoration");
 rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);const hold=rows.filter(r=>r.p2.narutoReplacement?.hold>0);
 assert.equal(hold.length,61);assert.equal(new Set(hold.map(x=>x.world)).size,1);assert(hold.every(x=>x.p1.x===start.p1.x&&x.p1.frame===start.p1.frame&&x.p2.narutoReplacement.resumeFrames===30));
 assert(!rows.some(x=>x.p2.burst||x.garra?.events?.some(e=>e.type==="garra-summon")||x.contacts?.some(h=>h.attacker==="p2")));
 assert(rows.some(x=>x.p2.narutoReplacement?.secondAge===0));
 const proof=await p.evaluate(observe);assert(proof.replacementPaint>0);assert.equal(proof.sounds.filter(n=>n===8992).length,1);assert(!proof.sounds.includes(21572)&&!proof.sounds.includes(31505));
 console.log(JSON.stringify({touch,hurt:hurt.f.p2.hp,old:[r.x,r.y],new:[start.p2.x,start.p2.y],face:start.p2.facing,qi:start.p2.qi,energy:start.p2.energy,hold:hold.length,second:[second.f.p2.hp,second.f.p2.narutoReplacement.resumeFrames],paint:proof.replacementPaint,pcm:proof.sounds}));
}

export async function proveSasukeReplacementBounds(p,read,wait){
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>=990,"native right wall");await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.x===990,"wall idle");
 await p.keyboard.down("d");await wait(w=>w.f.p2.x-w.f.p1.x<30,"real J range");await p.keyboard.up("d");await wait(w=>w.f.p1.pose==="idle","P1 warm");
 const energy=[];
 for(let i=0;i<4;i++){
  await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad3");const w=await wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame===33,"ordinary dash debit");
  energy.push(w.f.p2.energy);await p.keyboard.up("Numpad3");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"dash idle");
 }
 assert.deepEqual(energy,[80,60,40,20]);
 async function denied(kind){
  const from=(await read()).f.tick;await p.keyboard.down("j");const h=await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"ordinary native J");await p.keyboard.up("j");
  assert(kind==="energy"?h.f.p2.energy<50&&h.f.p2.qi>=100:h.f.p2.qi<100&&h.f.p2.energy>=50);
  await p.keyboard.down("Numpad6");await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.tick>=h.f.tick+18,"native hurt O denial after live held steps");await p.keyboard.up("Numpad6");await wait(w=>w.f.p2.pose==="idle","native hurt restore without substitution");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);
  assert(rows.some(r=>r.contacts?.some(v=>v.target==="p2"&&v.hpAfter===960)));assert(!rows.some(r=>r.p2.narutoReplacement||r.p2.burst||r.garra?.events?.some(e=>e.type==="garra-summon")));
  console.log(JSON.stringify({kind,qi:h.f.p2.qi,energy:h.f.p2.energy,hp:h.f.p2.hp,denied:true}));
 }
 await denied("energy");
 await wait(w=>w.f.p2.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300&&w.f.p2.energy>=100,"natural full values");
 // Face away from the adjacent rival and use the native guard S+I grant.
 await p.keyboard.down("ArrowRight");await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard"&&w.f.p2.frame===783&&w.f.p2.facing===1,"true rear guard");
 await p.keyboard.up("ArrowRight");await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.active==="sasuke-super"&&w.f.p2.qi===0,"true super pays all Qi");await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.p2.active==="move"&&w.f.p2.frame===1&&w.f.p2.qi<100&&w.f.p1.pose==="idle","real S+I miss restores only action");
 await denied("qi");
 const proof=await p.evaluate(()=>sasukeObserved);
 assert(!proof.replacementPaint&&!proof.sounds.includes(8992),"invalid O emitted replacement media");
}

export async function proveSasukeAssistHeld(p,read,wait,{requireContact=false,startFrame=164}={}){
 const before=await read();assert.equal(before.f.p2.fzqi,100);
 // Start the original ordinary J well outside range, then HOLD O while it is illegal.
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.frame>=startFrame,"native original J");await p.keyboard.up("Numpad1");
 // Exact original input is special(inputType,0), so never release across the transition.
 const from=(await read()).f.tick;await p.keyboard.down("Numpad6");
 const launch=await wait(w=>w.f.garra?.frame>=2&&w.f.garra.frame<84,"still-held O summons on eligible ground state");
 await p.keyboard.up("Numpad6");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);
 const i=rows.findIndex(r=>r.garra?.events?.some(e=>e.type==="garra-summon"));assert(i>0);
 const prior=rows[i-1],spawn=rows[i];assert.equal(prior.p2.actionState,0);assert.equal(prior.p2.active,"move");assert.equal(spawn.p2.fzqi,0);assert(rows.slice(0,i).some(r=>r.p2.active==="candidate-j"));assert(!rows.some(r=>r.p2.narutoReplacement));
 await wait(w=>w.f.garra?.frame==null||w.f.garra.frame>=84,"held O native assist exit");
 if(requireContact){const completed=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from),hits=completed.flatMap(r=>r.contacts??[]);assert(!hits.some(h=>h.attacker==="p2"));assert(hits.some(h=>h.attacker==="garra"&&h.sourceFrame===7&&h.hitType===5&&h.hpBefore===1000&&h.hpAfter===950));}
 console.log(JSON.stringify({attackFrame:rows[0].p2.frame,prior:prior.p2.frame,state:prior.p2.actionState,fzqi:spawn.p2.fzqi,launch:launch.f.garra.frame}));
}
