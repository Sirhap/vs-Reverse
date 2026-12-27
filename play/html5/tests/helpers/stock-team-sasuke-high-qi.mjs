import assert from "node:assert/strict";
export async function playSasukeHighQi({p,initial,readFight,pulse}){
 let b=initial;const hp=b.p1.hp,qi=b.p2.qi,round=b.round,startTick=b.worldTick,victim=b.p1.id;
 assert(b.p2.id==="sasuke"&&qi>=100&&qi<300&&hp>300);
 const upper=process.env.BVN_TEAM_HIGH_WI==="1";
 let cast=null,castQi=null,heldClock=null,heldXY=null,heldTick=null,heldTimeFrame=null,freezeSamples=0,flightCapture=false;const frames=new Set();
 // Real aerial movement before the neutral grant gets Lee into the original
 // W+I range, instead of inviting the much longer-range I beforehand.
 if(upper)for(let t=0;t<350&&b.phase==="active"&&b.p2.active!=="sasuke-bisha";t++){
  const dx=b.p2.x-b.p1.x;
  if(Math.abs(dx)<=72&&b.p1.y===570&&b.p1.frame===1)break;
  const go=Math.abs(dx)>67,dir=dx>0?"KeyD":"KeyA";
  if(go)await p.keyboard.down(dir);
  if(go&&b.p1.y===570&&b.p1.frame<40){await p.keyboard.down("KeyK");await p.clock.runFor(20);await p.keyboard.up("KeyK");}
  else await p.clock.runFor(20);
  if(go)await p.keyboard.up(dir);
  b=await readFight();
 }
 for(let i=0;i<350&&b.phase==="active";i++){
  if(!cast&&b.p2.active==="sasuke-bisha"){cast=b.p2.frame<611?"I":"W+I";
   castQi=qi+b.rows.filter(r=>r.round===round&&r.tick>startTick&&r.contact.hitType!==9).reduce((n,r)=>n+r.contact.rawDamage*(r.contact.attacker==="p2"?.17:.08),0)-100;
   assert(Math.abs(b.p2.qi-castQi)<1e-7);}
  if(cast&&!b.mapVisible){
   if(heldTick===null){heldClock=b.clock.displayTime;heldXY=[b.p1.x,b.p1.y];heldTick=b.worldTick;heldTimeFrame=b.clock.renderTimeFrame;
    if(process.env.BVN_TEAM_HIGH_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_HIGH_CAPTURE.replace(/\.png$/,"-cast.png")});}
   assert.equal(b.clock.displayTime,heldClock);assert.deepEqual([b.p1.x,b.p1.y],heldXY);assert.equal(b.worldTick,heldTick);assert.equal(b.clock.renderTimeFrame,heldTimeFrame);freezeSamples++;
  }
  if(b.p1.active==="zhao3-fly"){frames.add(b.p1.frame);
   if(!flightCapture&&b.p1.frame===(victim==="lee"?1000:1048)&&process.env.BVN_TEAM_HIGH_CAPTURE){flightCapture=true;await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_HIGH_CAPTURE.replace(/\.png$/,"-fly.png")});}}
  const hits=b.rows.filter(r=>r.round===round&&r.tick>startTick&&r.contact.hitType===9&&r.contact.attacker==="p2");
  if(hits.length&&b.p1.active==="move"&&b.p2.active==="move"){
   const h=hits[0].contact;
   assert.equal(hits.length,1);assert.equal(h.rawDamage,cast==="I"?300:250);if(upper)assert.equal(cast,"W+I",JSON.stringify({initial:[initial.p1,initial.p2],draws:b.cpuSamples.filter(s=>["bisha","bishaUp"].includes(s.boundary)).slice(-3)}));
   const ordinaryBefore=b.rows.filter(r=>r.round===round&&r.tick>startTick&&r.contact.target==="p1"&&r.contact.hitType!==9).reduce((n,r)=>n+r.contact.rawDamage,0);
   assert.equal(b.p1.hp,hp-ordinaryBefore-h.rawDamage);assert(Math.abs(b.p2.qi-castQi)<1e-7);
   assert((victim==="lee"?[987,1000,1005,1015,1024,1033,1037]:[1035,1048,1053,1063,1072,1081,1088]).every(f=>frames.has(f)));
   const decisions=b.cpuSamples.filter(s=>["bisha","bishaUp"].includes(s.boundary));
   assert(decisions.some(s=>s.nextDecision?.super&&s.draws.some(d=>d.id===(cast==="I"?"bisha":"bishaUp")&&d.threshold===2&&d.passed)));
   const sounds=b.events.filter(e=>["team-sasuke-bisha-source","team-"+victim+"-bisha-floor","team-"+victim+"-bisha-voice"].includes(e.type));
   assert(sounds.some(e=>e.type==="team-"+victim+"-bisha-voice"&&e.samples===(victim==="lee"?12744:18432)));assert.deepEqual(sounds.filter(e=>e.type==="team-"+victim+"-bisha-floor").map(e=>e.source),[543,261]);
   assert(heldTick!==null&&freezeSamples>=12);
   if(process.env.BVN_TEAM_HIGH_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_HIGH_CAPTURE});
   return {cast,castQi,hit:h,heldClock,heldTick,freezeSamples,frames:[...frames],sounds,painted:b.painted,p1:b.p1,p2:b.p2};
  }
  if(!cast&&b.p1.active==="move"&&Math.abs(b.p1.x-b.p2.x)>32){
   const dx=b.p2.x-b.p1.x;
   await pulse(dx>0?"KeyD":"KeyA",Math.min(70,Math.max(22,(Math.abs(dx)-28)*2)));
  }else await p.clock.runFor(16);
  b=await readFight();
  if(i%50===0)console.error("Mode12 Sasuke high qi",i,b.phase,b.p2.frame,b.p2.qi,b.p1.hp,b.clock.displayTime,cast);
 }
 throw Error("original high Qi cast and complete Lee recovery "+JSON.stringify({phase:b.phase,p1:b.p1,p2:b.p2,cast,frames:[...frames]}));
}

