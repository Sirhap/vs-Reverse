// The real prior R5 result authorizes this stage. These observers do not
// assign positions, health, time, or results; all contacts use actual keys.
import assert from "node:assert/strict";

export function installArcadeBleachSixthProbe({attackLine,bgmLine,dieRateLine,compact=false}={}){
 const paint=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect,start=AudioBufferSourceNode.prototype.start;
 const draw={naruto:0,ice:0,shine:0,winnerFace:0,narutoJ:0,narutoHurt:0,iceJ:0,iceHurt:0,ko:0,narutoWin:0},audio=[],rows=[],keys=[];
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  const ret=Reflect.apply(paint,this,[im,...a]);if(this.canvas.id!=="duel")return ret;
  const [w,h]=[im.width,im.height],mission=window.missionDraws,face=w===300&&h===250;
  if(compact&&!(mission===5&&face||mission===6&&a.length===8&&[[172,2737],[382,3858],[54,223],[52,160],[164,369],[163,2306],[1518,160],[42,628]].some(([x,y])=>w===x&&h===y)))return ret;
  const ar=!compact||face?window.bvnStockArcadeEvidence:null,e=!compact||mission===6?window.bvnStockBleachSixthIntro:null;
  if(ar?.mission?.index===4&&ar.phase==="winner"&&w===300&&h===250)draw.winnerFace++;
  if(e&&a.length===8){
   if(e.cast[0].actionState===60&&w===172&&h===2737)draw.naruto++;
   if(e.cast[1].actionState===60&&w===382&&h===3858)draw.ice++;
   const g=e.ground;
   if(g){
    if(w===54&&h===223&&g.p1.active==="attack")draw.narutoJ++;
    if(w===52&&h===160&&g.p1.active==="hurt")draw.narutoHurt++;
    if(w===164&&h===369&&g.p2.candidateJ)draw.iceJ++;
    if(w===163&&h===2306&&g.p2.pose==="hurt")draw.iceHurt++;
    if(w===1518&&h===160&&g.phase==="ko-result")draw.ko++;
    if(w===42&&h===628&&g.settle?.pose?.id==="naruto")draw.narutoWin++;
   }
  }
  return ret;
 };
 CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){if(compact&&(window.missionDraws!==6||this.canvas.id!=="duel"||w!==800||h!==600||this.globalCompositeOperation!=="lighter"||this.globalAlpha<=0||this.globalAlpha>.3))return Reflect.apply(fill,this,[x,y,w,h]);const e=window.bvnStockBleachSixthIntro;if(this.canvas.id==="duel"&&e?.cast[1].actionState===60&&e.cast[1].frame>=1120&&e.cast[1].frame<1135&&this.globalCompositeOperation==="lighter"&&this.globalAlpha>0&&this.globalAlpha<=.3&&w===800&&h===600)draw.shine++;return Reflect.apply(fill,this,[x,y,w,h]);};
 AudioBufferSourceNode.prototype.start=function(...args){
  const b=this.buffer;
  if(b&&(!compact||window.missionDraws===6)&&(window.bvnStockBleachSixthIntro||window.bvnStockArcadeEvidence?.mission?.index===5))audio.push([b.length,b.sampleRate,b.numberOfChannels,this.loop]);
  return Reflect.apply(start,this,args);
 };
 for(const type of ["keydown","keyup"])addEventListener(type,e=>{if(e.isTrusted&&(!compact||window.missionDraws===6)&&["KeyA","KeyD","KeyJ"].includes(e.code)&&window.bvnStockBleachSixthIntro?.playable)keys.push([type,e.code]);});
 Object.defineProperty(window,"__bvnR6Witness",{value:()=>({draw:{...draw},audio:audio.slice(),rows:rows.slice(),keys:keys.slice()})});
 Object.defineProperty(window,"__bvnR6Control",{value:({stack,missionDraws})=>{
  if(missionDraws!==6)return null;
  const a=window.bvnStockArcadeEvidence;
  if(a?.mission?.index!==5||a.mission.p2.fighter!=="toushirou_wanjie")return null;
  if(stack.includes("stock-arcade-candidate-intro.mjs:"+bgmLine+":")&&stack.includes("mountStockArcadeCandidateIntro")){
   rows.push({kind:"bgm",roll:.95});return .95; // original .9 fighter rate -> source map wind
  }
  const e=window.bvnStockBleachSixthIntro,g=e?.ground;
  if(!g||g.p1.actorSymbol!==737||g.p2.actorSymbol!==894)return null;
  if(g.phase==="ko-result"&&stack.includes("local-duel-ko-runtime.mjs:"+dieRateLine+":")){
   rows.push({kind:"dieVoiceDraw",round:g.round,tick:g.tick});return null;
  }
  if(!attackLine||!e.playable||!stack.includes("sampleArcadeBleachSixthNeutral"))return null;
  const caller=Number(stack.match(/at sampleNeutral[^\n]*stock-arcade-candidate-ai\.mjs:(\d+):\d+/)?.[1]);
  const first=g.contacts.some(h=>h.round===1&&h.kind==="hit"&&h.attacker==="p1"&&h.hitVO?.id==="k1");
  const counter=g.contacts.some(h=>h.round===1&&h.kind==="hit"&&h.attacker==="p2"&&h.hitVO?.id==="k1");
  const attack=caller===attackLine&&g.round===1&&first&&!counter&&g.phase==="battle"&&g.p1.actionState===0&&g.p2.actionState===0&&["idle","walk"].includes(g.p2.pose)&&g.p1.y===572&&g.p2.y===572&&Math.abs(g.p1.x-g.p2.x)<=100;
  const roll=attack?.0499:.95;rows.push({kind:"cpu",tick:g.tick,round:g.round,caller,roll,attack});return roll;
 }});
}

