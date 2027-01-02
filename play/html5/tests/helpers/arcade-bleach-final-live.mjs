// Only consumes the actual final R8 proof produced by the signed live host.
// No new receipt, stage draw, score, actor or clock writes.
import assert from "node:assert/strict";

export async function installArcadeFinalMusicProbe(p){
 await p.evaluate(()=>{
  const back=[];
  for(const type of ["pointerdown","pointerup"])document.querySelector("#duel").addEventListener(type,event=>{
   if(window.bvnStockArcadeEvidence?.phase==="congratulations")back.push([type,event.isTrusted,event.pointerType,event.pointerId]);
  },true);
  Object.defineProperty(window,"__bvnFinalBack",{value:()=>back.slice()});
  const starts=AudioBufferSourceNode.prototype.start,stops=AudioBufferSourceNode.prototype.stop;
  const ids=new WeakMap(),events=[];let seq=0;
  const remember=(type,node)=>{
   const b=node.buffer;if(!b||b.sampleRate!==16000||b.numberOfChannels!==2||![751680,893952].includes(b.length))return;
   if(!ids.has(node))ids.set(node,++seq);
   const a=window.bvnStockArcadeEvidence,t=window.bvnStockTitleEvidence;
   events.push({type,id:ids.get(node),frames:b.length,rate:b.sampleRate,channels:b.numberOfChannels,loop:node.loop,
     arcade:a?.phase??null,title:t?.boot?.phase??null,generation:t?.generation??null});
  };
  AudioBufferSourceNode.prototype.start=function(...args){const r=Reflect.apply(starts,this,args);remember("start",this);return r;};
  AudioBufferSourceNode.prototype.stop=function(...args){const r=Reflect.apply(stops,this,args);remember("stop",this);return r;};
  Object.defineProperty(window,"__bvnFinalMusicEvents",{value:()=>JSON.parse(JSON.stringify(events)),configurable:false});
 });
}