// After the authentic super and Lee's get-up, continue the same real
// fighters until the original time-over. No rematch, HP writes or RNG tape.
export async function finishHighQiSeries({p,readFight,pulse,fightWait,wait,tap}){
 let b=await readFight();const hits=new Map();
 for(let i=0;i<1100&&b.phase==="active";i++){
  const dx=b.p2.x-b.p1.x,go=dx>0?"KeyD":"KeyA",back=dx>0?"KeyA":"KeyD";
  if(b.p1.hp>b.p2.hp){
   if(Math.abs(dx)<180&&(dx>0?b.p1.x<165:b.p1.x>850)){
    await p.keyboard.down(go);await p.keyboard.down("KeyK");await p.clock.runFor(45);await p.keyboard.up("KeyK");await p.clock.runFor(600);await p.keyboard.up(go);
   }else if(Math.abs(dx)<195)await pulse(back,325);else await p.clock.runFor(450);
  }else if(b.p1.active!=="move")await p.clock.runFor(32);
  else if(Math.abs(dx)>33)await pulse(go,Math.min(110,Math.max(28,(Math.abs(dx)-22)*2.5)));
  else if(b.p2.active==="candidate-hurt")await p.clock.runFor(35);else await pulse("KeyJ",75);
  b=await readFight();for(const row of b.rows)if(row.round===4)hits.set(row.tick+":"+row.contact.attacker,row.contact);
  if(i%100===0)console.error("Mode12 high-Qi fourth entire round",i,b.p1.hp,b.p2.hp,b.p2.qi,b.clock.displayTime,b.phase);
 }
 const outcome=b.events.filter(e=>e.type==="team-round-outcome").at(-1);
 assert(b.phase==="settlement"&&outcome?.sourceOwned&&outcome.winner===1&&outcome.cause==="time-over"&&outcome.raw.gameTime===0,
    JSON.stringify({phase:b.phase,p1:b.p1,p2:b.p2,clock:b.clock,round:b.round,contacts:[...hits.values()].length}));
 assert([...hits.values()].some(h=>h.attacker==="p2"&&h.hitType===9));
 assert([...hits.values()].filter(h=>h.attacker==="p1"&&h.sourceFrame===150&&h.rawDamage===20).length>=13);
 const end=await fightWait(v=>v?.phase==="return-select"&&v.seriesExit,"original high-Qi fourth-round series exit");
 const exit=end.events.find(e=>e.type==="team-series-exit");assert(exit?.owned&&exit.winnerTeam===1);
 assert.deepEqual(exit.wins,[3,1]);assert.deepEqual(exit.finalActive,["p1_lee","p2_sasuke"]);
 assert.deepEqual(exit.retiredKeys,["p1_naruto","p2_ichigo","p2_naruto"]);
 const selector=await wait(w=>w.s?.mode===12&&w.s.stage==="fighter"&&w.s.inputReady,"clean new selector after genuine high-Qi series");
 assert(end.events.some(e=>e.type==="team-selector-return"&&e.returned&&e.oldMediaReleased));
 await tap(40,125);await wait(w=>w.s?.seats?.[0]?.teamPicks.length===1,"new select accepted");
 return {outcome,exit,selectorGeneration:selector.s.generation,painted:end.painted,hits:[...hits.values()].map(h=>[h.attacker,h.sourceFrame,h.hpAfter])};
}

