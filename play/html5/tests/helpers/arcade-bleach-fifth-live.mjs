// Observes real R4 -> R5 native route, never assigns game state or bypasses
// the genuine previous Arcade outcome. The main fixture owns trusted keys
// and the original source random for the single fifth draw.
import assert from "node:assert/strict";

export function installArcadeBleachFifthProbe(){
 const paint=CanvasRenderingContext2D.prototype.drawImage,shift=CanvasRenderingContext2D.prototype.translate,start=AudioBufferSourceNode.prototype.start;
 const draw={naruto:0,full:0,winnerFace:0},audio=[],shifts=[];
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  const value=Reflect.apply(paint,this,[im,...a]);if(this.canvas.id!=="duel")return value;
  const [w,h]=[im.width,im.height];
  if(w===300&&h===250){
   const ar=window.bvnStockArcadeEvidence;if(ar?.mission?.index===3&&ar.phase==="winner")draw.winnerFace++;
  }else if(a.length===8&&(w===172&&h===2737||w===466&&h===2445)){
   const e=window.bvnStockBleachFifthIntro;
   if(e?.cast[0].actionState===60&&w===172&&h===2737)draw.naruto++;
   if(e?.cast[1].actionState===60&&w===466&&h===2445)draw.full++;
  }
  return value;
 };
 CanvasRenderingContext2D.prototype.translate=function(x,y){
  if(this.canvas.id==="duel"&&x===0&&Number.isFinite(y)&&y!==0&&Math.abs(y)<=6){
   const e=window.bvnStockBleachFifthIntro;
   if(e?.cast[1].actionState===60&&e.cast[1].frame>=989&&e.cast[1].frame<1040)shifts.push({frame:e.cast[1].frame,x,y});
  }
  return Reflect.apply(shift,this,[x,y]);
 };
 AudioBufferSourceNode.prototype.start=function(...args){
  const b=this.buffer;if(b&&window.bvnStockBleachFifthIntro)audio.push([b.length,b.sampleRate,b.numberOfChannels,this.loop]);
  return Reflect.apply(start,this,args);
 };
 Object.defineProperty(window,"__bvnR5Witness",{value:()=>({draw:{...draw},audio:audio.slice(),shifts:shifts.slice()})});
}

