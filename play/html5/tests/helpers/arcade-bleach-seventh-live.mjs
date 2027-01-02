// R7/R8 source-controlled representatives only after the prior series/Winner.
// No HP, positioning, actor, clock or outcome assignment.
import assert from "node:assert/strict";
export function installArcadeBleachSeventhProbe({attackLine,bgmLine,dieRateLine,eighth=false,compact=false}={}){
 const stage=eighth?7:6,enemy=eighth?"aizen":"yin",channel=eighth?"bvnStockBleachEighthIntro":"bvnStockBleachSeventhIntro",key=eighth?"R8":"R7";
 const sizes=[[172,2737],[54,223],[52,160],[1518,160],[42,628],...(eighth?[[928,2203],[928,655],[186,3077]]:[[60,816],[61,162],[61,506]])];
 const paint=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 const draw={naruto:0,[enemy]:0,winnerFace:0,narutoJ:0,narutoHurt:0,[enemy+"J"]:0,[enemy+"Hurt"]:0,ko:0,narutoWin:0},audio=[],rows=[],keys=[];
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  const ret=Reflect.apply(paint,this,[im,...a]);if(this.canvas.id!=="duel")return ret;
  const [w,h]=[im.width,im.height],mission=window.missionDraws,face=w===300&&h===250;
  if(compact&&!(mission===stage&&face||mission===stage+1&&a.length===8&&sizes.some(([x,y])=>w===x&&h===y)))return ret;
  const ar=!compact||face?window.bvnStockArcadeEvidence:null,e=!compact||mission===stage+1?window[channel]:null;
  if(ar?.mission?.index===stage-1&&ar.phase==="winner"&&w===300&&h===250)draw.winnerFace++;
  if(e&&a.length===8){
   if(e.cast[0].actionState===60&&w===172&&h===2737)draw.naruto++;
   if(e.cast[1].actionState===60&&w===(eighth?928:60)&&h===(eighth?2203:816))draw[enemy]++;
   const g=e.ground;if(g){
    if(w===54&&h===223&&g.p1.active==="attack")draw.narutoJ++;
    if(w===52&&h===160&&g.p1.active==="hurt")draw.narutoHurt++;
    if(w===(eighth?928:61)&&h===(eighth?655:162)&&g.p2.candidateJ)draw[enemy+"J"]++;
    if(w===(eighth?186:61)&&h===(eighth?3077:506)&&g.p2.pose==="hurt")draw[enemy+"Hurt"]++;
    if(w===1518&&h===160&&g.phase==="ko-result")draw.ko++;
    if(w===42&&h===628&&g.settle?.pose?.id==="naruto")draw.narutoWin++;
   }
  }return ret;
 };
 AudioBufferSourceNode.prototype.start=function(...args){
  const b=this.buffer;if(b&&(!compact||window.missionDraws===stage+1)&&(window[channel]||window.bvnStockArcadeEvidence?.mission?.index===stage))audio.push([b.length,b.sampleRate,b.numberOfChannels,this.loop]);
  return Reflect.apply(start,this,args);
 };
 for(const type of ["keydown","keyup"])addEventListener(type,e=>{if(e.isTrusted&&(!compact||window.missionDraws===stage+1)&&["KeyA","KeyD","KeyJ"].includes(e.code)&&window[channel]?.playable)keys.push([type,e.code]);});
 Object.defineProperty(window,"__bvn"+key+"Witness",{value:()=>({draw:{...draw},audio:audio.slice(),rows:rows.slice(),keys:keys.slice()})});
 Object.defineProperty(window,"__bvn"+key+"Control",{value:({stack,missionDraws})=>{
  if(missionDraws!==stage+1)return null;
  const a=window.bvnStockArcadeEvidence;if(a?.mission?.index!==stage||a.mission.p2.fighter!==enemy)return null;
  if(stack.includes("stock-arcade-candidate-intro.mjs:"+bgmLine+":")&&stack.includes("mountStockArcadeCandidateIntro")){
   rows.push({kind:"bgm",roll:.95});return .95;
  }
  const e=window[channel],g=e?.ground;if(!g||g.p1.actorSymbol!==737||g.p2.actorSymbol!==(eighth?638:435))return null;
  if(g.phase==="ko-result"&&stack.includes("local-duel-ko-runtime.mjs:"+dieRateLine+":")){
   rows.push({kind:"dieVoiceDraw",round:g.round,tick:g.tick});return null;
  }
  if(!attackLine||!e.playable||!stack.includes(eighth?"sampleArcadeBleachEighthNeutral":"sampleArcadeBleachSeventhNeutral"))return null;
  const caller=Number(stack.match(/at sampleNeutral[^\n]*stock-arcade-candidate-ai\.mjs:(\d+):\d+/)?.[1]);
  const first=g.contacts.some(h=>h.round===1&&h.kind==="hit"&&h.attacker==="p1"&&h.hitVO?.id==="k1");
  const counter=g.contacts.some(h=>h.round===1&&h.kind==="hit"&&h.attacker==="p2"&&h.hitVO?.id==="k1");
  const attack=caller===attackLine&&g.round===1&&first&&!counter&&g.phase==="battle"&&g.p1.actionState===0&&g.p2.actionState===0&&["idle","walk"].includes(g.p2.pose)&&g.p1.y===(eighth?572:570)&&g.p2.y===(eighth?572:570)&&Math.abs(g.p1.x-g.p2.x)<=100;
  const roll=attack?.0499:.95;rows.push({kind:"cpu",tick:g.tick,round:g.round,caller,roll,attack});return roll;
 }});
}
export async function runArcadeBleachSeventhOpening(p,{read,wait,tap,proof,errors=[],shot,winnerShot}){
 const won=await wait(v=>v.a.phase==="winner","actual R6 native Naruto Winner");
 assert.deepEqual(won.a.series,proof.receipt);assert.equal(won.a.seriesClock.sourceIndex,5);
 assert.equal(won.a.winner.score,proof.score);assert.equal(won.a.mission.score,proof.score);
 assert.equal(await p.evaluate(()=>window.missionDraws),6);
 await wait(v=>v.a.winner?.phase==="choices","actual R6 F92 Winner");
 console.log(JSON.stringify({sixthActualWinner:(await read()).a}));
 if(winnerShot)await p.screenshot({path:winnerShot});
 await tap(400,552);assert.equal((await read()).a.winner.phase,"transition");
 const next=await wait(v=>["bleach-seventh-active","bleach-seventh-round-boundary","next-stage-boundary"].includes(v.a.phase),"original R7 six signed jobs and both native intros");
 const e=next.r7,media=await p.evaluate(()=>window.__bvnR7Witness());
 console.log(JSON.stringify({seventhActualIntro:{arcade:next.a,prior:won.a.seriesClock,intro:e,media,draws:await p.evaluate(()=>window.missionDraws)}}));
 assert.equal(next.a.mission.index,6);assert.deepEqual(next.a.mission.p2,{fighter:"yin",assister:"grimmjow"});
 assert.deepEqual(next.a.mission.enemyPool,["ulquiorra","yin"]);assert.equal(next.a.mission.map,"jingyantin");assert.equal(next.a.mission.score,proof.score+4000);
 assert.equal(next.a.winner.loading.completed,6);assert.equal(next.a.winner.loading.total,6);assert.equal(next.a.loaded.jobs,6);assert.equal(next.a.loaded.floorCount,11);
 assert.deepEqual([next.a.loaded.hpRate,next.a.loaded.enemyAttackRate],[1,1]);assert.deepEqual(next.a.loaded.spawn.map(s=>[s.x,s.y]),[[374.1,569.85],[637.1,569.85]]);
 assert.deepEqual(e.loading.map(r=>[r.id,r.seat]),[["naruto",1],["yin",2],["kon",1],["grimmjow",2],["jingyantin",null],[null,null]]);
 assert.deepEqual(e.assistOwners,{p1:"kon",p2:"grimmjow",independent:true});assert.equal(e.clockOrigin,"winner");assert.equal(e.clockHandoff.sameClock,true);
 assert.deepEqual(e.clockHandoff.before,won.a.seriesClock.clock);const {before,after}=e.clockHandoff;
 assert.deepEqual([after.round,after.gameTime,after.renderTimeFrame,after.renderAnimateFrame,after.renderAnimateGap],[1,after.gameTimeMax,before.renderTimeFrame,before.renderAnimateFrame,1]);
 assert.deepEqual(e.cast.map(a=>[a.id,a.hp,a.hpMax,a.y]),[["naruto",500,500,570],["yin",500,500,570]]);
 assert.equal(e.music,"map");assert.deepEqual(media.rows.filter(r=>r.kind==="bgm"),[{kind:"bgm",roll:.95}]);
 assert.deepEqual(e.events.filter(x=>x.type==="actor-intro").map(x=>[x.id,x.startFrame,x.idleFrame]),[["naruto",1118,1179],["yin",1026,1073]]);
 assert.deepEqual(e.events.filter(x=>x.type==="intro-idle").map(x=>[x.id,x.sourceFrame]),[["naruto",1179],["yin",1073]]);
 assert.deepEqual(e.events.filter(x=>x.type==="intro-sound"&&x.id==="yin").map(x=>[x.frame,x.samples]),[[1029,16301]]);
 assert(e.events.some(x=>x.type==="intro-sound"&&x.id==="naruto"&&x.frame===1121&&x.samples===9792));
 assert(media.draw.naruto>0&&media.draw.yin>0&&media.draw.winnerFace>0);
 assert(media.audio.some(([s,h,c,loop])=>s===16301&&h===22050&&c===1&&!loop));
 assert(media.audio.some(([s,h,c,loop])=>s===479808&&h===16000&&c===2&&loop),"original Jingyantin wind music");
 assert(e.finished&&e.opening&&e.hud);assert.equal(await p.evaluate(()=>window.missionDraws),7);
 if(shot)await p.screenshot({path:shot});assert.equal(next.a.phase,"bleach-seventh-active");
 assert(e.playable&&e.ground);assert.deepEqual([e.ground.p1.actorSymbol,e.ground.p2.actorSymbol,e.ground.p2.heavy],[737,435,2]);
 assert.match(next.notice,/普通移动与攻击/);assert.deepEqual(errors,[]);return next;
}

