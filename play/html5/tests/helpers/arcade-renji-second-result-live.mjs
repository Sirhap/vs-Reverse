// Explicitly controlled source-result fixture, not a natural-route proof.
// Must be installed after the first-stage fixture's RNG hook and before the
// real Winner MORE click, so the new R2 host captures the test-only function.
// No actor, HP, time, receipt or score assignment is made here.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const kinds=["player-ko","cpu-ko","player-time","cpu-time","cpu-wall-ko"];
const owner=k=>k.startsWith("player")?"p1":"p2",timed=k=>k.endsWith("time");
const getRound=g=>g.round??g.clock?.round;
const goodHit=(h,side)=>h.attacker===side&&["hit","ko"].includes(h.kind)&&h.hitVO?.id==="k1";
const sourceLine=key=>readFileSync(new URL("../../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8")
 .split("\n").findIndex(l=>l.includes('sample("'+key+'"'))+1;

export async function installRenjiSecondResultControl(p,kind,{compact=false}={}){
 assert(kinds.includes(kind));
 const attackLine=sourceLine("attack"),moveLine=sourceLine("move");assert(attackLine>0&&moveLine>0);
 await p.evaluate(({kind,attackLine,moveLine,compact})=>{
  const old=Math.random,draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const stats=window.r2ResultFixture={kind,sourceCalls:0,forwardedCalls:0,ordinaryHigh:0,attack:[],move:[],reposition:[],visual:{ko:0,time:0,narutoWin:0,renjiWin:0},audio:[]};
  const ready=()=>{const g=window.bvnStockBleachSecondIntro?.ground,m=window.bvnStockArcadeEvidence?.mission;
   return m?.index===1&&m.p1?.fighter==="naruto"&&m.p2?.fighter==="renji"&&m.map==="xianshi"&&g?.p1?.actorSymbol===737&&g.p2?.actorSymbol===696?g:null;};
  Math.random=()=>{
   if(compact&&window.missionDraws!==2){stats.forwardedCalls++;return old();}
   const stack=Error().stack;
   if(compact&&!stack.includes("sampleArcadeBleachSecondNeutral")){stats.forwardedCalls++;return old();}
   const g=ready();
   if(!g||!stack.includes("sampleArcadeBleachSecondNeutral")){stats.forwardedCalls++;return old();}
   stats.sourceCalls++;
   const round=g.round??g.clock?.round,wantCpu=kind.startsWith("cpu"),wantTime=kind.endsWith("time");
   const done=wantTime&&g.contacts.some(h=>h.round===round&&h.attacker===(wantCpu?"p2":"p1")&&h.kind==="hit"&&h.hitVO?.id==="k1");
   const exact=line=>stack.includes("stock-arcade-candidate-ai.mjs:"+line+":");
   // Before the observed body-push run reaches the left wall, allow only
   // ordinary legal high rolls while P1 physically walks both fighters
   // towards centre. The source collision system, not the fixture, moves them.
   const retreat=kind!=="cpu-wall-ko"&&wantCpu&&!wantTime&&Math.min(g.p1.x,g.p2.x)<220;
   if(retreat&&exact(attackLine))stats.reposition.push([round,g.tick,g.p1.x,g.p2.x]);
   if(wantCpu&&!done&&!retreat&&g.phase==="battle"&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<70&&exact(attackLine)){
    stats.attack.push([round,g.tick,.0499]);return .0499;
   }
   // If genuine ordinary pushes reach the stage edge, a real legal movement
   // roll allows the NPC to pursue the physical P1 retreat. No teleport.
   const edge=g.p1.isTouchSide||g.p2.isTouchSide;
   if(!done&&edge&&exact(moveLine)){stats.move.push([round,g.tick,.15]);return .15;}
   stats.ordinaryHigh++;return .95;
  };
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
   const r=Reflect.apply(draw,this,[im,...a]);
   if(compact&&(window.missionDraws!==2||this.canvas.id!=="duel"||a.length!==8||![[1518,160],[1961,1334],[42,628],[137,3034]].some(([x,y])=>im.width===x&&im.height===y)))return r;
   const g=ready();
   if(!g||this.canvas.id!=="duel"||a.length!==8)return r;
   if(im?.width===1518&&im.height===160&&g.phase==="ko-result")stats.visual.ko++;
   if(im?.width===1961&&im.height===1334&&g.phase==="time-over")stats.visual.time++;
   if(im?.width===42&&im.height===628&&g.settle?.pose?.id==="naruto")stats.visual.narutoWin++;
   if(im?.width===137&&im.height===3034&&g.settle?.pose?.id==="renji")stats.visual.renjiWin++;
   return r;
  };
  AudioBufferSourceNode.prototype.start=function(...a){
   if((!compact||window.missionDraws===2)&&ready()&&this.buffer)stats.audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels,this.loop]);
   return Reflect.apply(start,this,a);
  };
 },{kind,attackLine,moveLine,compact});
}

