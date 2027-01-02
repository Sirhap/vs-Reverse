// Observes real R4 -> R5 native route, never assigns game state or bypasses
// the genuine previous Arcade outcome. The main fixture owns trusted keys
// and the original source random for the single fifth draw.
import assert from "node:assert/strict";

export function installArcadeBleachFifthProbe({attackLine=null,compact=false}={}){
 const paint=CanvasRenderingContext2D.prototype.drawImage,shift=CanvasRenderingContext2D.prototype.translate,start=AudioBufferSourceNode.prototype.start;
 const draw={naruto:0,full:0,winnerFace:0,narutoJ:0,narutoHurt:0,fullJ:0,fullHurt:0,ko:0,narutoWin:0},audio=[],shifts=[],rows=[],keys=[];
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  const value=Reflect.apply(paint,this,[im,...a]);if(this.canvas.id!=="duel")return value;
  const [w,h]=[im.width,im.height],mission=window.missionDraws;
  if(compact&&!(mission===4&&w===300&&h===250||mission===5))return value;
  if(w===300&&h===250){
   const ar=window.bvnStockArcadeEvidence;if(ar?.mission?.index===3&&ar.phase==="winner")draw.winnerFace++;
  }else if((!compact||mission===5)&&a.length===8&&[[172,2737],[466,2445],[54,223],[52,160],[95,340],[329,2509],[1518,160],[42,628]].some(([x,y])=>x===w&&y===h)){
   const e=window.bvnStockBleachFifthIntro;
   if(e?.cast[0].actionState===60&&w===172&&h===2737)draw.naruto++;
   if(e?.cast[1].actionState===60&&w===466&&h===2445)draw.full++;
   const g=e?.ground;if(g){
    if(w===54&&h===223&&g.p1.active==="attack")draw.narutoJ++;
    if(w===52&&h===160&&g.p1.active==="hurt")draw.narutoHurt++;
    if(w===95&&h===340&&g.p2.candidateJ)draw.fullJ++;
    if(w===329&&h===2509&&g.p2.pose==="hurt")draw.fullHurt++;
    if(w===1518&&h===160&&g.phase==="ko-result")draw.ko++;
    if(w===42&&h===628&&g.settle?.pose?.id==="naruto")draw.narutoWin++;
   }
  }
  return value;
 };
 CanvasRenderingContext2D.prototype.translate=function(x,y){
  if((!compact||window.missionDraws===5)&&this.canvas.id==="duel"&&x===0&&Number.isFinite(y)&&y!==0&&Math.abs(y)<=6){
   const e=window.bvnStockBleachFifthIntro;
   if(e?.cast[1].actionState===60&&e.cast[1].frame>=989&&e.cast[1].frame<1040)shifts.push({frame:e.cast[1].frame,x,y});
  }
  return Reflect.apply(shift,this,[x,y]);
 };
 AudioBufferSourceNode.prototype.start=function(...args){
  const b=this.buffer;if(b&&(!compact||window.missionDraws===5)&&window.bvnStockBleachFifthIntro)audio.push([b.length,b.sampleRate,b.numberOfChannels,this.loop]);
  return Reflect.apply(start,this,args);
 };
 for(const type of ["keydown","keyup"])addEventListener(type,e=>{if(e.isTrusted&&(!compact||window.missionDraws===5)&&["KeyA","KeyD","KeyJ"].includes(e.code)&&window.bvnStockBleachFifthIntro?.playable)keys.push([type,e.code]);});
 Object.defineProperty(window,"__bvnR5Witness",{value:()=>({draw:{...draw},audio:audio.slice(),shifts:shifts.slice(),rows:rows.slice(),keys:keys.slice()})});
 Object.defineProperty(window,"__bvnR5Control",{value:({stack,missionDraws})=>{
  if(!attackLine||missionDraws!==5)return null;
  const source=stack.includes("sampleArcadeBleachFifthNeutral"),death=stack.includes("original-stock-ichigo-xuhua.mjs")&&stack.includes("local-duel-ko-runtime.mjs");
  if(!source&&!death)return null;
  const a=window.bvnStockArcadeEvidence,e=window.bvnStockBleachFifthIntro,g=e?.ground;
  if(a?.mission?.index!==4||e?.id!=="ichigo_xuhua"||!g||g.p1.actorSymbol!==737||g.p2.actorSymbol!==2310)return null;
  if(death&&g.phase==="ko-result"){rows.push({kind:"dieVoiceDraw",round:g.round,tick:g.tick});return null;}
  if(!source||!e.playable)return null;
  const caller=Number(stack.match(/at sampleNeutral[^\n]*stock-arcade-candidate-ai\.mjs:(\d+):\d+/)?.[1]);
  const first=g.contacts.some(h=>h.round===1&&h.kind==="hit"&&h.attacker==="p1"&&h.hitVO?.id==="k1");
  const counter=g.contacts.some(h=>h.round===1&&h.kind==="hit"&&h.attacker==="p2"&&h.hitVO?.id==="k1");
  const attack=caller===attackLine&&g.round===1&&first&&!counter&&g.phase==="battle"&&g.p1.actionState===0&&g.p2.actionState===0&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<=100;
  const roll=attack?.0499:.95;rows.push({kind:"cpu",tick:g.tick,round:g.round,caller,roll,attack});return roll;
 }});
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
 const next=await wait(v=>["bleach-fifth-active","bleach-fifth-round-boundary","next-stage-boundary"].includes(v.a.phase),"actual original R5 six signed jobs and both native intros");
 const e=next.r5,media=await p.evaluate(()=>window.__bvnR5Witness());
 console.log(JSON.stringify({fifthActualIntro:{arcade:next.a,prior:won.a.seriesClock,intro:e,media,draws:await p.evaluate(()=>window.missionDraws)}}));
 assert.equal(next.a.phase,"bleach-fifth-active");assert.equal(next.a.mission.index,4);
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
 assert(e.finished&&e.opening&&e.hud&&e.playable&&e.ground);
 assert.deepEqual([e.ground.p1.actorSymbol,e.ground.p2.actorSymbol,e.ground.p2.heavy],[737,2310,4]);
 assert.equal(await p.evaluate(()=>window.missionDraws),5);assert.match(next.notice,/普通移动与攻击/);
 if(shot)await p.screenshot({path:shot});
 assert.deepEqual(errors,[]);return next;
}