// Choose a different real fourth-round outcome. The source game must keep the
// winning Sasuke and introduce only the last P1 Renji, not start a new match.
export async function reachFinalRenji({p,readFight,pulse,fightWait}){
 let b=await readFight();
 assert(b.round===4&&b.p1.hp<b.p2.hp);
 for(let i=0;i<350&&b.phase==="active";i++){
  const dx=b.p2.x-b.p1.x,go=dx>0?"KeyD":"KeyA",back=dx>0?"KeyA":"KeyD";
  if(b.p1.active!=="move")await p.clock.runFor(32);
  else if(Math.abs(dx)<180&&(dx>0?b.p1.x<165:b.p1.x>850)){
   await p.keyboard.down(go);await p.keyboard.down("KeyK");await p.clock.runFor(45);await p.keyboard.up("KeyK");await p.clock.runFor(600);await p.keyboard.up(go);
  }else if(Math.abs(dx)<195)await pulse(back,325);else await p.clock.runFor(450);
  b=await readFight();
 }
 const outcome=b.events.filter(e=>e.type==="team-round-outcome").at(-1);
 assert(b.phase==="settlement"&&outcome?.sourceOwned&&outcome.winner===2&&outcome.cause==="time-over"&&outcome.raw.gameTime===0,
   JSON.stringify({phase:b.phase,clock:b.clock,p1:b.p1,p2:b.p2}));
 b=await fightWait(v=>v?.round===5&&v.phase==="active","source Sasuke victory and retained actor with final Renji");
 const swap=b.swap;
 assert(swap.actualSwap&&swap.retainedIdentity&&swap.swaps.length===1&&swap.swaps[0].removed==="lee"&&swap.swaps[0].added==="renji"&&swap.swaps[0].seat===1);
 assert.deepEqual(swap.retiredKeys,["p1_naruto","p2_ichigo","p2_naruto","p1_lee"]);assert.deepEqual(swap.activeKeys,["p1_renji","p2_sasuke"]);
 assert.equal(b.p1.hp,500);assert.equal(b.p1.qi,0);assert.equal(swap.swaps[0].inheritance,"new-fighter-own-qi");
 assert.equal(b.p2.hp,Math.min(500,outcome.raw.frames[1].hp+25));assert.equal(b.p2.qi,outcome.raw.frames[1].qi);
 assert.deepEqual(b.roster.wins,[2,2]);
 const pose=b.events.filter(e=>e.type==="team-candidate-victory-frame");
 assert(pose.some(e=>e.id==="sasuke"&&e.seat===2&&e.frame===972&&e.samples===87552));
 assert(pose.some(e=>e.frame===991));
 assert.deepEqual(b.events.filter(e=>e.type==="team-intro-idle").map(e=>[e.seat,e.id,e.sourceFrame]),[[1,"naruto",1179],[2,"ichigo",922],[1,"lee",1139],[2,"naruto",1179],[2,"sasuke",950],[1,"renji",1186]]);
 const start={p1:b.p1,p2:b.p2,swap},hits=new Map();
 for(let i=0;i<500&&b.phase==="active";i++){
  const dx=b.p2.x-b.p1.x,p1Hit=[...hits.values()].some(h=>h.attacker==="p1"),p2Hit=[...hits.values()].some(h=>h.attacker==="p2");
  if(p1Hit&&p2Hit&&b.cpu.bodyPushCount>0)break;
  if(b.p1.active!=="move")await p.clock.runFor(33);
  else if(Math.abs(dx)>55)await pulse(dx>0?"KeyD":"KeyA",Math.min(100,Math.max(33,(Math.abs(dx)-40)*3)));
  else if(!p1Hit&&(!p2Hit||b.p2.active==="move"))await pulse("KeyJ",150);
  else if(!b.cpu.bodyPushCount&&Math.abs(dx)>25)await pulse(dx>0?"KeyD":"KeyA",65);else await p.clock.runFor(40);
  b=await readFight();for(const row of b.rows)if(row.round===5)hits.set(row.tick+":"+row.contact.attacker,row.contact);
 }
 assert(b.phase==="active"&&b.cpu.bodyPushCount>0);
 assert([...hits.values()].some(h=>h.attacker==="p1"&&[135,136].includes(h.sourceFrame)&&h.rawDamage===20&&h.hitType===1));
 assert([...hits.values()].some(h=>h.attacker==="p2"&&[167,168,169].includes(h.sourceFrame)&&h.rawDamage===20&&h.hitType===2));
 const audio=await p.evaluate(()=>window.teamSelectionMedia.samples);
 assert(audio.includes(87552)&&audio.includes(8064)&&audio.includes(11520));
 return {outcome,start,pose:pose.map(e=>[e.frame,e.samples]),hits:[...hits.values()].map(h=>[h.attacker,h.sourceFrame,h.hpAfter]),p1:b.p1,p2:b.p2,body:b.cpu.bodyPushCount,painted:b.painted};
}

