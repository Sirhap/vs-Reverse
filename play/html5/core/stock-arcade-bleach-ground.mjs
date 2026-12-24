// Original Naruto-vs-Uryuu first-stage ordinary ground world. The other two
// fighters and unavailable commands remain explicit, never substituted.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {createArcadeBleachNarutoStrike} from "./stock-arcade-bleach-naruto-strike.mjs";
import {beginArcadeNarutoPlayer,stepArcadeNarutoPlayer,readArcadeNarutoPlayerBody,readArcadeNarutoPlayerDrawable,captureArcadeNarutoRender,moveArcadeNarutoPush,receiveArcadeNarutoArrow} from "./stock-arcade-naruto-player.mjs";
import {sampleArcadeBleachFirstNeutral} from "./stock-arcade-candidate-ai.mjs";
import {stepLocalDuel} from "./local-duel-state.mjs";
import {resolveStockBleachFirstBodyPush} from "./stock-body-push.mjs";
import {createArcadeOrihimeHost} from "./stock-arcade-orihime-host.mjs";
import {createArcadeOrihimePresentation} from "./stock-arcade-orihime-presentation.mjs";
import {createUryuuTrainingArrowMedia} from "./stock-uryuu-training-arrow-media.mjs";
import {findOriginalWalkCell} from "./original-walk-pack.mjs";
import {findOriginalLocal2pCell} from "./original-local-2p-pack.mjs";
import {findOriginalFirstJCell} from "./original-first-j-pack.mjs";
import {findOriginalNarutoGuardCell} from "./original-naruto-guard-pack.mjs";
const f=Object.freeze,flat=b=>b?{x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top}:null;
export function createArcadeBleachGround({resources,receipts,cast,camera,clock,effect2,createFx,playBuffer,getSfxGain,rng=Math.random}={}){
 const mission=resources?.mission,entry=resources?.p2?.stageTwo,stage=resources?.map?.stage,lane=createArcadeBleachNarutoStrike({resources,receipts});
 if(!lane||!isStockArcadeBleachFirstStage(mission)||mission.aiLevel!==1||mission.p2.fighter!=="uryuu"||cast?.[0]?.id!=="naruto"||cast[1]?.id!==entry.id||!lane||!effect2||!camera||!clock)return null;
 const build=(a,i)=>i?lane.beginTarget({...a,y:stage.playerBottom}):beginArcadeNarutoPlayer(mission,{...a,y:stage.playerBottom,slot:"p1"},a.hp);
 let battle={mode:20,arcadeMission:mission,stage,clock,camera,p1:build(cast[0],0),p2:build(cast[1],1),phase:"battle",tick:0,outerTick:0,freeze:0,contacts:f([])};
 if(!battle.p1||!battle.p2)return null;
 const assist=createArcadeOrihimeHost({resources,receipts}),show=createArcadeOrihimePresentation(resources.enemyOrihime,{getSfxGain}),arrows=createUryuuTrainingArrowMedia(entry,effect2,{getSfxGain,random:rng});
 if(!assist||!show||!arrows)return null;
 const fx=createFx({atlas:effect2.atlas,frames:effect2.frames,hitType:2,play:key=>playBuffer(effect2.audio[key]),random:rng});
 let reason=null,closed=false,command=f({action:"idle",left:false,right:false}),moveFrame=0,defense=false,score=mission.score;
 const contacts=[],decisions=[];
 const retain=(rows,r)=>{rows.push(r);if(rows.length>64)rows.shift();};
 function actorStep(a,b,input,ctx){
  if(reason)return a;
  if(a.slot==="p1"){
   if(input.jump){reason="naruto-first-air";return a;}
   const r=stepArcadeNarutoPlayer(a,mission,b,input,ctx);if(!r||r.boundary){reason=r?.boundary??"naruto-first-player";return a;}return r.actor;
  }
  if(ctx.animation&&a.pose!=="hurt"){
   const next=sampleArcadeBleachFirstNeutral({mission,map:resources.map,level:mission.aiLevel,cpu:a,target:b,moveFrame,otherTargets:0,defenseWasHeld:defense,rng});
   if(!next){reason="bleach-first-ai";return a;}
   command=next;moveFrame=next.nextMoveFrame;defense=next.defense;
   const assistRoll=next.draws.find(d=>d.key==="assist");if(assistRoll)assist.sample(b,assistRoll.roll);
   retain(decisions,{tick:ctx.tick,action:next.action,rolls:next.draws.length});
   if(!["walk","idle","attack","j1","hurt"].includes(next.action)){reason="bleach-first-"+next.action;return a;}
  }
  const v=lane.advance(a,b,command,ctx);if(!v){reason="bleach-first-rival";return a;}if(ctx.animation&&v.candidateJ?.soundFrame)playBuffer(entry.firstJ.sound(v.candidateJ.soundFrame));return v;
 }
 function pushBodies(p1,p2,ctx){
  const props=(a,body)=>({...a,fighterId:a.id,body:flat(body),isCross:false,destroyed:false,isTouchSide:a.isTouchSide===true,speedPlus:.5});
  const v=resolveStockBleachFirstBodyPush(props(p1,readArcadeNarutoPlayerBody(p1,mission)),props(p2,lane.body(p2)),{renderHit:true,gameSpeedPlus:.5},entry);
  return v?{p1:moveArcadeNarutoPush(p1,mission,v.xA),p2:lane.push(p2,v.xB)}:{p1,p2};
 }
 function resolveContacts(p1,p2,ctx){
  if(reason)return {p1,p2};p2=lane.moveArrows(p2,ctx.animation);if(!p2){reason="uryuu-arrow-world";return {p1,p2:battle.p2};}
  const events=[];let freeze=0;
  if(ctx.animation){
   const hit=lane.sample(p1,p2,{animation:true,opposingPair:true});
   let arrowHit=null,arrowIndex=-1;
   for(const [i,a] of (p2.uryuuArrows??[]).entries()){const v=receiveArcadeNarutoArrow(p1,mission,entry,a,{animation:true});if(v){arrowHit=v;arrowIndex=i;break;}}
   if(hit&&arrowHit){reason="bleach-first-trade";return {p1,p2};}
   if(hit){
    if(hit.hpAfter===0){reason="bleach-first-fatal";return {p1,p2};}
    const damaged=lane.beginHurt(hit,p2);if(!damaged){reason="bleach-first-hit";return {p1,p2};}p2=damaged;score+=hit.power*(mission.keyMode===0?1:.8);
    events.push(f({kind:"hit",attacker:"p1",target:"p2",frame:hit.frame,hpAfter:hit.hpAfter,hitType:hit.hitVO.hitType,hitCenter:f({x:hit.hitRect.x+hit.hitRect.width/2,y:hit.hitRect.y+hit.hitRect.height/2})}));freeze=3;
   }else if(arrowHit){
    if(arrowHit.boundary){reason=arrowHit.boundary;return {p1,p2};}
    p1=arrowHit.actor;p2=lane.arrowContact(p2,arrowIndex,arrowHit.arrow);events.push(arrowHit.hit);freeze=3;
   }
  }
  for(const row of events)retain(contacts,{...row,tick:ctx.tick,round:clock.snapshot().round});
  return {p1,p2,contacts:events,freeze};
 }
 function playerDraw(ctx,a){
  const d=readArcadeNarutoPlayerDrawable(a,mission),pack=resources.p1,frame=d?.visualFrame,mode=d?.timeline;
  const pair=mode==="attack"?[pack.reciprocal,findOriginalLocal2pCell(pack.reciprocal,"naruto","attack",frame)]:mode==="hurt"?[pack.basic,findOriginalFirstJCell(pack.basic,"naruto","hurt",frame)]:mode==="guard"?[pack.guard,findOriginalNarutoGuardCell(pack.guard,frame)]:[pack.walk,findOriginalWalkCell(pack.walk,"naruto",mode==="walk"?"walk":"stand",frame)];
  const [p,c]=pair;if(!c)throw Error("Unqualified Naruto first-stage drawable");ctx.save();ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(p.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();
 }
 function rivalDraw(ctx,a){const x=a.renderX??a.x,y=a.renderY??a.y;
  if(a.pose==="j1")return entry.firstJ.draw(ctx,a.frame,x,y,a.facing);
  if(a.pose==="hurt"&&a.frame!==1)return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
  return entry.draw(ctx,{...a,x,y});}
 return f({
  step(keys,world){if(closed||reason)return;const prior=battle;
   const wall=assist.beginWall({controlsEnabled:true,effectAnimation:world.animation});
   battle=stepLocalDuel(battle,[keys,{}],{stepActor(a,b,k,ctx){
    if(a.slot==="p2"){const before=wall.beforeOwner(a);if(before.hp!==a.hp||before.fzqi!==a.fzqi){reason="orihime-owner";return a;}const v=actorStep(a,b,k,ctx),after=wall.afterOwner(v,ctx.animation);if(after.hp!==v.hp||after.fzqi!==v.fzqi){reason="orihime-owner";return v;}return v;}
    return actorStep(a,b,k,ctx);},captureRenderedActor:(a,seat)=>seat===1?captureArcadeNarutoRender(a,mission):lane.capture(a),pushBodies,
    resolveContacts,beforeContacts(pair,ctx){wall.beforeContacts(pair,ctx);if(wall.applyOwnerHeal(pair.p2).hp!==pair.p2.hp)reason="orihime-heal";},pauseWorld:wall.pauseWorld});
   const ev=wall.finish();show.consume(ev);arrows?.step(world.animation,battle.contacts);
   const hit=battle.contacts.find(c=>c.attacker==="p1");fx.advance({animation:world.animation,swing:battle.tick>prior.tick&&battle.p1.swingFrame===132,contact:hit});
   if(battle.phase==="time-over")reason="bleach-first-time-over";
  },claim:()=>null,state:()=>battle,camera:()=>battle.camera,opponentArea:()=>flat(lane.body(battle.p2)),
  draw(ctx){playerDraw(ctx,battle.p1);if(!rivalDraw(ctx,battle.p2))throw Error("Bleach first-stage original actor missing");arrows?.drawArrows(ctx,battle);arrows?.drawImpact(ctx);show.draw(ctx,assist.read().state);fx.draw(ctx);},
  beforeHud(){},afterHud(){},overlay(){},shakeX:()=>0,shakeY:()=>0,unlock(){arrows?.unlock();show.unlock();},
  read:()=>f({reason,round:clock.snapshot().round,phase:battle.phase,score,p1:{...battle.p1},p2:{...battle.p2},contacts:[...contacts],decisions:[...decisions],orihime:assist.read(),freeze:battle.freeze}),
  reason:()=>reason,dispose(){if(closed)return;closed=true;assist.dispose();show.dispose();arrows?.dispose();},
 });
}
