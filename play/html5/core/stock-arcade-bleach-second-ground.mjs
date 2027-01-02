import {readStockArcadeBleachOrdinaryRoundRole,qualifyStockArcadeBleachOrdinaryTimeout} from "./stock-arcade-bleach-ordinary-round-role.mjs";
import {createArcadeRenjiZhao3} from "./stock-arcade-renji-zhao3.mjs";
import {qualifyArcadeRenjiSecondOrdinaryTimeout} from "./stock-arcade-bleach-second-round-enrollment.mjs";
import {createStockGroundJumpFx} from "./stock-ground-jump-fx.mjs";
import {createArcadeRenjiSecondKoAdapter} from "./stock-arcade-renji-second-ko.mjs";
import {drawCandidateRoundActor} from "./stock-arcade-candidate-round-actors.mjs";
// A signed Naruto ordinary ground encounter for the exact R2 and R3 roles. Reuse the original
// actors, source range decisions and public battle clock, not the first
// stage's Uryuu/Orihime-only children or its result adapter.
import {beginArcadeNarutoPlayer,stepArcadeNarutoPlayer,readArcadeNarutoPlayerBody,readArcadeNarutoPlayerDrawable,captureArcadeNarutoRender,moveArcadeNarutoPush,receiveArcadeNarutoMelee,retainArcadeNarutoGauges} from "./stock-arcade-naruto-player.mjs";
import {sampleArcadeBleachSecondNeutral,sampleArcadeBleachThirdNeutral,sampleArcadeBleachFourthNeutral,sampleArcadeBleachFifthNeutral,sampleArcadeBleachSixthNeutral,sampleArcadeBleachSeventhNeutral,sampleArcadeBleachEighthNeutral} from "./stock-arcade-candidate-ai.mjs";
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
// The source observer includes the authored frame; the host second arg is a music flag.
export const bindRenjiZhao3Sfx=playBuffer=>buffer=>playBuffer(buffer);
export function createArcadeBleachSecondGround({resources,receipts,cast,camera,clock,effect1,effect2,createFx,playBuffer,playCandidateBuffer,isCandidateVoiceBusy,koPack,resultPack,winnerArt,rng=Math.random}={}){
 const mission=resources?.mission,entry=resources?.p2?.stageTwo,stage=resources?.map?.stage,
   role=readStockArcadeBleachOrdinaryRoundRole({mission,entry,resources,receipts});
 const second=role?.index===1,third=role?.index===2,fourth=role?.index===3,fifth=role?.index===4,sixth=role?.index===5,seventh=role?.index===6,eighth=role?.index===7,label="r"+(role?.index+1),enemy=role?.id;
 if(!role||entry?.id!==enemy||cast?.[0]?.id!=="naruto"||cast[1]?.id!==enemy||!clock||!camera||!effect1||!effect2||(!koPack?.api||!resultPack?.props||!winnerArt||typeof playCandidateBuffer!=="function"))return null;
 const contact=createArcadeRenjiSecondKoAdapter({resources,receipts,clock,playBuffer}),lane=contact?.lane;
 if(!lane)return null;
 const dash=second?createArcadeCandidateDash({mission,resources,receipts,pack:entry.dash,play:playBuffer}):null;if(second&&!dash)return null;
 const zhao3=second?createArcadeRenjiZhao3({resources,receipts,lane,play:bindRenjiZhao3Sfx(playBuffer)}):null;if(second&&!zhao3)return null;
 let battle={mode:20,arcadeMission:mission,stage,clock,camera,p1:beginArcadeNarutoPlayer(mission,{...cast[0],slot:"p1"},cast[0].hp),
  p2:lane.beginTarget(cast[1]),phase:"battle",tick:0,outerTick:0,freeze:0,contacts:f([])};
 if(!battle.p1||!battle.p2)return null;
 const guard=resources.p1.guard,breakPack=resources.p1.guardBreak,jumpMedia=resources.p1.arcadeJumpFx;
 const jumpFx=second?createStockGroundJumpFx(jumpMedia,{play:id=>playBuffer(jumpMedia.audio[id])},{seat:2}):null;
 const fx=[effect1,effect2].map((effect,i)=>createFx({atlas:effect.atlas,frames:effect.frames,guardAtlas:guard.images.contact,guardFrames:guard.layout.contact,guardBreakFrame:breakPack.read,
  hitType:i+1,play:key=>playBuffer(key==="contact"?guard.audio.contact:key==="break"?breakPack.audio:effect.audio[key]),random:rng}));
 const spawn=(id,pos)=>id==="naruto"?beginArcadeNarutoPlayer(mission,{...pos,y:stage.playerBottom,slot:"p1"},cast[0].hpMax??cast[0].hp):
   id===enemy?lane.beginTarget({...pos,y:stage.playerBottom,hp:cast[1].hpMax??cast[1].hp}):null;
 const ko=koPack.api.createLocalKoRuntime({...koPack,candidateEntry:entry,playCandidateBuffer,isCandidateVoiceBusy,random:rng,advanceCandidateWinner:contact.advanceWinner});
 const result=resultPack.createStockRematchTimeResult({...resultPack.props,mode:20,mission,resources,receipts,candidateEntry:entry,arcadeActors:spawn,
   arcadeActorRetain(a,values){return a.slot==="p1"?retainArcadeNarutoGauges(a,mission,values):lane.retainGauges(a,values);},playCandidateBuffer,ko});
 let reason=null,command=idle,moveFrame=0,defense=false,spent=false,closed=false,lastRound=clock.snapshot().round;
 const decisions=[],contacts=[];
 const remember=(rows,r)=>{rows.push(r);if(rows.length>64)rows.shift();};
 function actorStep(a,b,input,ctx){
  if(reason)return a;
  if(a.slot==="p1"){
   if(["up","down","jump","assist","skill","super","guard","dash"].some(k=>input[k])||input.attack&&(input.left||input.right)){reason=label+"-player-action";return a;}
   if(a.active==="attack"&&input.attack&&a.actionState===10&&a.frame>=136){reason=label+"-player-follow-j";return a;}
   const r=stepArcadeNarutoPlayer(a,mission,b,input,{...ctx,resources,receipts,catch1Buffered:false,catch2Buffered:false,downJTargetBody:lane.body(b)});
   if(!r||r.boundary||r.shot){reason=r?.boundary??label+"-player-source";return a;}return r.actor;
  }
  if(ctx.actionEnabled&&ctx.animation&&a.pose!=="hurt"){
   const next=(eighth?sampleArcadeBleachEighthNeutral:seventh?sampleArcadeBleachSeventhNeutral:sixth?sampleArcadeBleachSixthNeutral:fifth?sampleArcadeBleachFifthNeutral:fourth?sampleArcadeBleachFourthNeutral:third?sampleArcadeBleachThirdNeutral:sampleArcadeBleachSecondNeutral)({mission,resources,receipts,map:resources.map,level:mission.aiLevel,cpu:a,target:b,moveFrame,otherTargets:0,defenseWasHeld:defense,rng});
   if(!next){reason=label+"-cpu-owner";return a;}
   command=next;moveFrame=next.nextMoveFrame;defense=next.defense;
   remember(decisions,{tick:ctx.tick,action:next.action,draws:next.draws,frame:a.frame});
   if(!(!second?["walk","idle","attack","j1"]:["walk","idle","attack","j1","dash","dashing","defense","guard","jump","jump-motion","zhao3","zhao3-active",...(zhao3?.owns(a)?["bisha"]:[])]).includes(next.action)){reason=label+"-cpu-"+next.action;return a;}
  }
  if(second&&a.vec2X&&(!["idle","walk","j1"].includes(a.pose)||ctx.actionEnabled&&!["idle","walk","attack","j1"].includes(command.action))){reason="r2-wall-recoil-action";return a;}
  if(ctx.animation&&!isRenjiGuardLive(a)&&command.action!=="defense"&&(a.energyCooldown>0||a.energy<a.energyMax))a=lane.retainGauges(a,stepStockGuardEnergyAnimation(a));
  if(zhao3&&(zhao3.owns(a)||ctx.actionEnabled&&command.action==="zhao3")){
   const next=zhao3.owns(a)?zhao3.step(a,command,ctx):zhao3.enter(a,command,ctx);
   if(!next||next.boundary){reason=next?.boundary??"r2-renji-zhao3-owner";return a;}
   if(next.actor.pose==="idle")command=idle;
   return next.actor;
  }
  if(dash&&(a.pose==="dash"||ctx.actionEnabled&&command.action==="dash"&&["walk","idle"].includes(a.pose))){
   const fixed=lane.retainGauges(a,resolveStagePosition({...a,isFighter:true},{stage,camera:{zoom:ctx.camera.zoom,autoZoomMin:1,screenRect:ctx.camera.targetRect}}));
   const next=a.pose==="dash"?dash.step(fixed,ctx.animation):dash.enter(fixed,command,ctx.animation);
   if(!next){reason="r2-cpu-dash";return a;}if(next.pose==="idle")command=idle;
   return lane.retainGauges(fixed,next);
  }
  const v=lane.advance(a,b,ctx.actionEnabled?command:idle,ctx);
  if(!v){reason=label+"-cpu-source";return a;}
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
  const special=zhao3?.owns(p2)?zhao3.sample(p2,p1,ctx):null;
  if(special?.boundary){reason=special.boundary;return {p1,p2};}
  if(h&&special){reason="r2-trade";return {p1,p2};}
  if(h&&counter||h&&p2.pose==="dash"){reason=h&&counter?label+"-trade":label+"-dash-contact";return {p1,p2};}
  let outcome;
  if(h){
   const ordinary=contact.consumePlayerContact(h,p1,p2,ctx);
   if(ordinary?.boundary){reason=ordinary.boundary;return {p1,p2};}
   if(ordinary?.fatal&&zhao3?.owns(p2)){reason="r2-renji-zhao3-counter-fatal";return {p1,p2};}
   outcome=ordinary?.fatal?contact.consumeFatal(h,p1,p2,ctx):ordinary;
   if(!outcome){reason=ordinary?.fatal?label+"-p1-ko-source":label+"-source-hit";return {p1,p2};}
  }else if(special){
   const applied=zhao3.apply(special,p2,p1);if(!applied){reason="r2-renji-zhao3-contact-owner";return {p1,p2};}
   outcome={p1:applied.victim,p2:applied.actor,contacts:[special],freeze:applied.freeze};
  }else if(counter){
   if(counter.boundary){reason=counter.boundary;return {p1,p2};}
   if(counter.fatal){if(!second&&!third){reason=label+"-p2-ko-result";return {p1,p2};}outcome=contact.consumeFatal(counter.fatal,p2,p1,ctx);if(!outcome){reason=label+"-p2-ko-source";return {p1,p2};}}
   else if(second&&p1.isTouchSide){outcome=contact.consumeCpuWall(counter,p2,p1,ctx);if(!outcome){reason="r2-cpu-wall-source";return {p1,p2};}}
   else if((third||fourth||fifth||sixth||seventh||eighth)&&p1.isTouchSide){reason=label+"-cpu-wall-source";return {p1,p2};}
   else{outcome={p1:counter.actor,p2:lane.retainGauges(p2,{qi:Math.min(300,p2.qi+counter.hit.hitVO.power*.17)}),contacts:[counter.hit],freeze:stockContactEffectFreezeFrames(counter.hit)};}
   spent=true;
  }
  if(!outcome)return {p1,p2};
  for(const row of outcome.contacts)remember(contacts,{...row,tick:ctx.tick,round:clock.snapshot().round});
  return outcome;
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
  return zhao3?.owns(a)?zhao3.draw(ctx,a):a.active==="native-jump"?entry.movement.draw(ctx,a.frame,x,y,a.facing,a.child):a.pose==="dash"?entry.dash.draw(ctx,{...a,x,y}):a.pose==="j1"?entry.firstJ.draw(ctx,a.frame,x,y,a.facing):
    (a.pose==="hurt"&&a.frame!==1||isRenjiGuardLive(a))?entry.reactions.draw(ctx,a.frame,x,y,a.facing):entry.draw(ctx,{...a,x,y});
 }
 function resultDraw(ctx,a){
  if(!a.timeline)return a.id==="naruto"?drawPlayer(ctx,a)!==false:drawEnemy(ctx,a);
  if(a.id===enemy)return drawCandidateRoundActor(entry,ctx,a);
  const frame=a.visualFrame,role=a.timeline;
  const cel=role==="victory"?winnerArt.find(winnerArt.pack,"naruto",frame,a.childFrame):role==="ko-actor"?koPack.cardArt.actor.naruto.find(c=>c.frame===frame):findOriginalFirstJCell(resources.p1.basic,"naruto","hurt",frame);
  if(!cel)return false;
  const image=role==="victory"?winnerArt.pack.images.naruto:role==="ko-actor"?koPack.cardArt.images.naruto:resources.p1.basic.images.naruto;
  ctx.save();ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(image,cel.sx,cel.sy,cel.sw,cel.sh,cel.x,cel.y,cel.width,cel.height);ctx.restore();return true;
 }
 return f({step(input,world){if(closed||reason)return;
  const prior=battle,round=result?.beforeWorld(world,battle);
  if(clock.snapshot().round!==lastRound){lastRound=clock.snapshot().round;command=idle;moveFrame=0;defense=false;spent=false;dash?.clear();jumpFx?.clear();fx.forEach(e=>e.clear());}
  battle=stepLocalDuel(battle,[input],{stepActor:actorStep,pushBodies,resolveContacts,captureRenderedActor:(a,seat)=>seat===1?captureArcadeNarutoRender(a,mission):lane.capture(a),starting:round?.starting===true,continueOrdinaryTimeout:second?qualifyArcadeRenjiSecondOrdinaryTimeout:third?(state=>state.p1.hp<state.p2.hp&&qualifyStockArcadeBleachOrdinaryTimeout({...state,role})):false});
  dash?.advance(world.animation,prior.p2);jumpFx?.advanceEffectClock(world.animation);jumpFx?.observe(battle,prior);
  for(const [i,e] of fx.entries())e.advance({animation:world.animation,swing:i===1&&battle.tick>prior.tick&&battle.p1.swingFrame===132,contact:battle.contacts.find(c=>c.hitType===i+1)});
  if(battle.phase==="time-over"&&(!(second||third)||battle.ordinaryTimeoutWorld!==true)){reason=second?"r2-time-result-motion-or-side":label+"-time-result";return;}
  if(result)battle=result.afterWorld(battle,world,battle.tick>prior.tick,prior);
 },state:()=>battle,claim:()=>result?.claimArcadeSeries()??null,reason:()=>reason,camera:()=>result?.camera()??battle.camera,opponentArea:()=>flat(lane.body(battle.p2)),
 draw(ctx){dash?.drawShadows(ctx);for(const [i,a] of [battle.p1,battle.p2].entries())if(resultDraw(ctx,result?result.drawable(a,i,v=>v):a)===false)throw Error("Missing original arcade opponent");dash?.drawDust(ctx);jumpFx?.draw(ctx);for(const e of fx)e.draw(ctx);ko?.drawWorld(ctx);},
 beforeHud(ctx){ko?.drawShine(ctx);result?.paintCards();},afterHud(ctx){ko?.drawCard(ctx);result?.paintWinMarks();},overlay:()=>result?.paintOverlay(),shakeX:()=>fx.reduce((n,e)=>n+e.shiftX(),0)+(ko?.shiftX()??0),shakeY:()=>ko?.shiftY()??0,
 unlock(){koPack.audio.unlock();resultPack.unlock();},
 read:()=>f({reason,tick:battle.tick,round:clock.snapshot().round,phase:battle.phase,p1:{...battle.p1},p2:{...battle.p2},score:contact.read().score,contacts:[...contacts],decisions:[...decisions],cpuDash:dash?.read()??null,jumpFx:jumpFx?.read()??null,freeze:battle.freeze,clock:clock.snapshot(),settle:result?.read()??null}),
 dispose(){if(closed)return;closed=true;dash?.clear();jumpFx?.clear();fx.forEach(e=>e.clear());ko.reset();koPack.audio.destroy();resultPack.dispose();}});
}
