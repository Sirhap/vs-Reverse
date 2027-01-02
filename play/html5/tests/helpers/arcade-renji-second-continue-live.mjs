// Observation-only follow-on to the genuine R2 CPU-result browser fixture.
// Install the audio observer before that physical battle. The caller supplies
// the actual proof returned by runRenjiSecondResultFixture, never a synthetic
// result or a runtime mutation. Source draws remain ordinary legal values.
import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";
import {createArcadeStageClockProbe} from "./arcade-stage-clock.mjs";

export async function installRenjiSecondContinueObserver(p){
 await p.evaluate(()=>{
  const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
  window.r2ContinueCues=[];
  const capture=(node,kind)=>{
   const b=node.buffer;if(b&&[359424,8976,14288,434304].includes(b.length))
    window.r2ContinueCues.push([kind,b.length,b.sampleRate,b.numberOfChannels,node.loop]);
  };
  AudioBufferSourceNode.prototype.start=function(...args){capture(this,"start");return Reflect.apply(start,this,args);};
  AudioBufferSourceNode.prototype.stop=function(...args){capture(this,"stop");return Reflect.apply(stop,this,args);};
 });
}

export async function runRenjiSecondContinueFixture(p,{read,wait,tap,proof,choice,third=false,errors=[],shot}){
 assert(["yes","no"].includes(choice));
 const time=proof.kind==="cpu-time";
 assert(proof.kind==="cpu-ko"||time&&choice==="no","the true TIME exit is used only for the new NO trial");
 const index=third?2:1,enemy=third?"ichigo_wanjie":"renji",score=third?73600:36800,draws=third?3:2,hp=third?470:480;
 assert(!third||choice==="no"&&time||choice==="yes"&&!time);
 assert.equal(proof.missionDraws,draws);
 assert.deepEqual([proof.receipt.winner,proof.receipt.p1Wins,proof.receipt.p2Wins,proof.receipt.completedRound,proof.receipt.cause],[2,0,2,2,time?"time-over":"ko"]);
 if(time){
  assert.deepEqual(proof.rounds.map(r=>[r.round,r.timeout?.clock.displayTime,r.timeout?.clock.isTimerOver,r.timeout?.p1,r.timeout?.p2,r.timeout?.alive]),
   [[1,0,true,hp,500,[true,true]],[2,0,true,hp,500,[true,true]]]);
  assert.equal(proof.contacts.length,2);
 }
 assert.equal(proof.score,score);
 let w=await wait(r=>r.a.phase==="continue"&&r.a.continue?.frame===50,"actual Renji R2 loss original Continue F50");
 assert.deepEqual(w.a.series,proof.receipt);
 assert.deepEqual([w.a.mission.index,w.a.mission.p2.fighter,w.a.mission.score,w.a.continue.arrow],[index,enemy,score,"yes"]);
 const source=w.a.seriesClock;
 assert.equal(source.sourceIndex,index);assert.deepEqual(source.receipt,proof.receipt);
 assert.equal(source.clock.round,3);assert.deepEqual(source,proof.seriesClock);
 if(time)assert.deepEqual([source.clock.renderTimeFrame,source.clock.isTimerOver],[0,false]);
 if(third&&choice==="yes")console.log(JSON.stringify({bankaiThirdRetryProgress:{stage:"continue-F50",source,score,index,draws}}));
 assert.equal(await p.evaluate(()=>window.missionDraws),draws);
 await p.clock.runFor(2100);assert.equal((await read()).a.continue.frame,50);
 if(choice==="no"){
  await p.keyboard.press("d");assert.equal((await read()).a.continue.arrow,"no");
  await p.keyboard.press("j");assert.equal((await read()).a.continue.frame,55);
  w=await wait(r=>r.a.phase==="game-over"&&r.a.continue.frame===238,"actual Renji R2 NO original GameOver F238");
  assert.equal(w.a.continue.arrow,"back");assert.deepEqual(w.a.series,proof.receipt);
  assert.deepEqual([w.a.mission.index,w.a.mission.p2.fighter,w.a.mission.score],[index,enemy,score]);
  assert.equal(await p.evaluate(()=>window.missionDraws),draws);
  const cues=await p.evaluate(()=>window.r2ContinueCues);
  for(const cue of [["start",359424,22050,2,true],["start",8976,11025,1,false],["start",434304,44100,2,false],["stop",359424,22050,2,true],["start",14288,11025,1,false]])
   assert(cues.some(c=>JSON.stringify(c)===JSON.stringify(cue)),JSON.stringify(cues));
  if(shot)await p.screenshot({path:shot});
  const generation=w.t.generation;
  await tap(395,523);
  await wait(r=>r.t?.generation>generation&&r.t.boot?.phase==="logo","actual Renji R2 BACK to original Logo");
  await wait(r=>r.t?.generation>generation&&r.t.phase==="title"&&r.t.boot.phase==="title","actual Renji R2 Logo to new Title");
  assert.equal(await p.evaluate(()=>window.missionDraws),draws);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({[third?"bankaiThirdContinue":"renjiSecondContinue"]:{choice,source,frames:[50,55,238],score,index,draws,cues,titleReturn:generation+1}}));
  return;
 }
 await p.keyboard.press("j");
 w=await wait(r=>r.a.continue?.frame>=92&&r.a.continue.frame<124,"source Naruto YES idle");
 assert(w.a.continue.idle);
 w=await wait(r=>r.a.phase==="reselect"&&r.s?.stage==="fighter"&&r.s.inputReady,"actual original YES F124 same-stage reselection");
 assert.deepEqual([w.a.mission.index,w.a.mission.score],[index,score-10000]);assert.equal(await p.evaluate(()=>window.missionDraws),draws);
 if(third)console.log(JSON.stringify({bankaiThirdRetryProgress:{stage:"F124-reselect",mission:w.a.mission,draws}}));
 await tap(750,125);await tap(750,125);
 await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"actual same-stage Naruto");
 if(third)console.log(JSON.stringify({bankaiThirdRetryProgress:{stage:"Naruto-selected",draws:await p.evaluate(()=>window.missionDraws)}}));
 // Call the prior mission hook (to observe its count) then replace exactly
 // one real original resume draw with a value from the original R2 pool.
 await p.evaluate(({third})=>{
  const old=Math.random;window.r2RetrySourceDraws=[];window.r3RetryOrdinaryRolls=0;
  Math.random=()=>{
   const stack=Error().stack;
   if(third&&window.r2RetrySourceDraws.length===1&&stack.includes("sampleArcadeBleachThirdNeutral")){
    const e=window.bvnStockBleachThirdIntro,a=window.bvnStockArcadeEvidence;
    if(e?.ground&&e.clockOrigin==="continue"&&a?.mission?.index===2&&a.mission.p2.fighter==="ichigo_wanjie"&&window.missionDraws===4){window.r3RetryOrdinaryRolls++;return .95;}
   }
   if(!stack.includes("resumeStockArcadeSelection")||!stack.includes("initSingle"))return old();
   old();const roll=third?0:.99;window.r2RetrySourceDraws.push(roll);if(!third)Math.random=old;return roll;
  };
 },{third});
 await tap(40,125);
 let probe=null,done=false,handoff=null,loadedLogged=false;
 for(let i=0;i<5000;i++){
  w=await read();const v=third?w.r3:w.r2;
  if(errors.length)throw Error(errors.join(";"));
  if(third&&!loadedLogged&&["bleach-third-intro","bleach-third-active"].includes(w.a.phase)&&v?.clockOrigin==="continue"&&w.a.loaded?.jobs===6&&w.a.mission?.score===score-10000&&w.a.mission?.index===index){loadedLogged=true;console.log(JSON.stringify({bankaiThirdRetryProgress:{stage:"six-loaded",loaded:w.a.loaded,mission:w.a.mission,draws:await p.evaluate(()=>window.missionDraws)}}));}
  if(["continue-unavailable","mission-boundary","loading-failed","next-stage-boundary","bleach-second-combat-boundary","bleach-second-round-boundary","bleach-third-combat-boundary","bleach-third-round-boundary"].includes(w.a.phase))
   throw Error("actual Renji R2 retry boundary "+JSON.stringify({phase:w.a.phase,notice:w.notice,reason:v?.ground?.reason}));
  if(v?.id===enemy&&v.clockOrigin==="continue"&&v.clockHandoff){
   if(!handoff){
    handoff=v.clockHandoff;assert.equal(handoff.sameClock,true);assert.deepEqual(handoff.before,source.clock);
    if(third)console.log(JSON.stringify({bankaiThirdRetryProgress:{stage:"same-clock",handoff,loading:v.loading,assistOwners:v.assistOwners}}));
    assert.deepEqual(handoff.after,{...source.clock,round:1,gameTime:60,gameTimeMax:60,displayTime:60,isTimerOver:false});
    if(source.clock.renderTimeFrame>0)probe=createArcadeStageClockProbe({sourceIndex:index,destinationIndex:v.index,receipt:source.receipt,exitClock:source.clock,handoff,fightTime:60});
   }
   if(probe)done=probe.observe(v.clockSnapshot,{active:v.playable&&!!v.ground,worldTick:v.clockWorld?.tick,animation:v.clockWorld?.animation});
   else done=w.a.phase===(third?"bleach-third-active":"bleach-second-active"); // zero residue remains honest
   if(done)break;
  }
  await p.clock.runFor(8);if(i%8===0)await sleep(3);
 }
 assert(done&&handoff,"actual retry same-clock handoff and active stage");
 w=await read();assert.equal(w.a.phase,third?"bleach-third-active":"bleach-second-active");assert.equal(w.a.loaded.jobs,6);
 assert.deepEqual([w.a.mission.index,w.a.mission.p1.fighter,w.a.mission.p1.assister,w.a.mission.p2.fighter,w.a.mission.p2.assister,w.a.mission.map,w.a.mission.score],
  [index,"naruto","kon",enemy,third?"uryuu":"kon",third?"liuhunjie":"xianshi",score-10000]);
 const retry=third?w.r3:w.r2;
 if(third){
  assert.deepEqual(retry.assistOwners,{p1:"kon",p2:"uryuu",independent:true});
  assert.deepEqual(retry.loading.map(r=>[r.id,r.seat]),[["naruto",1],["ichigo_wanjie",2],["kon",1],["uryuu",2],["liuhunjie",null],[null,null]]);
  assert.deepEqual(retry.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["naruto",1118,1179],["ichigo_wanjie",912,970]]);
 }else assert.equal(retry.sameIdKonIndependent,true);
 assert.deepEqual([retry.ground.round,retry.ground.p1.hp,retry.ground.p2.hp,retry.ground.score],[1,500,500,score-10000]);
 assert.equal(retry.ground.reason,null);assert.equal(await p.evaluate(()=>window.missionDraws),draws+1);assert.deepEqual(await p.evaluate(()=>window.r2RetrySourceDraws),[third?0:.99]);
 assert.deepEqual(errors,[]);
 if(shot)await p.screenshot({path:shot});
 const data={choice,source,handoff,firstCountdown:probe?.result()??null,mission:w.a.mission,loaded:w.a.loaded,draws:draws+1,hp:[500,500],retryClock:retry.clockSnapshot,cues:await p.evaluate(()=>window.r2ContinueCues)};
 if(third){
  data.loading=retry.loading;data.assistOwners=retry.assistOwners;data.introEvents=retry.events;
  console.log(JSON.stringify({bankaiThirdRetry:data}));
  await confirmThirdRetryOrdinary(p,{read,errors,score:score-10000,shot});
 }else console.log(JSON.stringify({renjiSecondContinue:data}));
}