// Tested separately as observation-only physical input strategy. Refuse
// input through actual result/round-opening lock, hold no attacks across J1.
export function chooseRenjiSecondResultKeys(kind,g,contacts,{fourth=false,fifth=false,sixth=false,seventh=false,eighth=false}={}){
 assert(kinds.includes(kind));
 if(g.phase!=="battle"||g.settle?.nextRound?.actionEnabled===false||g.reason)return {direction:null,attack:false};
 const a=g.p1,b=g.p2,side=owner(kind);
 if(timed(kind)&&contacts.some(h=>h.round===getRound(g)&&goodHit(h,side)))return {direction:null,attack:false};
 if(a.actionState!==0||!["idle","walk"].includes(a.pose))return {direction:null,attack:false};
 const delta=b.x-a.x,gap=Math.abs(delta),direction=delta>0?"d":"a";
 const player=side==="p1",maxGap=player?36:50;
 if(kind==="cpu-wall-ko"&&(a.isTouchSide||a.x<=25||a.x>=975))return {direction:null,attack:false};
 if(kind!=="cpu-wall-ko"&&!player&&!timed(kind)&&Math.min(a.x,b.x)<220)return {direction:"d",attack:false};
 // At the actual side boundary, use physical movement toward centre instead
 // of ceaseless outward wall pursuit. The AI source movement roll is legal.
 if((a.isTouchSide||b.isTouchSide)&&["idle","walk"].includes(b.pose)){
  const towardsCentre=(a.x+b.x)/2<500?"d":"a";
  return {direction:towardsCentre,attack:false};
 }
 if(gap>maxGap||a.facing!==(delta>0?1:-1))return {direction,attack:false};
 const awaitingCounter=(fourth||fifth||sixth||seventh||eighth)&&getRound(g)===1&&contacts.some(h=>h.round===1&&goodHit(h,"p1"))&&!contacts.some(h=>h.round===1&&goodHit(h,"p2"));
 return {direction:null,attack:!awaitingCounter&&player&&a.pose==="idle"&&b.pose==="idle"&&b.canBeHit!==false};
}