export async function runArcadeBleachFifthOpening(p,{read,wait,tap,mid,proof,errors=[],shot,winnerShot}){
 const won=await wait(v=>v.a.phase==="winner","actual Kenpachi R4 native Naruto Winner");
 assert.deepEqual(won.a.series,proof.receipt);assert.equal(won.a.seriesClock.sourceIndex,3);
 assert.equal(won.a.winner.score,129600);assert.equal(won.a.mission.score,129600);
 assert.equal(await p.evaluate(()=>window.missionDraws),4);
 await wait(v=>v.a.winner?.phase==="choices","actual R4 F92 Winner");
 await tap(682,552);await wait(v=>v.a.winner?.modal&&v.a.winner.prompt,"actual R4 TITLE confirm");
 await p.clock.runFor(240);await mid((await read()).a.winner.prompt.painted.rows[1]);
 await wait(v=>v.a.winner?.modal===false,"actual R4 TITLE NO");
 assert.equal(await p.evaluate(()=>window.missionDraws),4);
 if(winnerShot)await p.screenshot({path:winnerShot});
 await tap(400,552);assert.equal((await read()).a.winner.phase,"transition");
 assert.equal(await p.evaluate(()=>window.missionDraws),4);
 const next=await wait(v=>["bleach-fifth-round-boundary","next-stage-boundary"].includes(v.a.phase),"actual original R5 six signed jobs and both native intros");
 const e=next.r5,media=await p.evaluate(()=>window.__bvnR5Witness());
 console.log(JSON.stringify({fifthActualIntro:{arcade:next.a,prior:won.a.seriesClock,intro:e,media,draws:await p.evaluate(()=>window.missionDraws)}}));
 assert.equal(next.a.phase,"bleach-fifth-round-boundary");assert.equal(next.a.mission.index,4);
 assert.deepEqual(next.a.mission.p2,{fighter:"ichigo_xuhua",assister:"orihime"});
 assert.deepEqual(next.a.mission.enemyPool,["ichigo_xuhua"]);assert.equal(next.a.mission.map,"shihunjietongdao");assert.equal(next.a.mission.score,133600);
 assert.equal(next.a.winner.loading.completed,6);assert.equal(next.a.winner.loading.total,6);assert.equal(next.a.loaded.jobs,6);assert.equal(next.a.loaded.floorCount,0);
 assert.deepEqual([next.a.loaded.hpRate,next.a.loaded.enemyAttackRate],[1,1]);
 assert.deepEqual(next.a.loaded.spawn.map(s=>[s.x,s.y]),[[374.1,569.85],[637.1,569.85]]);
 assert.deepEqual(e.loading.map(r=>[r.id,r.seat]),[["naruto",1],["ichigo_xuhua",2],["kon",1],["orihime",2],["shihunjietongdao",null],[null,null]]);
 assert.deepEqual(e.assistOwners,{p1:"kon",p2:"orihime",independent:true});
 assert.equal(e.clockOrigin,"winner");assert.equal(e.clockHandoff.sameClock,true);
 assert.deepEqual(e.clockHandoff.before,won.a.seriesClock.clock);
 const {before,after}=e.clockHandoff;
 assert.deepEqual([after.round,after.gameTime,after.renderTimeFrame,after.renderAnimateFrame,after.renderAnimateGap],[1,after.gameTimeMax,before.renderTimeFrame,before.renderAnimateFrame,1]);
 assert.deepEqual(e.cast.map(a=>[a.id,a.hp,a.hpMax]),[["naruto",500,500],["ichigo_xuhua",500,500]]);
 assert.deepEqual(e.cast.map(a=>a.y),[570,570]);assert.equal(e.music,"ichigo_xuhua");
 assert.deepEqual(e.events.filter(x=>x.type==="actor-intro").map(x=>[x.id,x.startFrame,x.idleFrame]),[["naruto",1118,1179],["ichigo_xuhua",982,1040]]);
 assert.deepEqual(e.events.filter(x=>x.type==="intro-idle").map(x=>[x.id,x.sourceFrame]),[["naruto",1179],["ichigo_xuhua",1040]]);
 assert.deepEqual(e.events.filter(x=>x.type==="intro-sound"&&x.id==="ichigo_xuhua").map(x=>[x.frame,x.samples]),[[990,27445],[990,31505]]);
 assert(e.events.some(x=>x.type==="intro-sound"&&x.id==="naruto"&&x.frame===1121&&x.samples===9792));
 const shake=e.events.filter(x=>x.type==="intro-shake");
 assert.deepEqual(shake.map(x=>[x.id,x.frame,x.x,x.y,x.ms]),[["ichigo_xuhua",989,0,6,1000]]);
 assert(media.draw.naruto>0&&media.draw.full>0&&media.draw.winnerFace>0);
 assert(media.shifts.some(s=>s.y===6)&&media.shifts.some(s=>s.y<0),"actual opposite signed shake paints");
 const fullAudio=media.audio.filter(([samples,hz,c,loop])=>[27445,31505].includes(samples)&&hz===22050&&c===1&&!loop);
 assert.deepEqual(fullAudio,[[27445,22050,1,false],[31505,22050,1,false]]);
 assert(e.finished&&e.opening&&e.hud&&!e.playable&&e.ground===null);
 assert.equal(await p.evaluate(()=>window.missionDraws),5);assert.match(next.notice,/实战尚未接入/);
 if(shot)await p.screenshot({path:shot});
 const generation=next.t.generation;await p.getByRole("button",{name:"返回标题"}).tap();
 await wait(v=>v.t?.generation>generation&&v.t.phase==="title","actual R5 boundary back to title");
 assert.equal(await p.evaluate(()=>window.missionDraws),5);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({fifthTitleReturn:{generation:generation+1,score:next.a.mission.score,draws:5}}));
}