export async function finishFinalRenji({p,readFight,pulse,fightWait,wait,tap,winner}){
 let b=await readFight();assert(b.round===5&&b.p1.id==="renji"&&b.p2.id==="sasuke");
 let hits=new Map();
 for(let i=0;i<850&&b.phase==="active";i++){
  const dx=b.p2.x-b.p1.x,go=dx>0?"KeyD":"KeyA",back=dx>0?"KeyA":"KeyD";
  const intendedLead=winner===1?b.p1.hp>b.p2.hp:b.p2.hp>b.p1.hp;
  if(b.p1.active!=="move")await p.clock.runFor(32);
  else if(intendedLead){
   if(Math.abs(dx)<180&&(dx>0?b.p1.x<165:b.p1.x>850)){
    await p.keyboard.down(go);await p.keyboard.down("KeyK");await p.clock.runFor(45);await p.keyboard.up("KeyK");await p.clock.runFor(600);await p.keyboard.up(go);
   }else if(Math.abs(dx)<195)await pulse(back,325);else await p.clock.runFor(450);
  }else if(Math.abs(dx)>(winner===1?45:50))await pulse(go,Math.min(100,Math.max(30,(Math.abs(dx)-36)*3)));
  else if(winner===1&&b.p2.active!=="candidate-hurt")await pulse("KeyJ",85);else await p.clock.runFor(33);
  b=await readFight();for(const row of b.rows)if(row.round===5)hits.set(row.tick+":"+row.contact.attacker,row.contact);
 }
 const outcome=b.events.filter(e=>e.type==="team-round-outcome").at(-1);
 assert(b.phase==="settlement"&&outcome?.sourceOwned&&outcome.winner===winner&&outcome.cause==="time-over"&&outcome.raw.gameTime===0,
   JSON.stringify({phase:b.phase,p1:b.p1,p2:b.p2,clock:b.clock,round:b.round}));
 const end=await fightWait(v=>v?.phase==="return-select"&&v.seriesExit,"source fifth round complete");
 const pose=end.events.filter(e=>e.type===(winner===1?"team-player-victory-frame":"team-candidate-victory-frame")&&e.round===5&&e.id===(winner===1?"renji":"sasuke"));
 assert(pose.some(e=>e.frame===(winner===1?1208:972)&&e.samples===(winner===1?171648:87552)));
 assert(pose.some(e=>e.frame===(winner===1?1227:991)));
 const exit=end.events.find(e=>e.type==="team-series-exit");assert(exit?.owned&&exit.winnerTeam===winner);
 assert.deepEqual(exit.wins,winner===1?[3,2]:[2,3]);assert.deepEqual(exit.finalActive,["p1_renji","p2_sasuke"]);
 assert.deepEqual(exit.retiredKeys,["p1_naruto","p2_ichigo","p2_naruto","p1_lee"]);
 const selector=await wait(w=>w.s?.mode===12&&w.s.stage==="fighter"&&w.s.inputReady,"original clean selector after final duel");
 assert(end.events.some(e=>e.type==="team-selector-return"&&e.returned&&e.oldMediaReleased));
 await tap(40,125);await wait(w=>w.s?.seats?.[0]?.teamPicks.length===1,"new team input");
 return {outcome,pose:pose.map(e=>[e.frame,e.samples]),exit,painted:end.painted,selectorGeneration:selector.s.generation,hits:[...hits.values()].map(h=>[h.attacker,h.sourceFrame,h.hpAfter])};
}