function collect(g,records){
 const round=getRound(g);assert(Number.isInteger(round)&&round>0,"real R2 round not exposed");
 for(const h of g.contacts??[]){
  assert(Number.isInteger(h.round)&&Number.isInteger(h.tick),"real per-contact round/tick witness required");
  const key=[h.round,h.tick,h.kind,h.attacker,h.frame].join("/");
  if(records.walls&&!records.contacts.has(key)&&h.wall===true){
   const trace={key,round:h.round,tick:h.tick,kind:h.kind,frames:[]};records.walls.set(key,trace);records.activeWall=trace;
  }
  records.contacts.set(key,h);
 }
 if(records.activeWall?.round===round){
  const t=records.activeWall,a=g.p2,b=g.p1,step={phase:g.phase,tick:g.tick,frame:a.frame,x:a.x,vecX:a.vecX,vec2X:a.vec2X??0,damping2X:a.damping2X??0,victimX:b.x,victimWall:b.isTouchSide};
  if(!t.frames.length||JSON.stringify(t.frames.at(-1))!==JSON.stringify(step))t.frames.push(step);
  if(step.vec2X===0&&t.frames.length>1){console.log(JSON.stringify({wallRecoilTrace:t}));records.activeWall=null;}
 }
 if(g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false&&!records.starts.has(round)){
  records.starts.set(round,{round,p1:{id:g.p1.id,hp:g.p1.hp,qi:g.p1.qi,frame:g.p1.frame,energy:g.p1.energy},
    p2:{id:g.p2.id,hp:g.p2.hp,qi:g.p2.qi,frame:g.p2.frame,energy:g.p2.energy},clock:g.clock});
 }
 if(!records.rounds.has(round))records.rounds.set(round,{round,deathStages:new Set(),deathFrames:new Set(),winnerFrames:new Set(),koFrames:new Set(),timeFrames:new Set()});
 const r=records.rounds.get(round),loser=g.settle?.outcome?.loser??g.settle?.ko?.seat;
 if(g.phase==="ko-result"){
  const dead=loser===1?g.p1:loser===2?g.p2:null;
  if(dead&&!r.death){r.death={hp:dead.hp,alive:dead.alive,state:dead.actionState,qi:dead.qi};r.winnerHpAtDie=loser===1?g.p2.hp:g.p1.hp;}
  if(g.settle?.ko){r.deathStages.add(g.settle.ko.phase);r.deathFrames.add(g.settle.ko.actorFrame);r.koFrames.add(g.settle.ko.sourceFrame);}
 }
 if(g.phase==="time-over"){
  r.timeout??={clock:g.clock,p1:g.p1.hp,p2:g.p2.hp,alive:[g.p1.alive,g.p2.alive]};
  const frame=g.settle?.card?.frame;if(Number.isInteger(frame))r.timeFrames.add(frame);
 }
 if(g.settle?.pose?.frame)r.winnerFrames.add(g.settle.pose.frame);
 r.finalQi=[g.p1.qi,g.p2.qi];
}

