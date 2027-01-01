// Browser proof only: source draws counted by the existing native fixture.
import assert from "node:assert/strict";

export function installArcadeBleachFourthProbe(){
 const canvas=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 const draw={naruto:0,kenpachi:0,winnerFace:0},audio=[];
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  const value=Reflect.apply(canvas,this,[im,...a]);
  if(this.canvas.id!=="duel")return value;
  const ar=window.bvnStockArcadeEvidence,e=window.bvnStockBleachFourthIntro;
  if(ar?.mission?.index===2&&ar.phase==="winner"&&im.width===300&&im.height===250)draw.winnerFace++;
  if(e&&a.length===8){
   if(e.cast[0].actionState===60&&im.width===172&&im.height===2737)draw.naruto++;
   if(e.cast[1].actionState===60&&im.width===102&&im.height===2092)draw.kenpachi++;
  }
  return value;
 };
 AudioBufferSourceNode.prototype.start=function(...args){
  const b=this.buffer;if(window.bvnStockBleachFourthIntro&&b)audio.push([b.length,b.sampleRate,b.numberOfChannels,this.loop]);
  return Reflect.apply(start,this,args);
 };
 Object.defineProperty(window,"__bvnR4Witness",{value:()=>({draw:{...draw},audio:audio.slice()})});
}

export async function runArcadeBleachFourthOpening(p,{read,wait,tap,mid,proof,errors=[],shot,winnerShot}){
 const won=await wait(v=>v.a.phase==="winner","actual Bankai R3 native Naruto Winner");
 assert.deepEqual(won.a.series,proof.receipt);assert.equal(won.a.seriesClock.sourceIndex,2);
 assert.equal(won.a.winner.score,106400);assert.equal(won.a.mission.score,106400);
 assert.equal(await p.evaluate(()=>window.missionDraws),3);
 await wait(v=>v.a.winner?.phase==="choices","actual R3 F92 Winner");
 await tap(682,552);await wait(v=>v.a.winner?.modal&&v.a.winner.prompt,"actual R3 TITLE confirm");
 await p.clock.runFor(240);await mid((await read()).a.winner.prompt.painted.rows[1]);
 await wait(v=>v.a.winner?.modal===false,"actual R3 TITLE NO");
 assert.equal(await p.evaluate(()=>window.missionDraws),3);
 if(winnerShot)await p.screenshot({path:winnerShot});
 await tap(400,552);assert.equal((await read()).a.winner.phase,"transition");
 assert.equal(await p.evaluate(()=>window.missionDraws),3);
 const next=await wait(v=>["bleach-fourth-round-boundary","next-stage-boundary"].includes(v.a.phase),"actual original R4 six signed jobs and both native intros");
 const e=next.r4,media=await p.evaluate(()=>window.__bvnR4Witness());
 console.log(JSON.stringify({fourthActualIntro:{arcade:next.a,prior:won.a.seriesClock,intro:e,media,draws:await p.evaluate(()=>window.missionDraws)}}));
 assert.equal(next.a.phase,"bleach-fourth-round-boundary");assert.equal(next.a.mission.index,3);
 assert.deepEqual(next.a.mission.p2,{fighter:"kenpachi",assister:"yachiru"});
 assert.deepEqual(next.a.mission.enemyPool,["kenpachi","ikkaku","toushirou"]);
 assert.equal(next.a.mission.map,"zoulang");assert.equal(next.a.mission.score,110400);
 assert.equal(next.a.winner.loading.completed,6);assert.equal(next.a.winner.loading.total,6);
 assert.equal(next.a.loaded.jobs,6);assert.equal(next.a.loaded.floorCount,0);
 assert.deepEqual([next.a.loaded.hpRate,next.a.loaded.enemyAttackRate],[1,1]);
 assert.deepEqual(next.a.loaded.spawn.map(s=>[s.x,s.y]),[[494.1,553.85],[757.1,553.85]]);
 assert.deepEqual(e.loading.map(r=>[r.id,r.seat]),[["naruto",1],["kenpachi",2],["kon",1],["yachiru",2],["zoulang",null],[null,null]]);
 assert.deepEqual(e.assistOwners,{p1:"kon",p2:"yachiru",independent:true});
 assert.equal(e.clockOrigin,"winner");assert.equal(e.clockHandoff.sameClock,true);
 assert.deepEqual(e.clockHandoff.before,won.a.seriesClock.clock);
 const {before,after}=e.clockHandoff;
 assert.deepEqual([after.round,after.gameTime,after.renderTimeFrame,after.renderAnimateFrame,after.renderAnimateGap],[1,after.gameTimeMax,before.renderTimeFrame,before.renderAnimateFrame,1]);
 assert.deepEqual(e.cast.map(a=>[a.id,a.hp,a.hpMax]),[["naruto",500,500],["kenpachi",500,500]]);
 assert.deepEqual(e.events.filter(x=>x.type==="actor-intro").map(x=>[x.id,x.startFrame,x.idleFrame]),[["naruto",1118,1179],["kenpachi",1145,1190]]);
 assert.deepEqual(e.events.filter(x=>x.type==="intro-idle").map(x=>[x.id,x.sourceFrame]),[["naruto",1179],["kenpachi",1190]]);
 assert(e.events.some(x=>x.type==="intro-sound"&&x.id==="kenpachi"&&x.frame===1151&&x.samples===11846));
 assert(e.events.some(x=>x.type==="intro-sound"&&x.id==="naruto"&&x.frame===1121&&x.samples===9792));
 assert(media.draw.naruto>0&&media.draw.kenpachi>0&&media.draw.winnerFace>0);
 assert(media.audio.some(([n,hz,c,loop])=>n===11846&&hz===11025&&c===1&&!loop));
 assert(e.finished&&e.opening&&e.hud&&!e.playable&&e.ground===null);
 assert.equal(await p.evaluate(()=>window.missionDraws),4);
 assert.match(next.notice,/实战尚未接入/);
 if(shot)await p.screenshot({path:shot});
 const generation=next.t.generation;await p.getByRole("button",{name:"返回标题"}).tap();
 await wait(v=>v.t?.generation>generation&&v.t.phase==="title","actual R4 boundary back to title");
 assert.equal(await p.evaluate(()=>window.missionDraws),4);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({fourthTitleReturn:{generation:generation+1,score:next.a.mission.score,draws:4}}));
}