export async function runArcadeBleachSixthOpening(p,{read,wait,tap,mid,proof,errors=[],shot,winnerShot}){
 const won=await wait(v=>v.a.phase==="winner","actual R5 native Naruto Winner");
 assert.deepEqual(won.a.series,proof.receipt);assert.equal(won.a.seriesClock.sourceIndex,4);
 assert.equal(won.a.winner.score,152800);assert.equal(won.a.mission.score,152800);
 assert.equal(await p.evaluate(()=>window.missionDraws),5);
 await wait(v=>v.a.winner?.phase==="choices","actual R5 F92 Winner");
 await tap(682,552);await wait(v=>v.a.winner?.modal&&v.a.winner.prompt,"actual R5 TITLE confirm");
 await p.clock.runFor(240);await mid((await read()).a.winner.prompt.painted.rows[1]);
 await wait(v=>v.a.winner?.modal===false,"actual R5 TITLE NO");
 assert.equal(await p.evaluate(()=>window.missionDraws),5);
 if(winnerShot)await p.screenshot({path:winnerShot});
 await tap(400,552);assert.equal((await read()).a.winner.phase,"transition");
 const next=await wait(v=>["bleach-sixth-active","bleach-sixth-round-boundary","next-stage-boundary"].includes(v.a.phase),"actual original R6 six signed jobs and both native intros");
 const e=next.r6,media=await p.evaluate(()=>window.__bvnR6Witness());
 console.log(JSON.stringify({sixthActualIntro:{arcade:next.a,prior:won.a.seriesClock,intro:e,media,draws:await p.evaluate(()=>window.missionDraws)}}));
 assert.equal(next.a.mission.index,5);assert.deepEqual(next.a.mission.p2,{fighter:"toushirou_wanjie",assister:"kenpachi"});
 assert.deepEqual(next.a.mission.enemyPool,["toushirou_wanjie","byakuya_wanjie","mayuri"]);assert.equal(next.a.mission.map,"shuangji");assert.equal(next.a.mission.score,156800);
 assert.equal(next.a.winner.loading.completed,6);assert.equal(next.a.winner.loading.total,6);assert.equal(next.a.loaded.jobs,6);assert.equal(next.a.loaded.floorCount,3);
 assert.deepEqual([next.a.loaded.hpRate,next.a.loaded.enemyAttackRate],[1,1]);assert.deepEqual(next.a.loaded.spawn.map(s=>[s.x,s.y]),[[374.1,571.85],[637.1,571.85]]);
 assert.deepEqual(e.loading.map(r=>[r.id,r.seat]),[["naruto",1],["toushirou_wanjie",2],["kon",1],["kenpachi",2],["shuangji",null],[null,null]]);
 assert.deepEqual(e.assistOwners,{p1:"kon",p2:"kenpachi",independent:true});assert.equal(e.clockOrigin,"winner");assert.equal(e.clockHandoff.sameClock,true);
 assert.deepEqual(e.clockHandoff.before,won.a.seriesClock.clock);const {before,after}=e.clockHandoff;
 assert.deepEqual([after.round,after.gameTime,after.renderTimeFrame,after.renderAnimateFrame,after.renderAnimateGap],[1,after.gameTimeMax,before.renderTimeFrame,before.renderAnimateFrame,1]);
 assert.deepEqual(e.cast.map(a=>[a.id,a.hp,a.hpMax,a.y]),[["naruto",500,500,572],["toushirou_wanjie",500,500,572]]);
 assert.equal(e.music,"map");assert.deepEqual(media.rows.filter(r=>r.kind==="bgm"),[{kind:"bgm",roll:.95}]);
 assert.deepEqual(e.events.filter(x=>x.type==="actor-intro").map(x=>[x.id,x.startFrame,x.idleFrame]),[["naruto",1118,1179],["toushirou_wanjie",1120,1187]]);
 assert.deepEqual(e.events.filter(x=>x.type==="intro-idle").map(x=>[x.id,x.sourceFrame]),[["naruto",1179],["toushirou_wanjie",1187]]);
 assert.deepEqual(e.events.filter(x=>x.type==="intro-sound"&&x.id==="toushirou_wanjie").map(x=>[x.frame,x.samples]),[[1122,13205],[1123,15344],[1166,11565]]);
 assert(e.events.some(x=>x.type==="intro-sound"&&x.id==="naruto"&&x.frame===1121&&x.samples===9792));
 assert(media.draw.naruto>0&&media.draw.ice>0&&media.draw.winnerFace>0&&media.draw.shine>0);
 assert.deepEqual(e.events.filter(x=>x.type==="intro-shine"),[{type:"intro-shine",id:"toushirou_wanjie",frame:1120,alpha:.3}]);
 for(const n of [13205,15344,11565])assert(media.audio.some(([s,h,c,loop])=>s===n&&h===11025&&c===1&&!loop));
 assert(media.audio.some(([s,h,c,loop])=>s===479808&&h===16000&&c===2&&loop),"actual original Shuangji wind music");
 assert(e.finished&&e.opening&&e.hud);assert.equal(await p.evaluate(()=>window.missionDraws),6);
 if(shot)await p.screenshot({path:shot});
 assert.equal(next.a.phase,"bleach-sixth-active");assert(e.playable&&e.ground);assert.deepEqual([e.ground.p1.actorSymbol,e.ground.p2.actorSymbol,e.ground.p2.heavy],[737,894,4]);
 assert.match(next.notice,/普通移动与攻击/);assert.deepEqual(errors,[]);return next;
}
