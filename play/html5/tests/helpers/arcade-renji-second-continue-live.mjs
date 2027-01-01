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
 assert(!third||time&&choice==="no");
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
 assert.deepEqual([w.a.mission.index,w.a.mission.score],[1,26800]);assert.equal(await p.evaluate(()=>window.missionDraws),2);
 await tap(750,125);await tap(750,125);
 await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"actual same-stage Naruto");
 // Call the prior mission hook (to observe its count) then replace exactly
 // one real original resume draw with a value from the original R2 pool.
 await p.evaluate(()=>{
  const old=Math.random;window.r2RetrySourceDraws=[];
  Math.random=()=>{
   const stack=Error().stack;
   if(!stack.includes("resumeStockArcadeSelection")||!stack.includes("initSingle"))return old();
   old();window.r2RetrySourceDraws.push(.99);Math.random=old;return .99;
  };
 });
 await tap(40,125);
 let probe=null,done=false,handoff=null;
 for(let i=0;i<5000;i++){
  w=await read();const v=w.r2;
  if(errors.length)throw Error(errors.join(";"));
  if(["continue-unavailable","mission-boundary","loading-failed","next-stage-boundary","bleach-second-combat-boundary","bleach-second-round-boundary"].includes(w.a.phase))
   throw Error("actual Renji R2 retry boundary "+JSON.stringify({phase:w.a.phase,notice:w.notice,reason:v?.ground?.reason}));
  if(v?.id==="renji"&&v.clockOrigin==="continue"&&v.clockHandoff){
   if(!handoff){
    handoff=v.clockHandoff;assert.equal(handoff.sameClock,true);assert.deepEqual(handoff.before,source.clock);
    assert.deepEqual(handoff.after,{...source.clock,round:1,gameTime:60,gameTimeMax:60,displayTime:60,isTimerOver:false});
    if(source.clock.renderTimeFrame>0)probe=createArcadeStageClockProbe({sourceIndex:1,destinationIndex:v.index,receipt:source.receipt,exitClock:source.clock,handoff,fightTime:60});
   }
   if(probe)done=probe.observe(v.clockSnapshot,{active:v.playable&&!!v.ground,worldTick:v.clockWorld?.tick,animation:v.clockWorld?.animation});
   else done=w.a.phase==="bleach-second-active"; // zero residue remains honest
   if(done)break;
  }
  await p.clock.runFor(8);if(i%8===0)await sleep(3);
 }
 assert(done&&handoff,"actual retry same-clock handoff and active stage");
 w=await read();assert.equal(w.a.phase,"bleach-second-active");assert.equal(w.a.loaded.jobs,6);
 assert.deepEqual([w.a.mission.index,w.a.mission.p1.fighter,w.a.mission.p1.assister,w.a.mission.p2.fighter,w.a.mission.p2.assister,w.a.mission.map,w.a.mission.score],
  [1,"naruto","kon","renji","kon","xianshi",26800]);
 assert.equal(w.r2.sameIdKonIndependent,true);
 assert.deepEqual([w.r2.ground.round,w.r2.ground.p1.hp,w.r2.ground.p2.hp,w.r2.ground.score],[1,500,500,26800]);
 assert.equal(w.r2.ground.reason,null);assert.equal(await p.evaluate(()=>window.missionDraws),3);assert.deepEqual(await p.evaluate(()=>window.r2RetrySourceDraws),[.99]);
 assert.deepEqual(errors,[]);
 if(shot)await p.screenshot({path:shot});
 console.log(JSON.stringify({renjiSecondContinue:{choice,source,handoff,firstCountdown:probe?.result()??null,mission:w.a.mission,loaded:w.a.loaded,draws:3,hp:[500,500],retryClock:w.r2.clockSnapshot,cues:await p.evaluate(()=>window.r2ContinueCues)}}));
}