// Actual physical ordinary J after the newly built R3 receipt. No reuse of
// the previous ground contact ring, HP or test-only actor/clock mutations.
async function confirmThirdRetryOrdinary(p,{read,errors,score,shot}){
 const before=await p.evaluate(()=>window.__bvnR3Fixture.observe());let held=null,attack=false;
 try{
  for(let i=0;i<600;i++){
   const w=await read(),g=w.r3?.ground;
   assert.equal(w.a.phase,"bleach-third-active");assert.equal(w.r3.clockOrigin,"continue");
   if(!g||g.reason||errors.length)throw Error("fresh R3 retry boundary "+JSON.stringify({reason:g?.reason,errors}));
   if(g.contacts.length)break;
   if(attack){await p.keyboard.up("j");attack=false;}
   const delta=g.p2.x-g.p1.x,dir=delta>0?"d":"a",free=g.p1.actionState===0&&["idle","walk"].includes(g.p1.pose);
   const next=free&&(Math.abs(delta)>36||g.p1.facing!==(delta>0?1:-1))?dir:null;
   if(held!==next){if(held)await p.keyboard.up(held);if(next)await p.keyboard.down(next);held=next;}
   if(free&&!held&&Math.abs(delta)<=36&&g.p2.pose==="idle"&&g.p2.canBeHit!==false){await p.keyboard.down("j");attack=true;}
   await p.clock.runFor(17);
  }
 }finally{if(held)await p.keyboard.up(held);if(attack)await p.keyboard.up("j");}
 const w=await read(),g=w.r3.ground,after=await p.evaluate(()=>window.__bvnR3Fixture.observe());
 const hits=g.contacts;assert.equal(hits.length,1);
 const h=hits[0];assert.equal(h.round,1);assert.equal(h.kind,"hit");assert.equal(h.attacker,"p1");assert.equal(h.hitVO.id,"k1");assert([132,133].includes(h.frame));
 assert.deepEqual([h.hitVO.power,h.hitType,h.hpBefore,h.hpAfter],[20,2,500,480]);assert.deepEqual([g.p1.hp,g.p2.hp,g.score],[500,480,score+16]);
 assert(Math.abs(g.p1.qi-3.4)<1e-8&&Math.abs(g.p2.qi-1.6)<1e-8);
 assert(after.draw.narutoJ>before.draw.narutoJ);
 const audio=after.audio.slice(before.audio.length);assert(audio.some(a=>a[0]===8064&&a[1]===44100&&a[2]===1));
 assert(audio.some(a=>a[0]===16128&&a[1]===22050&&a[2]===1));
 const keys=after.keys.slice(before.keys.length);assert(keys.some(([t,k])=>t==="keydown"&&k==="KeyJ"));
 for(const k of ["KeyA","KeyD","KeyJ"])assert.equal(keys.filter(([t,c])=>t==="keydown"&&c===k).length,keys.filter(([t,c])=>t==="keyup"&&c===k).length);
 assert.equal(await p.evaluate(()=>window.missionDraws),4);assert.deepEqual(errors,[]);
 if(shot)await p.screenshot({path:shot.replace(/\.png$/,"-hit.png")});
 console.log(JSON.stringify({bankaiThirdRetryOrdinary:{hit:h,score:g.score,hp:[g.p1.hp,g.p2.hp],qi:[g.p1.qi,g.p2.qi],round:g.round,draws:4,keys,audio,sourceHighRolls:await p.evaluate(()=>window.r3RetryOrdinaryRolls),canvas:{narutoJ:after.draw.narutoJ-before.draw.narutoJ,bankaiHurt:after.draw.bankaiHurt-before.draw.bankaiHurt}}}));
}