export async function runArcadeBleachEighthOpening(p,{read,wait,tap,proof,errors=[],shot,winnerShot}){
 const won=await wait(v=>v.a.phase==="winner","actual R7 native Naruto Winner");
 assert.deepEqual(won.a.series,proof.receipt);assert.equal(won.a.seriesClock.sourceIndex,6);
 assert.equal(won.a.winner.score,proof.score);assert.equal(won.a.mission.score,proof.score);
 assert.equal(await p.evaluate(()=>window.missionDraws),7);
 const choice=await wait(v=>v.a.winner?.phase==="choices","actual R7 F92 Winner");
 assert.equal(choice.a.winner.frame,92);
 console.log(JSON.stringify({seventhActualWinner:choice.a}));
 if(winnerShot)await p.screenshot({path:winnerShot});
 await tap(400,552);assert.equal((await read()).a.winner.phase,"transition");
 const next=await wait(v=>["bleach-eighth-active","bleach-eighth-round-boundary","next-stage-boundary"].includes(v.a.phase),"original R8 six signed jobs and both native intros");
 const e=next.r8,media=await p.evaluate(()=>window.__bvnR8Witness());
 console.log(JSON.stringify({eighthActualIntro:{arcade:next.a,prior:won.a.seriesClock,intro:e,media,draws:await p.evaluate(()=>window.missionDraws)}}));
 assert.equal(next.a.mission.index,7);assert.deepEqual(next.a.mission.p2,{fighter:"aizen",assister:"yin"});
 assert.deepEqual(next.a.mission.enemyPool,["aizen"]);assert.equal(next.a.mission.map,"shuangji");assert.equal(next.a.mission.score,proof.score+4000);
 assert.equal(next.a.winner.loading.completed,6);assert.equal(next.a.winner.loading.total,6);assert.equal(next.a.loaded.jobs,6);assert.equal(next.a.loaded.floorCount,3);
 assert.deepEqual([next.a.loaded.hpRate,next.a.loaded.enemyAttackRate],[1,1]);assert.deepEqual(next.a.loaded.spawn.map(s=>[s.x,s.y]),[[374.1,571.85],[637.1,571.85]]);
 assert.deepEqual(e.loading.map(r=>[r.id,r.seat]),[["naruto",1],["aizen",2],["kon",1],["yin",2],["shuangji",null],[null,null]]);
 assert.deepEqual(e.assistOwners,{p1:"kon",p2:"yin",independent:true});assert.equal(e.clockOrigin,"winner");assert.equal(e.clockHandoff.sameClock,true);
 assert.deepEqual(e.clockHandoff.before,won.a.seriesClock.clock);const {before,after}=e.clockHandoff;
 assert.deepEqual([after.round,after.gameTime,after.renderTimeFrame,after.renderAnimateFrame,after.renderAnimateGap],[1,after.gameTimeMax,before.renderTimeFrame,before.renderAnimateFrame,1]);
 assert.deepEqual(e.cast.map(a=>[a.id,a.hp,a.hpMax,a.y]),[["naruto",500,500,572],["aizen",500,500,572]]);
 // fighter.xml assigns Aizen bleachboss.mp3 at rate 1, so .95 still selects the fighter.
 assert.equal(e.music,"aizen");assert.deepEqual(media.rows.filter(r=>r.kind==="bgm"),[{kind:"bgm",roll:.95}]);
 assert.deepEqual(e.events.filter(x=>x.type==="actor-intro").map(x=>[x.id,x.startFrame,x.idleFrame]),[["naruto",1118,1179],["aizen",1550,1608]]);
 assert.deepEqual(e.events.filter(x=>x.type==="intro-idle").map(x=>[x.id,x.sourceFrame]),[["naruto",1179],["aizen",1608]]);
 assert.deepEqual(e.events.filter(x=>x.type==="intro-sound"&&x.id==="aizen").map(x=>[x.frame,x.samples]),[[1553,23040],[1566,24012]]);
 assert(e.events.some(x=>x.type==="intro-sound"&&x.id==="naruto"&&x.frame===1121&&x.samples===9792));
 assert(media.draw.naruto>0&&media.draw.aizen>0&&media.draw.winnerFace>0);
 for(const n of [23040,24012])assert(media.audio.some(([s,h,c,loop])=>s===n&&h===22050&&c===1&&!loop));
 assert.deepEqual(media.audio.filter(a=>a[3]),[[893952,16000,2,true]],"original Aizen boss loop");
 assert(e.finished&&e.opening&&e.hud);assert.equal(await p.evaluate(()=>window.missionDraws),8);
 if(shot)await p.screenshot({path:shot});assert.equal(next.a.phase,"bleach-eighth-active");
 assert(e.playable&&e.ground);assert.deepEqual([e.ground.p1.actorSymbol,e.ground.p2.actorSymbol,e.ground.p2.heavy],[737,638,3]);
 assert.match(next.notice,/普通移动与攻击/);assert.deepEqual(errors,[]);return next;
}