export async function runArcadeBleachFinalBack(p,{read,wait,tap,proof,errors=[],shot,music=true}={}){
 const r=proof?.receipt,source=proof?.seriesClock;
 assert.equal(proof?.missionDraws,8);
 assert.deepEqual([r?.winner,r?.p1Wins,r?.completedRound],[1,2,2]);assert.equal(r.p2Wins,0);assert.equal(r.cause,"ko");
 assert.equal(source?.sourceIndex,7);assert.deepEqual(source.receipt,r);assert.equal(source.clock.round,3);
 assert(Number.isSafeInteger(proof.score)&&proof.score>=0);
 const w=await wait(v=>v.a.phase==="congratulations","actual Aizen R8 final project-owned page");
 console.log(JSON.stringify({aizenTerminalReady:{arcade:w.a,notice:w.notice}}));
 assert.deepEqual(w.a.series,r);assert.deepEqual(w.a.seriesClock,source);
 assert.deepEqual([w.a.mission.index,w.a.mission.p1.fighter,w.a.mission.p1.assister,w.a.mission.p2.fighter,w.a.mission.p2.assister,w.a.mission.map,w.a.mission.score],
  [7,"naruto","kon","aizen","yin","shuangji",proof.score]);
 assert.deepEqual(w.a.mission.enemyPool,["aizen"]);
 assert.deepEqual(w.a.finalResult,{phase:"ready",score:proof.score,stageCount:8,presentation:"project-owned",originalArtworkRestored:false,originalFrameCueRestored:false,backEnabled:true});
 assert(w.notice.includes(String(proof.score)));assert(w.notice.includes("尚未恢复"));
 assert.equal(await p.evaluate(()=>window.missionDraws),8);
 const stable={mission:w.a.mission,series:w.a.series,seriesClock:w.a.seriesClock,finalResult:w.a.finalResult};
 const visual=await p.evaluate(()=>{const el=document.querySelector("#duel"),ctx=el.getContext("2d");return {aria:el.getAttribute("aria-label"),
  pixel:[...ctx.getImageData(400,415,1,1).data],button:document.querySelector(".preview-map-confirm")?.textContent};});
 assert(visual.aria.includes(String(proof.score)));assert.deepEqual(visual.pixel,[143,227,207,255]);assert.equal(visual.button,"返回标题（项目结算）");
 await p.clock.runFor(1000);const done=await read();
 assert.deepEqual({mission:done.a.mission,series:done.a.series,seriesClock:done.a.seriesClock,finalResult:done.a.finalResult},stable);
 assert.equal(await p.evaluate(()=>window.missionDraws),8);
 if(shot)await p.screenshot({path:shot});
 const generation=done.t.generation;
 if(music)await p.waitForFunction(()=>window.__bvnFinalMusicEvents().some(e=>e.frames===751680&&e.type==="start"),null,{polling:50,timeout:12000});
 const priorMusic=music?await p.evaluate(()=>window.__bvnFinalMusicEvents()):[];
 if(music){
  const bef=priorMusic.filter(e=>e.frames===751680);assert.equal(bef.length,1);
  assert(bef[0].type==="start"&&bef[0].loop&&["congratulations-loading","congratulations"].includes(bef[0].arcade));
 }
 console.log(JSON.stringify({aizenStable:{stable,visual,priorMusic,draws:await p.evaluate(()=>window.missionDraws)}}));
 await tap(400,420);
 const back=await p.evaluate(()=>window.__bvnFinalBack());
 assert.deepEqual(back.map(e=>e.slice(0,3)),[["pointerdown",true,"touch"],["pointerup",true,"touch"]]);
 assert.equal(back[0][3],back[1][3]);
 const logoState=await wait(v=>v.t?.generation>generation&&v.t.boot?.phase==="logo","terminal project-owned BACK to actual Logo");
 if(music){
  const logo=await p.evaluate(()=>window.__bvnFinalMusicEvents());console.log(JSON.stringify({aizenLogo:{phase:logoState.t.boot.phase,generation:logoState.t.generation,back,logo}}));assert.deepEqual(logo.filter(e=>e.frames===751680),priorMusic.filter(e=>e.frames===751680),"original final BGM continues through Logo");
 }
 const title=await wait(v=>v.t?.generation>generation&&v.t.phase==="title"&&v.t.boot.phase==="title","terminal Logo then actual Title");
 assert.equal(await p.locator(".preview-map-confirm").count(),0);
 assert.equal(await p.evaluate(()=>window.missionDraws),8);assert.deepEqual(errors,[]);
 let audio=null;
 if(music){
  // Future route must actually switch to native op on title entry or after
  // its trusted unlock; no fake audio event accepted here.
  await p.waitForFunction(({generation})=>window.__bvnFinalMusicEvents().some(e=>e.frames===893952&&e.type==="start"&&e.generation>generation),{generation},{polling:50,timeout:12000});
  audio=await p.evaluate(()=>window.__bvnFinalMusicEvents());
  const final=audio.filter(e=>e.frames===751680);
  assert.equal(final.length,2);assert.deepEqual(final.map(e=>[e.type,e.id,e.loop]),[["start",final[0].id,true],["stop",final[0].id,true]]);
  const stop=audio.indexOf(final[1]),op=audio.findIndex((e,i)=>i>stop&&e.frames===893952&&e.type==="start"&&e.generation>generation);
  // Boss and title loops have identical PCM dimensions. Match the actual
  // node lifetimes and title generation to distinguish these two owners.
  console.log(JSON.stringify({aizenMusicSwitch:audio}));
  const boss=audio.filter(e=>e.frames===893952&&e.generation===generation);
  assert.equal(boss.length,2);
  assert.deepEqual(boss.map(e=>[e.type,e.id,e.loop]),[["start",boss[0].id,true],["stop",boss[0].id,true]]);
  assert(audio.indexOf(boss[1])<audio.indexOf(final[0]));
  assert.equal(audio.filter(e=>e.frames===893952&&e.type==="start"&&e.generation>generation).length,1);
  assert.notEqual(audio[op]?.id,boss[0].id);
  assert(stop<op&&op>=0&&audio[op].loop,"old original loop replaced once by original title op");assert(final[1].title!=="logo");
 }
 const draws=await p.evaluate(()=>window.missionDraws);
 assert.equal(draws,8);assert.deepEqual(errors,[]);
 const result={receipt:r,source,score:proof.score,draws,visual,finalState:stable.finalResult,back,titleReturn:title.t.generation,titlePhase:title.t.boot.phase,audio};
 console.log(JSON.stringify({aizenFinal:result}));return result;
}