export async function playFinalRenjiDownU({p,readFight,pulse}){
 let b=await readFight();const round=b.round;assert([1,5].includes(round)&&b.p1.id==="renji"&&b.p2.id==="sasuke");
 assert(await p.locator('#local-duel-controls [data-key="KeyU"]').isVisible());
 for(let i=0;i<200;i++){
  const dx=b.p2.x-b.p1.x,go=dx>0?"KeyD":"KeyA",back=dx>0?"KeyA":"KeyD";
  if(Math.abs(dx)>170&&b.p1.active==="move"&&b.p1.frame===1)break;
  if(b.p1.active!=="move"||b.p1.y!==570)await p.clock.runFor(33);
  else if(Math.abs(dx)<180&&(dx>0?b.p1.x<165:b.p1.x>850)){
   await p.keyboard.down(go);await p.keyboard.down("KeyK");await p.clock.runFor(45);await p.keyboard.up("KeyK");await p.clock.runFor(600);await p.keyboard.up(go);
  }else if(Math.abs(dx)<170)await pulse(back,190);else await p.clock.runFor(33);
  b=await readFight();
 }
 const before=b;assert(Math.abs(b.p1.x-b.p2.x)>140&&b.p1.active==="move"&&b.p1.frame===1);
 await p.keyboard.down("KeyS");await p.keyboard.down("KeyU");await p.clock.runFor(45);await p.keyboard.up("KeyU");await p.keyboard.up("KeyS");
 const frames=new Set(),victimFrames=new Set(),children=new Set();let origin=null,minY=570;
 for(let wall=0;wall<280&&b.phase==="active";wall++){
  b=await readFight();frames.add(b.p1.frame);victimFrames.add(b.p2.frame);minY=Math.min(minY,b.p2.y);
  for(const shot of b.renjiDownU?.shots??[]){children.add(shot.frame);origin??=[shot.x,shot.y,shot.symbol];assert.deepEqual([shot.x,shot.y,shot.symbol],origin);}
  const hits=b.rows.filter(r=>r.round===round&&r.contact.detachedSymbol===283);
  if(hits.length&&b.p1.active==="move"&&b.p2.active==="move"&&!b.renjiDownU?.shots?.length){
   assert.equal(hits.length,1);const h=hits[0].contact;
   assert(h.hitType===6&&h.rawDamage===110&&h.sourceDistance>120&&h.hurtVelocity.y===-16);
   assert.equal(h.hpAfter,h.hpBefore-110);assert.equal(b.p2.hp,h.hpAfter);
   assert(Math.abs(b.p1.qi-(before.p1.qi+10+14.3))<1e-7);assert(Math.abs(b.p2.qi-(before.p2.qi+8.8))<1e-7);
   const traced=await p.evaluate(tick=>window.bvnStockTeamBattleEvidence.rows.filter(r=>r.tick>tick&&r.p1?.id==="renji").map(r=>[r.p1.frame,r.p2.frame]),before.worldTick);
   for(const [f,g] of traced){frames.add(f);victimFrames.add(g);}
   assert([332,336,343,363].every(f=>frames.has(f)),JSON.stringify([...frames]));assert(origin[1]===570&&origin[2]===283&&children.has(5)&&children.has(35),JSON.stringify({origin,children:[...children]}));
   assert(victimFrames.has(798)&&victimFrames.has(805)&&minY<540&&b.p2.y===570);
   assert.deepEqual(b.events.filter(e=>e.type==="team-renji-down-u-source").map(e=>e.frame),[333,336]);
   assert(b.events.some(e=>e.type==="team-renji-down-u-impact"&&e.source===507&&e.samples===9024));
   assert(b.events.some(e=>e.type==="team-renji-down-u-remove"&&e.lastFrame===35));
   if(process.env.BVN_TEAM_RENJI_REMOTE_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_RENJI_REMOTE_CAPTURE});
   return {origin,hit:h,before:{p1:before.p1,p2:before.p2},after:{p1:b.p1,p2:b.p2},frames:[...frames],victimFrames:[...victimFrames],children:[...children],minY,painted:b.painted};
  }
  await p.clock.runFor(16);
 }
 throw Error("source remote expected "+JSON.stringify({phase:b.phase,p1:b.p1,p2:b.p2,origin,children:[...children],frames:[...frames]}));
}

