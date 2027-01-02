// Browser proof only: source draws counted by the existing native fixture.
import assert from "node:assert/strict";

export function installArcadeBleachFourthProbe({attackLine=null,compact=false}={}){
 const canvas=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 const draw={naruto:0,kenpachi:0,winnerFace:0,narutoJ:0,narutoHurt:0,kenpachiJ:0,kenpachiHurt:0,ko:0,narutoWin:0},audio=[],rows=[],keys=[];
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  const value=Reflect.apply(canvas,this,[im,...a]);
  if(this.canvas.id!=="duel")return value;
  const mission=window.missionDraws,face=im.width===300&&im.height===250;
  if(compact&&!(mission===3&&face||mission===4&&a.length===8&&[[172,2737],[102,2092],[54,223],[52,160],[152,1058],[152,1084],[1518,160],[42,628]].some(([x,y])=>im.width===x&&im.height===y)))return value;
  const ar=!compact||face?window.bvnStockArcadeEvidence:null,e=!compact||mission===4?window.bvnStockBleachFourthIntro:null;
  if(ar?.mission?.index===2&&ar.phase==="winner"&&im.width===300&&im.height===250)draw.winnerFace++;
  if(e&&a.length===8){
   if(e.cast[0].actionState===60&&im.width===172&&im.height===2737)draw.naruto++;
   if(e.cast[1].actionState===60&&im.width===102&&im.height===2092)draw.kenpachi++;
   const g=e.ground;if(g){
    if(im.width===54&&im.height===223&&g.p1.active==="attack")draw.narutoJ++;
    if(im.width===52&&im.height===160&&g.p1.active==="hurt")draw.narutoHurt++;
    if(im.width===152&&im.height===1058&&g.p2.candidateJ)draw.kenpachiJ++;
    if(im.width===152&&im.height===1084&&g.p2.pose==="hurt")draw.kenpachiHurt++;
    if(im.width===1518&&im.height===160&&g.phase==="ko-result")draw.ko++;
    if(im.width===42&&im.height===628&&g.settle?.pose?.id==="naruto")draw.narutoWin++;
   }
  }
  return value;
 };
 AudioBufferSourceNode.prototype.start=function(...args){
  const b=this.buffer;if((!compact||window.missionDraws===4)&&window.bvnStockBleachFourthIntro&&b)audio.push([b.length,b.sampleRate,b.numberOfChannels,this.loop]);
  return Reflect.apply(start,this,args);
 };
 for(const type of ["keydown","keyup"])addEventListener(type,e=>{if(e.isTrusted&&(!compact||window.missionDraws===4)&&window.bvnStockBleachFourthIntro?.playable&&["KeyA","KeyD","KeyJ"].includes(e.code))keys.push([type,e.code]);});
 Object.defineProperty(window,"__bvnR4Witness",{value:()=>({draw:{...draw},audio:audio.slice(),rows:rows.slice(),keys:keys.slice()})});
 Object.defineProperty(window,"__bvnR4Control",{value:({stack,missionDraws})=>{
  const a=window.bvnStockArcadeEvidence,e=window.bvnStockBleachFourthIntro,g=e?.ground;
  if(!attackLine||missionDraws!==4||!stack.includes("sampleArcadeBleachFourthNeutral")||a?.mission?.index!==3||e?.id!=="kenpachi"||
    !g||!e.playable||g.p1.actorSymbol!==737||g.p2.actorSymbol!==503)return null;
  const caller=Number(stack.match(/at sampleNeutral[^\n]*stock-arcade-candidate-ai\.mjs:(\d+):\d+/)?.[1]);
  const first=g.contacts.some(h=>h.round===1&&h.kind==="hit"&&h.attacker==="p1"&&h.hitVO?.id==="k1");
  const counter=g.contacts.some(h=>h.round===1&&h.kind==="hit"&&h.attacker==="p2"&&h.hitVO?.id==="k1");
  const attack=caller===attackLine&&g.round===1&&first&&!counter&&g.phase==="battle"&&g.p1.actionState===0&&
    g.p2.actionState===0&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<=100;
  const roll=attack?.0499:.95;rows.push({tick:g.tick,round:g.round,caller,roll,attack});return roll;
 }});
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
 const next=await wait(v=>["bleach-fourth-active","bleach-fourth-round-boundary","next-stage-boundary"].includes(v.a.phase),"actual original R4 six signed jobs and both native intros");
 const e=next.r4,media=await p.evaluate(()=>window.__bvnR4Witness());
 console.log(JSON.stringify({fourthActualIntro:{arcade:next.a,prior:won.a.seriesClock,intro:e,media,draws:await p.evaluate(()=>window.missionDraws)}}));
 assert.equal(next.a.phase,"bleach-fourth-active");assert.equal(next.a.mission.index,3);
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
 assert(e.finished&&e.opening&&e.hud&&e.playable&&e.ground);
 assert.deepEqual([e.ground.p1.actorSymbol,e.ground.p2.actorSymbol,e.ground.p2.heavy],[737,503,5]);
 assert.equal(await p.evaluate(()=>window.missionDraws),4);
 assert.match(next.notice,/普通移动与攻击/);
 if(shot)await p.screenshot({path:shot});
 assert.deepEqual(errors,[]);return next;
}
