import {createStockGroundJumpFx} from "./stock-ground-jump-fx.mjs";
import {addStockSingleArcadeHitScore} from "./stock-single-arcade-score.mjs";
// A signed Naruto/Renji second-stage ground encounter. Reuse the original
// actors, source range decisions and public battle clock, not the first
// stage's Uryuu/Orihime-only children or its result adapter.
import {isStockArcadeOppositeWinnerSecondStage} from "./stock-arcade-winner-flow.mjs";
import {createArcadeBleachNarutoStrike} from "./stock-arcade-bleach-naruto-strike.mjs";
import {beginArcadeNarutoPlayer,stepArcadeNarutoPlayer,readArcadeNarutoPlayerBody,readArcadeNarutoPlayerDrawable,captureArcadeNarutoRender,moveArcadeNarutoPush,receiveArcadeNarutoMelee,retainArcadeNarutoGauges} from "./stock-arcade-naruto-player.mjs";
import {sampleArcadeBleachSecondNeutral} from "./stock-arcade-candidate-ai.mjs";
import {createArcadeCandidateDash} from "./stock-arcade-candidate-dash.mjs";
import {isRenjiGuardLive} from "./stock-renji-guard.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepLocalDuel} from "./local-duel-state.mjs";
import {resolveStockBleachFirstBodyPush} from "./stock-body-push.mjs";
import {stockContactEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
import {findOriginalWalkCell} from "./original-walk-pack.mjs";
import {findOriginalLocal2pCell} from "./original-local-2p-pack.mjs";
import {findOriginalFirstJCell} from "./original-first-j-pack.mjs";
const f=Object.freeze,flat=b=>b?{x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top}:null;
const idle=f({action:"idle",left:false,right:false});
export function createArcadeBleachSecondGround({resources,receipts,cast,camera,clock,effect1,effect2,createFx,playBuffer,rng=Math.random}={}){
 const mission=resources?.mission,entry=resources?.p2?.stageTwo,stage=resources?.map?.stage;
 if(!isStockArcadeOppositeWinnerSecondStage(mission)||mission.p2.fighter!=="renji"||entry?.id!=="renji"||cast?.[0]?.id!=="naruto"||cast[1]?.id!=="renji"||!clock||!camera||!effect1||!effect2)return null;
 const lane=createArcadeBleachNarutoStrike({resources,receipts});
 const dash=lane&&createArcadeCandidateDash({mission,resources,receipts,pack:entry.dash,play:playBuffer});if(!dash)return null;
 let battle={mode:20,arcadeMission:mission,stage,clock,camera,p1:beginArcadeNarutoPlayer(mission,{...cast[0],slot:"p1"},cast[0].hp),
  p2:lane.beginTarget(cast[1]),phase:"battle",tick:0,outerTick:0,freeze:0,contacts:f([])};
 if(!battle.p1||!battle.p2)return null;
 const guard=resources.p1.guard,breakPack=resources.p1.guardBreak,jumpMedia=resources.p1.arcadeJumpFx;
 const jumpFx=createStockGroundJumpFx(jumpMedia,{play:id=>playBuffer(jumpMedia.audio[id])},{seat:2});
 const fx=[effect1,effect2].map((effect,i)=>createFx({atlas:effect.atlas,frames:effect.frames,guardAtlas:guard.images.contact,guardFrames:guard.layout.contact,guardBreakFrame:breakPack.read,
  hitType:i+1,play:key=>playBuffer(key==="contact"?guard.audio.contact:key==="break"?breakPack.audio:effect.audio[key]),random:rng}));
 let reason=null,command=idle,moveFrame=0,defense=false,score=mission.score,spent=false,closed=false;
 const decisions=[],contacts=[];
 const remember=(rows,r)=>{rows.push(r);if(rows.length>64)rows.shift();};
 function actorStep(a,b,input,ctx){
  if(reason)return a;
  if(a.slot==="p1"){
   if(["up","down","jump","assist","skill","super","guard","dash"].some(k=>input[k])||input.attack&&(input.left||input.right)){reason="r2-player-action";return a;}
   if(a.active==="attack"&&input.attack&&a.actionState===10&&a.frame>=136){reason="r2-player-follow-j";return a;}
   const r=stepArcadeNarutoPlayer(a,mission,b,input,{...ctx,resources,receipts,catch1Buffered:false,catch2Buffered:false,downJTargetBody:lane.body(b)});
   if(!r||r.boundary||r.shot){reason=r?.boundary??"r2-player-source";return a;}return r.actor;
  }
  if(ctx.actionEnabled&&ctx.animation&&a.pose!=="hurt"){
   const next=sampleArcadeBleachSecondNeutral({mission,resources,receipts,map:resources.map,level:mission.aiLevel,cpu:a,target:b,moveFrame,otherTargets:0,defenseWasHeld:defense,rng});
   if(!next){reason="r2-cpu-owner";return a;}
   command=next;moveFrame=next.nextMoveFrame;defense=next.defense;
   remember(decisions,{tick:ctx.tick,action:next.action,draws:next.draws,frame:a.frame});
   if(!["walk","idle","attack","j1","dash","dashing","defense","guard","jump","jump-motion"].includes(next.action)){reason="r2-cpu-"+next.action;return a;}
  }
  if(ctx.animation&&!isRenjiGuardLive(a)&&command.action!=="defense"&&(a.energyCooldown>0||a.energy<a.energyMax))a=lane.retainGauges(a,stepStockGuardEnergyAnimation(a));
  if(a.pose==="dash"||command.action==="dash"&&["walk","idle"].includes(a.pose)){
   const fixed=lane.retainGauges(a,resolveStagePosition({...a,isFighter:true},{stage,camera:{zoom:ctx.camera.zoom,autoZoomMin:1,screenRect:ctx.camera.targetRect}}));
   const next=a.pose==="dash"?dash.step(fixed,ctx.animation):dash.enter(fixed,command,ctx.animation);
   if(!next){reason="r2-cpu-dash";return a;}if(next.pose==="idle")command=idle;
   return lane.retainGauges(fixed,next);
  }
  const v=lane.advance(a,b,ctx.actionEnabled?command:idle,ctx);
  if(!v){reason="r2-cpu-source";return a;}
  if(!a.candidateJ||!v.candidateJ)spent=false;
  if(ctx.animation&&v.candidateJ?.soundFrame)playBuffer(entry.firstJ.sound(v.candidateJ.soundFrame));
  return v;
 }
 function pushBodies(p1,p2){
  const props=(a,body)=>({...a,fighterId:a.id,body:flat(body),isCross:a.pose==="dash"&&a.isCross===true,destroyed:false,isTouchSide:a.isTouchSide===true,speedPlus:.5});
  const v=resolveStockBleachFirstBodyPush(props(p1,readArcadeNarutoPlayerBody(p1,mission)),props(p2,lane.body(p2)),{renderHit:true,gameSpeedPlus:.5},entry);
  return v?{p1:moveArcadeNarutoPush(p1,mission,v.xA),p2:lane.push(p2,v.xB)}:{p1,p2};
 }
 function resolveContacts(p1,p2,ctx){
  if(reason||!ctx.animation)return {p1,p2};
  if(p2.active==="native-jump"&&lane.airborneContact(p1,p2,[])){reason="r2-renji-airborne-hurt";return {p1,p2};}
  const h=lane.sample(p1,p2,{animation:true,opposingPair:true});
  const counter=!spent&&p2.candidateJ?receiveArcadeNarutoMelee(p1,mission,entry,p2.candidateJ,{animation:true,attacker:p2}):null;
  if(h&&counter||h&&p2.pose==="dash"){reason=h&&counter?"r2-trade":"r2-dash-contact";return {p1,p2};}
  const guardHit=h&&lane.beginGuardContact(h,p2);
  if(guardHit?.boundary){reason=guardHit.boundary;return {p1,p2};}
  if((!guardHit&&h?.hpAfter===0)||counter?.fatal){reason="r2-ko-result";return {p1,p2};}
  let row;
  if(guardHit){
   p2=guardHit.actor;p1=retainArcadeNarutoGauges(p1,mission,{qi:Math.min(300,p1.qi+h.power*.17)});row=guardHit.row;
   score=addStockSingleArcadeHitScore(score,{mode:20,keyMode:mission.keyMode,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:p2.actionState,hitVO:h.hitVO});
  }else if(h){
   const damaged=lane.beginHurt(h,p2);if(!damaged){reason="r2-source-hit";return {p1,p2};}
   p1=retainArcadeNarutoGauges(p1,mission,{qi:Math.min(300,p1.qi+h.power*.17)});
   p2=lane.retainGauges(damaged,{qi:Math.min(300,damaged.qi+h.power*.08)});score=addStockSingleArcadeHitScore(score,{mode:20,keyMode:mission.keyMode,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:p2.actionState,hitVO:h.hitVO});
   row={kind:"hit",attacker:"p1",target:"p2",frame:h.frame,hitVO:h.hitVO,hpBefore:h.hpBefore,hpAfter:h.hpAfter,hitType:h.hitVO.hitType,
    hitCenter:{x:h.hitRect.x+h.hitRect.width/2,y:h.hitRect.y+h.hitRect.height/2}};
  }else if(counter){
   if(counter.boundary){reason=counter.boundary;return {p1,p2};}
   p1=counter.actor;p2=lane.retainGauges(p2,{qi:Math.min(300,p2.qi+counter.hit.hitVO.power*.17)});spent=true;row=counter.hit;
  }
  if(!row)return {p1,p2};
  remember(contacts,{...row,tick:ctx.tick,round:clock.snapshot().round});
  return {p1,p2,contacts:[row],freeze:stockContactEffectFreezeFrames(row)};
 }
 function drawPlayer(ctx,a){
  const d=readArcadeNarutoPlayerDrawable(a,mission),pack=resources.p1,frame=d?.visualFrame,mode=d?.timeline;
  const [p,c]=mode==="attack"?[pack.reciprocal,findOriginalLocal2pCell(pack.reciprocal,"naruto","attack",frame)]:
    mode==="hurt"?[pack.basic,findOriginalFirstJCell(pack.basic,"naruto","hurt",frame)]:[pack.walk,findOriginalWalkCell(pack.walk,"naruto",mode==="walk"?"walk":"stand",frame)];
  if(!c)throw Error("Missing original second-stage Naruto drawable");
  ctx.save();ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(p.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();
 }
 function drawEnemy(ctx,a){
  const x=a.renderX??a.x,y=a.renderY??a.y;
  return a.active==="native-jump"?entry.movement.draw(ctx,a.frame,x,y,a.facing,a.child):a.pose==="dash"?entry.dash.draw(ctx,{...a,x,y}):a.pose==="j1"?entry.firstJ.draw(ctx,a.frame,x,y,a.facing):
    (a.pose==="hurt"&&a.frame!==1||isRenjiGuardLive(a))?entry.reactions.draw(ctx,a.frame,x,y,a.facing):entry.draw(ctx,{...a,x,y});
 }
 return f({step(input,world){if(closed||reason)return;
  const prior=battle;battle=stepLocalDuel(battle,[input],{stepActor:actorStep,pushBodies,resolveContacts,captureRenderedActor:(a,seat)=>seat===1?captureArcadeNarutoRender(a,mission):lane.capture(a)});
  dash.advance(world.animation,prior.p2);jumpFx.advanceEffectClock(world.animation);jumpFx.observe(battle,prior);
  for(const [i,e] of fx.entries())e.advance({animation:world.animation,swing:i===1&&battle.tick>prior.tick&&battle.p1.swingFrame===132,contact:battle.contacts.find(c=>c.hitType===i+1)});
  if(battle.phase==="time-over")reason="r2-time-result";
 },state:()=>battle,claim:()=>null,reason:()=>reason,camera:()=>battle.camera,opponentArea:()=>flat(lane.body(battle.p2)),
 draw(ctx){dash.drawShadows(ctx);drawPlayer(ctx,battle.p1);if(drawEnemy(ctx,battle.p2)===false)throw Error("Missing original second-stage Renji drawable");dash.drawDust(ctx);jumpFx.draw(ctx);for(const e of fx)e.draw(ctx);},
 beforeHud(){},afterHud(){},overlay(){},shakeX:()=>fx.reduce((n,e)=>n+e.shiftX(),0),shakeY:()=>0,
 read:()=>f({reason,tick:battle.tick,phase:battle.phase,p1:{...battle.p1},p2:{...battle.p2},score,contacts:[...contacts],decisions:[...decisions],cpuDash:dash.read(),jumpFx:jumpFx.read(),freeze:battle.freeze,clock:clock.snapshot()}),
 dispose(){if(closed)return;closed=true;dash.clear();jumpFx.clear();fx.forEach(e=>e.clear());}});
}