// Original 500% life / unlimited time. No mutation of actors or RNG: maintain
// spacing and use normal S+U to accumulate the source defender's Qi naturally.
export async function chargeSasukeWithRenji({p,readFight,pulse,targetQi=100}){
 let b=await readFight();assert.equal(b.p1.hp,5000);assert.equal(b.p2.hp,5000);assert.equal(b.p2.qi,0);
 assert.equal(b.clock.gameTimeMax,-1);const hits=new Map(),samples=[];let misses=0;
 const collect=()=>{for(const r of b.rows)if(r.contact.detachedSymbol===283)hits.set(r.tick,r.contact);};
 for(let attempt=0;attempt<80&&b.phase==="active"&&b.p2.qi<targetQi;attempt++){
  for(let i=0;i<250&&b.phase==="active";i++){
   const dx=b.p2.x-b.p1.x,away=dx>0?"KeyA":"KeyD",toward=dx>0?"KeyD":"KeyA";
   if(Math.abs(dx)>=380&&b.p1.active==="move"&&b.p1.frame===1&&b.p1.y===570&&b.p2.active==="move"&&b.p2.y===570&&!b.renjiDownU?.shots?.length)break;
   if(b.p1.active==="move"&&b.p1.frame===1&&b.p1.y<570){
    await p.keyboard.down("KeyS");await p.keyboard.down("KeyK");await p.clock.runFor(45);
    await p.keyboard.up("KeyK");await p.keyboard.up("KeyS");await p.clock.runFor(60);
   }else if(b.p1.active!=="move"||b.p1.y!==570||b.p2.active!=="move")await p.clock.runFor(60);
   else if(Math.abs(dx)<380){
    const escapeCross=dx>0?b.p1.x<165:b.p1.x>850;
    if(!escapeCross)await pulse(away,220);
    else{
     await p.keyboard.down(toward);await p.keyboard.down("KeyK");await p.clock.runFor(45);await p.keyboard.up("KeyK");
     await p.clock.runFor(650);await p.keyboard.up(toward);await p.clock.runFor(50);
    }
   }else await p.clock.runFor(50);
   b=await readFight();collect();
  }
  assert(b.phase==="active"&&b.p1.frame===1&&b.p1.y===570&&Math.abs(b.p1.x-b.p2.x)>350,JSON.stringify({attempt,phase:b.phase,p1:b.p1,p2:b.p2}));
  // The authored right roof starts at x712.25. Keep the source knockback
  // alternating toward the open centre, instead of pushing the CPU onto a
  // different platform (where this ground-pair decision is not admitted).
  const facing=b.p2.x>=620?-1:1;
  if(b.p1.facing!==facing){
   await pulse(facing>0?"KeyD":"KeyA",25);
   for(let i=0;i<15;i++){b=await readFight();if(b.p1.frame===1)break;await p.clock.runFor(30);}
  }
  assert(b.p1.frame===1&&b.p1.y===570&&Math.abs(b.p1.x-b.p2.x)>350);
  const count=hits.size,oldQi=b.p2.qi,launchTick=b.worldTick;
  await p.keyboard.down("KeyS");await p.keyboard.down("KeyU");await p.clock.runFor(50);await p.keyboard.up("KeyU");await p.keyboard.up("KeyS");
  for(let i=0;i<70&&b.phase==="active";i++){
   await p.clock.runFor(50);b=await readFight();collect();
   if(b.p1.frame===1&&b.p2.frame===1&&b.p2.y===570&&!b.renjiDownU?.shots?.length)break;
  }
  assert.equal(b.phase,"active");assert.equal(b.p2.y,570,JSON.stringify({attempt,p2:b.p2}));
  if(hits.size===count){
   assert(Math.abs(b.p2.qi-oldQi)<1e-7);misses++;
   const evidence=await p.evaluate(t=>window.bvnStockTeamBattleEvidence.rows.filter(r=>r.tick>t&&r.p1?.id==="renji").slice(0,20).map(r=>[r.tick,r.p1.frame,r.keys]),launchTick);
   if(misses>=3)throw Error("three genuine remote launch misses "+JSON.stringify({attempt,p1:b.p1,p2:b.p2,source:b.events.slice(-4),evidence}));
   console.error("Mode12 ranged miss",attempt,b.p1.frame,b.p1.x,b.p2.x,evidence.slice(0,4));continue;
  }misses=0;
  assert.equal(hits.size,count+1);assert(Math.abs(b.p2.qi-Math.min(300,oldQi+8.8))<1e-7);
  samples.push([b.p2.hp,b.p2.qi, [...hits.values()].at(-1).sourceDistance]);
  console.error("Mode12 Renji genuine ranged charging",attempt,b.p2.hp,b.p2.qi,b.p1.hp);
 }
 assert(b.p2.qi>=targetQi&&[...hits.values()].every(h=>[5,6,7].includes(h.sourceFrame)&&h.rawDamage===110&&h.hitType===6));
 return {charged:b.p2.qi,p1:b.p1,p2:b.p2,samples,shots:hits.size,painted:b.painted};
}