export function assertRenjiSecondResultEvidence(proof,kind,{third=false,fourth=false,fifth=false,sixth=false,seventh=false,eighth=false}={}){
 assert(kinds.includes(kind));
 const seat=owner(kind)==="p1"?1:2,side=owner(kind),time=timed(kind),power=third&&seat===2?30:20,hitCount=Math.ceil(500/power),enemy=eighth?"aizen":seventh?"yin":sixth?"toushirou_wanjie":fifth?"ichigo_xuhua":fourth?"kenpachi":third?"ichigo_wanjie":"renji";
 assert.deepEqual([proof.receipt.winner,proof.receipt.p1Wins,proof.receipt.p2Wins,proof.receipt.completedRound,proof.receipt.cause],
   [seat,seat===1?2:0,seat===2?2:0,2,time?"time-over":"ko"]);
 assert.deepEqual(proof.starts.map(s=>[s.round,s.p1.id,s.p2.id,s.p1.hp,s.p2.hp]),[[1,"naruto",enemy,500,500],[2,"naruto",enemy,500,500]]);
 const first=proof.rounds[0],second=proof.starts[1];
 assert.deepEqual([second.p1.qi,second.p2.qi],first.finalQi,"normal reset retains the actual prior round Qi");
 let expectedScore=proof.initialScore;
 for(const n of [1,2]){
  const r=proof.rounds.find(x=>x.round===n),hits=proof.contacts.filter(h=>h.round===n&&goodHit(h,side));
  assert.equal(hits.length,time?1:hitCount,"one TIME lead contact or exact normal "+hitCount+"-contact KO");
  const opposing=proof.contacts.filter(h=>h.round===n&&!goodHit(h,side));
  if((fourth||fifth||sixth||seventh||eighth)&&n===1){
   assert.equal(opposing.length,1,eighth?"one actual Aizen K1 before the first P1 KO":seventh?"one actual Yin K1 before the first P1 KO":sixth?"one actual Toushirou Bankai K1 before the first P1 KO":fifth?"one actual FullHollow K1 before the first P1 KO":"one actual Kenpachi K1 before the first P1 KO");
   const hit=opposing[0];if(eighth)assert.equal(hit.hitVO.hurtTime,300);assert(goodHit(hit,"p2")&&hit.kind==="hit"&&(eighth?[180,181]:seventh?[153,154]:sixth?[152,153,154,155]:fifth?[128,129]:[137,138]).includes(hit.frame));
   assert.deepEqual([hit.hitVO.power,hit.hitVO.hitType,hit.hitVO.hitx,hit.hpBefore,hit.hpAfter],eighth?[30,1,3,500,470]:seventh?[20,2,5,500,480]:sixth?[30,1,3,500,470]:fifth?[30,1,5,500,470]:[40,1,3,500,460]);
  }else assert.equal(opposing.length,0,"no unaccounted hits or opposing result");
  hits.forEach((h,i)=>{
   assert.equal(h.hpBefore,500-i*power);assert.equal(h.hpAfter,Math.max(0,500-(i+1)*power));
   assert.equal(h.hitVO.power,power);assert.equal(h.hitVO.hitType,seat===1?2:1);
   assert([seat===1?132:third?148:135,seat===1?133:third?149:136].includes(h.frame));
   assert.equal(h.kind,!time&&i===hitCount-1?"ko":"hit");
  });
  if(time){
   assert.equal(r.timeout.clock.displayTime,0);assert.equal(r.timeout.clock.isTimerOver,true);
   assert.deepEqual([r.timeout.p1,r.timeout.p2,r.timeout.alive],[seat===1?500:500-power,seat===1?500-power:500,[true,true]]);
   assert(r.timeFrames.some(f=>f>=220&&f<=263),"actual original TIME card");
  }else{
   assert.equal(r.death.hp,0);assert.equal(r.death.alive,false);
   assert(r.deathStages.includes("beaten")&&r.deathStages.includes("dead"));
   for(const frame of (seat===1?(eighth?[1464,1492,1501]:seventh?[938,966,975]:sixth?[1039,1067,1076]:fifth?[897,925,934]:fourth?[1060,1089,1096]:third?[826,855,862]:[1035,1063,1072]):[1033,1061,1070]))assert(r.deathFrames.includes(frame),"actual original loser phase frame "+frame);
   assert(r.koFrames.some(f=>f>=145&&f<=190),"actual original KO card");
   const fatal=hits.at(-1),p=fatal.scoreProof;
   assert(p,"true synchronous DIE score receipt");
   // Source HIT_TARGET after the lethal actor callback is conditional on
   // target state 21/22. Do not hard-code a lethal award outside that state.
   const bonus=seat===1?((fourth||fifth||sixth||seventh||eighth)?(r.winnerHpAtDie===500?16000:2400):16000):0;
   if(fourth||fifth||sixth||seventh||eighth)assert.equal(r.winnerHpAtDie,n===1?(eighth?470:seventh?480:fifth||sixth?470:460):500);
   assert.equal(p.afterDie-p.before,bonus);
   assert(Number.isInteger(p.targetActionState),"actual victim source state when HIT_TARGET was evaluated");
   assert.equal(p.afterMainHit-p.afterDie,seat===1&&[21,22].includes(p.targetActionState)?16:0);
   if(seat===1)assert.equal(p.priorMainHitIdAtDie,"k1","actual preceding 24 ordinary contacts");
   else if(third){assert.equal(p.priorMainHitIdAtDie,null);assert.deepEqual([p.before,p.afterDie,p.afterMainHit],[proof.initialScore,proof.initialScore,proof.initialScore]);}
  }
  if(seat===1)expectedScore+=time?16:(24*16+((fourth||fifth||sixth||seventh||eighth)&&r.winnerHpAtDie!==500?2400:16000)+([21,22].includes(hits.at(-1).scoreProof.targetActionState)?16:0));
  assert(r.winnerFrames.some(f=>seat===1?f>=1198&&f<=1220:third?f>=989&&f<=1011:f>=1205&&f<=1227),"actual signed winner pose");
 }
 assert.equal(proof.score,expectedScore);
 if(sixth||seventh||eighth)assert.deepEqual(proof.groundSurfaces,[[seventh?570:572,true,false,seventh?570:572,true,false]],"actual normal R6/R7/R8 world observations stay on ground below authored platforms");
 if(third&&seat===2){for(const r of proof.rounds){const hitNumber=(time?1:hitCount)*r.round;assert(Math.abs(r.finalQi[0]-hitNumber*power*.08)<1e-7&&Math.abs(r.finalQi[1]-hitNumber*power*.17)<1e-7,"CPU Qi uses raw original power, even the final HP20");}}
 assert.equal(proof.draws.sourceCalls,proof.draws.ordinaryHigh+proof.draws.attack.length+proof.draws.move.length);
 assert(proof.draws.sourceCalls>0);
 if(seat===1&&!fourth&&!fifth&&!sixth&&!seventh&&!eighth)assert.equal(proof.draws.attack.length,0);
 else assert(proof.draws.attack.length>0);
 assert(proof.draws.visual[time?"time":"ko"]>0);
 assert(proof.draws.visual[seat===1?"narutoWin":third?"bankaiWin":"renjiWin"]>0);
 const pcm=(n,hz,c)=>proof.draws.audio.some(a=>a[0]===n&&a[1]===hz&&a[2]===c&&!a[3]);
 assert(pcm(8064,44100,1));
 if(time)assert(pcm(12960,11025,1));
 else{assert(pcm(57152,22050,1));assert(pcm(19264,22050,1));}
 assert(seat===1?pcm(55532,22050,2):third?pcm(58204,22050,1):pcm(171648,44100,2));
 if(third&&seat===2){
  assert(Array.from({length:36},(_,i)=>i+1).every(v=>proof.draws.winnerChildren?.includes(v)),"continuous actual original Bankai 36-child winner cycle");
  assert(proof.draws.visual.bankaiJ>0);
  assert(proof.draws.audio.filter(a=>a[0]===8064&&a[1]===44100&&a[2]===1&&!a[3]).length>=(time?2:hitCount*2),"actual original Bankai swing sound per attack");
  assert(proof.draws.audio.filter(a=>a[0]===7423&&a[1]===22050&&a[2]===1&&!a[3]).length===(time?2:hitCount*2),"actual original Type1 impact per K1");
  assert.deepEqual(proof.draws.dieVoiceDraws,[],"winning Bankai must not be given loser voice");
 }
 if(third&&seat===1){assert(pcm(70905,22050,1),"actual Bankai original die voice");assert.deepEqual(proof.draws.dieVoiceDraws.map(v=>v.round),[1,2],"source rate once per Bankai death");}
 if(fourth||fifth||sixth||seventh||eighth){
  const audioCount=(n,hz,c)=>proof.draws.audio.filter(a=>a[0]===n&&a[1]===hz&&a[2]===c&&!a[3]).length;
  assert.equal(audioCount(eighth?6944:seventh?15637:sixth?9216:fifth?70905:7200,fifth||sixth||seventh||eighth?22050:11025,sixth?2:1),2,"original opponent death voice per actual KO");
  assert.equal(audioCount(7423,22050,1),seventh?0:1,"opponent Type1 impact count");
  assert.equal(audioCount(16128,22050,1),seventh?51:50,"bilateral Type2 impact count");
  assert(audioCount(8064,44100,1)>=51,"actual bilateral authored swing audio");
  assert(proof.draws.visual[eighth?"aizenJ":seventh?"yinJ":sixth?"iceJ":fifth?"fullJ":"kenpachiJ"]>0&&proof.draws.visual.narutoHurt>0&&proof.draws.visual[eighth?"aizenHurt":seventh?"yinHurt":sixth?"iceHurt":fifth?"fullHurt":"kenpachiHurt"]>0&&proof.draws.visual.narutoJ>0);
  for(const r of proof.rounds)assert(Math.abs(r.finalQi[0]-(r.round*25*20*.17+(seventh?20:fifth||sixth||eighth?30:40)*.08))<1e-7&&Math.abs(r.finalQi[1]-(r.round*25*20*.08+(seventh?20:fifth||sixth||eighth?30:40)*.17))<1e-7,"actual source Qi includes first CPU K1");
  if(fifth||sixth||seventh||eighth)assert.deepEqual(proof.draws.dieVoiceDraws.map(v=>v.round),[1,2],"source rate once per actual later-stage death");
  assert(proof.starts.every(s=>s.p1.energy===100&&s.p2.energy===100));
 }
 assert.equal(proof.missionDraws,eighth?8:seventh?7:sixth?6:fifth?5:fourth?4:third?3:2,"no extra stage draw before true series exit");
 for(const k of ["KeyA","KeyD","KeyJ"])assert.equal(proof.physical.filter(([t,c])=>t==="keydown"&&c===k).length,proof.physical.filter(([t,c])=>t==="keyup"&&c===k).length);
 if(seat===1)assert(proof.physical.some(([t,k])=>t==="keydown"&&k==="KeyJ"));
 else assert(!proof.physical.some(([,k])=>k==="KeyJ"));
 if(kind==="cpu-wall-ko"){
  const wall=proof.contacts.filter(h=>h.wall===true);
  assert(wall.some(h=>h.kind==="ko"),"actual wall fatal contact required");
  assert(wall.some(h=>h.kind==="hit"),"actual nonfatal wall recoil contact required");
  assert.equal(proof.wallTraces.length,wall.length);
  for(const h of wall){
   assert(Math.abs(h.wallRecoil.x-(-h.hurtVelocity.x*1.4))<1e-9);
   assert(Math.abs(h.wallRecoil.dampingX-.9)<1e-9);
   const t=proof.wallTraces.find(v=>v.round===h.round&&v.tick===h.tick);
   assert(t?.frames.length>=5,"actual source secondary velocity receipts");
   const raw=[...new Set(t.frames.map(v=>Math.abs(v.vec2X)))];
   assert.equal(raw.length,5);
   assert(raw.every((v,i)=>Math.abs(v-[2.8,1.9,1,.1,0][i])<1e-9),JSON.stringify(t));
   const steps=t.frames.filter((v,i,a)=>i===0||Math.abs(v.vec2X-a[i-1].vec2X)>1e-9);
   assert.equal(steps.length,5);
   for(let i=1;i<steps.length;i++){
    const prior=steps[i-1],next=steps[i];
    assert(Math.abs(next.x-prior.x-(prior.vecX+prior.vec2X)*.5)<1e-9,"original combined velocity displacement");
    assert(next.victimWall&&Math.abs(next.victimX-(steps[0].victimX+(h.hurtVelocity.x-Math.sign(h.hurtVelocity.x)*.1*(i-1))*.5))<1e-9,"original separate victim wall clamp then primary move");
   }
  }
 }
 if(eighth||seventh||sixth||fifth||fourth||third||kind==="cpu-ko"||kind==="cpu-wall-ko"||timed(kind)){
  assert.equal(proof.seriesClock?.sourceIndex,eighth?7:seventh?6:sixth?5:fifth?4:fourth?3:third?2:1);
  assert.deepEqual(proof.seriesClock?.receipt,proof.receipt);
  assert.equal(proof.seriesClock.clock.round,3);
  assert.equal(proof.seriesClock.clock.gameTime,60);
  if(!timed(kind))assert(proof.seriesClock.clock.renderTimeFrame>0);
 }
}

// Batch actual virtual-world callbacks only when the physical controls are
// released. Every callback still executes game, collision, canvas and sound.
// The 64-contact public ring is unchanged; a released ordinary-J cannot
// start a second attack during this limited 10-world callback window.
// The KO body phase is fine-sampled until DEAD to retain exact hurt/bounce/
// down frames, and the F26 transition edge remains fine-sampled.
export function chooseOrdinaryResultObserverMs(kind,g,{fast=false,direction=null,attack=false,third=false}={}){
 if(!fast||!(kind==="player-ko"||third&&kind==="cpu-ko")||direction||attack||g.reason)return 17;
 if(g.phase==="ko-result"){
  const k=g.settle?.ko;
  return k?.phase==="dead"&&!(g.settle?.transitionFrame>=22)?100:17;
 }
 if(g.phase==="battle"&&(g.settle?.nextRound?.actionEnabled===false||g.p1.actionState!==0||g.p2.pose==="hurt"||third&&kind==="cpu-ko"&&g.p2.actionState!==0))return 170;
 return 17;
}

// Existing full browser fixture calls this only after the genuine six-job
// R2 active entry. The driver only advances elapsed browser callbacks and
// trusted physical keyboard input; any unsupported source action is a fail.
export async function runRenjiSecondResultFixture(p,{read,kind,errors=[],maxSteps=16000,shot,third=false,fourth=false,fifth=false,sixth=false,seventh=false,eighth=false,fast=false}={}){
 assert(kinds.includes(kind)&&(!(fourth||fifth||sixth||seventh||eighth)||kind==="player-ko")&&(!third||["player-ko","cpu-ko","cpu-time"].includes(kind))&&[third,fourth,fifth,sixth,seventh,eighth].filter(Boolean).length<=1);
 const key=eighth?"r8":seventh?"r7":sixth?"r6":fifth?"r5":fourth?"r4":third?"r3":"r2",active=eighth?"bleach-eighth-active":seventh?"bleach-seventh-active":sixth?"bleach-sixth-active":fifth?"bleach-fifth-active":fourth?"bleach-fourth-active":third?"bleach-third-active":"bleach-second-active",intro=eighth?"bleach-eighth-intro":seventh?"bleach-seventh-intro":sixth?"bleach-sixth-intro":fifth?"bleach-fifth-intro":fourth?"bleach-fourth-intro":third?"bleach-third-intro":"bleach-second-intro";
 let state=await read(),g=state[key].ground,direction=null,attack=false;
 assert.equal(state.a.phase,active);assert.equal(state.a.loaded.jobs,6);
 let progress=0,capturedResult=false;const timeoutLogged=new Set();
 const surface=new Set();
 const initialScore=state.a.mission.score,records={starts:new Map(),rounds:new Map(),contacts:new Map(),...(kind==="cpu-wall-ko"?{walls:new Map(),activeWall:null}:{})};
 try{
  for(let i=0;i<maxSteps;i++){
   state=await read();g=state[key].ground;
   if(errors.length||g.reason)throw Error(JSON.stringify({kind,reason:g.reason,errors,phase:state.a.phase,clock:g.clock,p1:{x:g.p1.x,hp:g.p1.hp,wall:g.p1.isTouchSide,pose:g.p1.pose},p2:{x:g.p2.x,hp:g.p2.hp,wall:g.p2.isTouchSide,pose:g.p2.pose},decisions:g.decisions.slice(-5),wallTraces:records.walls?[...records.walls.values()]:null}));
   collect(g,records);
   if((sixth||seventh||eighth)&&g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false)surface.add(JSON.stringify([g.p1.y,g.p1.grounded,g.p1.inAir,g.p2.y,g.p2.grounded,g.p2.inAir]));
   if(records.contacts.size>=progress+5){progress=records.contacts.size;console.log(JSON.stringify({r2Progress:{kind,contacts:progress,phase:g.phase,round:getRound(g),tick:g.tick,hp:[g.p1.hp,g.p2.hp],x:[g.p1.x,g.p2.x]}}));}
   if(timed(kind)&&g.phase==="time-over"&&!timeoutLogged.has(getRound(g))){timeoutLogged.add(getRound(g));console.log(JSON.stringify({r2Timeout:{round:getRound(g),tick:g.tick,clock:g.clock,hp:[g.p1.hp,g.p2.hp],phase:g.phase,card:g.settle?.card}}));}
   if(shot&&!capturedResult&&g.phase==="time-over"&&g.settle?.card?.frame>=225&&g.settle.card.frame<=263){capturedResult=true;await p.screenshot({path:shot.replace(/\.png$/, "-time.png")});}
   if(shot&&!capturedResult&&g.phase==="ko-result"&&g.settle?.ko?.sourceFrame>=150&&g.settle.ko.sourceFrame<=190){capturedResult=true;await p.screenshot({path:shot.replace(/\.png$/, "-ko.png")});}
   if(state.a.series&&state.a.series.completedRound===2&&(![active,intro].includes(state.a.phase)))break;
   const next=chooseRenjiSecondResultKeys(kind,g,[...records.contacts.values()],{fourth,fifth,sixth,seventh,eighth});
   if(attack){await p.keyboard.up("j");attack=false;}
   if(direction!==next.direction){if(direction)await p.keyboard.up(direction);if(next.direction)await p.keyboard.down(next.direction);direction=next.direction;}
   if(next.attack&&!direction){await p.keyboard.down("j");attack=true;}
   const waiting=timed(kind)&&g.phase==="battle"&&!direction&&!attack&&g.clock?.displayTime>2&&
     [...records.contacts.values()].some(h=>h.round===getRound(g)&&goodHit(h,owner(kind)));
   await p.clock.runFor(waiting?170:kind==="cpu-wall-ko"?8:chooseOrdinaryResultObserverMs(kind,g,{fast,direction,attack,third}));
  }
 }finally{if(direction)await p.keyboard.up(direction);if(attack)await p.keyboard.up("j");}
 state=await read();g=state[key].ground;collect(g,records);
 const obs=await p.evaluate(({third,fourth,fifth,sixth,seventh,eighth})=>{
  if(sixth||seventh||eighth){const {rows,draw,audio,keys}=eighth?window.__bvnR8Witness():seventh?window.__bvnR7Witness():window.__bvnR6Witness(),cpu=rows.filter(r=>r.kind==="cpu");return {draws:{sourceCalls:cpu.length,ordinaryHigh:cpu.filter(r=>r.roll===.95).length,attack:cpu.filter(r=>r.attack),move:[],visual:draw,audio,dieVoiceDraws:rows.filter(r=>r.kind==="dieVoiceDraw")},physical:keys,missionDraws:window.missionDraws};}
  if(fifth){const {rows,draw,audio,keys}=window.__bvnR5Witness(),cpu=rows.filter(r=>r.kind==="cpu");return {draws:{sourceCalls:cpu.length,ordinaryHigh:cpu.filter(r=>r.roll===.95).length,attack:cpu.filter(r=>r.attack),move:[],visual:draw,audio,dieVoiceDraws:rows.filter(r=>r.kind==="dieVoiceDraw")},physical:keys,missionDraws:window.missionDraws};}
  if(fourth){const {rows,draw,audio,keys}=window.__bvnR4Witness();return {draws:{sourceCalls:rows.length,ordinaryHigh:rows.filter(r=>r.roll===.95).length,attack:rows.filter(r=>r.attack),move:[],visual:draw,audio},physical:keys,missionDraws:window.missionDraws};}
  if(!third)return {draws:window.r2ResultFixture,physical:window.r2Physical,missionDraws:window.missionDraws};
  const {rows,draw,audio,keys,winnerChildren}=window.__bvnR3Fixture.observe(),cpu=rows.filter(r=>r.kind==="cpu");
  return {draws:{sourceCalls:cpu.length,ordinaryHigh:cpu.filter(r=>r.roll===.95).length,attack:cpu.filter(r=>r.attack),move:cpu.filter(r=>r.move),visual:draw,audio,winnerChildren,dieVoiceDraws:rows.filter(r=>r.kind==="dieVoiceDraw")},physical:keys,missionDraws:window.missionDraws};
 },{third,fourth,fifth,sixth,seventh,eighth});
 const proof={controlled:true,kind,initialScore,score:g.score,receipt:state.a.series,phase:state.a.phase,seriesClock:state.a.seriesClock??null,starts:[...records.starts.values()],
  rounds:[...records.rounds.values()].slice(0,2).map(r=>({...r,deathStages:[...r.deathStages],deathFrames:[...r.deathFrames],winnerFrames:[...r.winnerFrames],koFrames:[...r.koFrames],timeFrames:[...r.timeFrames]})),
  contacts:[...records.contacts.values()],...((sixth||seventh||eighth)?{groundSurfaces:[...surface].map(JSON.parse)}:{}),...(records.walls?{wallTraces:[...records.walls.values()]}:{}),...obs};
 console.log(JSON.stringify(eighth?{aizenEighthResult:proof}:seventh?{yinSeventhResult:proof}:sixth?{toushirouSixthResult:proof}:fifth?{fullHollowFifthResult:proof}:fourth?{kenpachiFourthResult:proof}:third?{bankaiThirdResult:proof}:{renjiSecondResult:proof}));
 assertRenjiSecondResultEvidence(proof,kind,{third,fourth,fifth,sixth,seventh,eighth});
 assert.deepEqual(errors,[]);
 if(shot)await p.screenshot({path:shot});
 return proof;
}