// Charge the last few points in the original short neutral-J range so the
// source upper super has a real opportunity before a long-range I.
export async function closeRenjiCharge({p,readFight,pulse,charge}){
 let b=await readFight();assert(b.p2.qi>=96&&b.p2.qi<100);
 const from=b.worldTick,initial=b.p2.qi;
 for(let i=0;i<900&&b.phase==="active";i++){
  if(b.p2.qi>=100)break;
  const dx=b.p2.x-b.p1.x;
  if(b.p1.active!=="move"||b.p1.y!==570)await p.clock.runFor(16);
  else if(Math.abs(dx)>36)await pulse(dx>0?"KeyD":"KeyA",Math.min(45,Math.max(16,(Math.abs(dx)-30)*2)));
  else await p.clock.runFor(16);
  b=await readFight();
 }
 assert(b.p2.qi>=100&&b.p2.qi<200&&Math.abs(b.p2.x-b.p1.x)<90,JSON.stringify({p1:b.p1,p2:b.p2}));
 const ordinary=b.rows.filter(r=>r.tick>from&&r.contact.attacker==="p2");
 assert(ordinary.length&&ordinary.every(r=>r.contact.hitType===2&&r.contact.rawDamage===20));
 assert(Math.abs(b.p2.qi-(initial+ordinary.length*3.4))<1e-7);
 return {...charge,charged:b.p2.qi,closeCharge:ordinary.map(r=>r.contact),p1:b.p1,p2:b.p2};
}

// From genuinely earned maximum Qi, approach through ordinary jump controls.
// The Level6 source still chooses; do not override its random draw.
export async function playSasukeMaximumQi({p,readFight,pulse}){
 let b=await readFight(),start=b,cast=null,held=null,freezeSamples=0;const frames=new Set(),victimFrames=new Set(),fireFrames=new Set();
 assert.equal(b.p2.qi,300);assert(b.p1.id==="renji"&&b.p2.id==="sasuke"&&b.p1.hp>555);
 for(let i=0;i<600&&b.phase==="active";i++){
  if(!cast&&b.p2.active==="sasuke-super"){cast="S+I";assert.equal(b.p2.qi,0);}
  else if(!cast&&b.p2.active==="sasuke-bisha")throw Error("genuine maximum Qi CPU chose "+(b.p2.frame<611?"I":"W+I")+" this time");
  if(cast&&!b.mapVisible){
   held??=[b.worldTick,b.clock.renderTimeFrame,b.p1.x,b.p1.y];
   assert.deepEqual([b.worldTick,b.clock.renderTimeFrame,b.p1.x,b.p1.y],held);freezeSamples++;
  }
  if(cast){frames.add(b.p2.frame);victimFrames.add(b.p1.frame);if(b.sasukeSuper?.super?.fire)fireFrames.add(b.sasukeSuper.super.fire);}
  const hits=b.rows.filter(r=>r.round===start.round&&r.tick>start.worldTick&&r.contact.attacker==="p2"&&["cbs1","cbs2","cbs3","cbs"].includes(r.contact.id));
  if(hits.length&&b.p2.active==="move"&&b.p1.active==="move"&&!b.sasukeSuper?.super?.fire){
   const contacts=hits.map(r=>r.contact);
   assert.deepEqual(contacts.map(h=>[h.id,h.rawDamage,h.hitType]),[["cbs1",100,9],["cbs2",30,1],["cbs2",30,1],["cbs2",30,1],["cbs2",30,1],["cbs3",55,6],["cbs",280,7]]);
   assert.equal(contacts.at(-1).detachedSymbol,401);assert.equal(contacts.at(-1).sourceFrame,3);
   assert.equal(contacts[0].hpBefore-contacts.at(-1).hpAfter,555);
   assert(Math.abs(b.p2.qi-36.4)<1e-7);
   assert(held&&freezeSamples>=12);
   assert(b.cpuSamples.some(s=>s.boundary==="bishaSuper"&&s.draws.some(d=>d.id==="bishaSuper"&&d.threshold===2&&d.passed)));
   const trace=await p.evaluate(t=>window.bvnStockTeamBattleEvidence.rows.filter(r=>r.tick>t&&r.p1?.id==="renji").map(r=>[r.p1.frame,r.p2.frame]),start.worldTick);
   for(const [a,c] of trace){victimFrames.add(a);frames.add(c);}
   assert([1035,1042,1048,1053,1072,1081,1088].every(f=>victimFrames.has(f)),JSON.stringify([...victimFrames]));
   assert.deepEqual([...fireFrames],Array.from({length:33},(_,i)=>i+1));
   const sounds=b.events.filter(e=>e.type.includes("-super-"));assert(sounds.some(e=>e.type==="team-renji-super-voice"&&e.samples===18432));assert(sounds.some(e=>e.type==="team-renji-super-floor"&&e.source===280));
   if(process.env.BVN_TEAM_HIGH_CAPTURE)await p.locator("#duel").screenshot({path:process.env.BVN_TEAM_HIGH_CAPTURE});
   return {cast,held,freezeSamples,contacts,frames:[...frames],victimFrames:[...victimFrames],fireFrames:[...fireFrames],sounds,p1:b.p1,p2:b.p2,painted:b.painted};
  }
  if(!cast){
   const dx=b.p2.x-b.p1.x,go=Math.abs(dx)>66,dir=dx>0?"KeyD":"KeyA";
   if(go)await p.keyboard.down(dir);
   if(go&&b.p1.y===570&&b.p1.frame<40){await p.keyboard.down("KeyK");await p.clock.runFor(20);await p.keyboard.up("KeyK");}
   else if(!go&&b.p1.y<570&&b.p1.frame===1){await p.keyboard.down("KeyS");await p.keyboard.down("KeyK");await p.clock.runFor(25);await p.keyboard.up("KeyK");await p.keyboard.up("KeyS");}
   else await p.clock.runFor(16);
   if(go)await p.keyboard.up(dir);
  }else await p.clock.runFor(16);
  b=await readFight();if(i%50===0)console.error("Mode12 natural maximum",i,b.phase,b.p1.x,b.p1.y,b.p2.x,b.p2.frame,b.p2.qi,b.p1.hp,cast,hits.length);
 }
 throw Error("native maximum Qi source route not completed "+JSON.stringify({cast,frames:[...frames],victimFrames:[...victimFrames],fireFrames:[...fireFrames],p1:b.p1,p2:b.p2,last:b.rows.slice(-7),events:b.events.slice(-8)}));
}
