// Mode20 ordinary Sakura source bisha admission, native camera cut-in and
// non-damaging checker. Damage beyond the authentic follow-up is not admitted.
import {beginSakuraGroundBisha,stepSakuraGroundBisha,ownsSakuraGroundBisha,readSakuraBishaHit,readSakuraBishaContactOutcome} from "./stock-arcade-sakura-ground-bisha.mjs";
import {isOriginalSakuraGroundBisha} from "./original-stock-sakura-ground-bisha.mjs";
import {isOriginalEnhancedKoBackground} from "./original-stock-enhanced-ko-background.mjs";
import {isOriginalSakuraBishaFace1} from "./original-stock-sakura-bisha-face1.mjs";
import {isOriginalStockBishaCutIn,startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {beginStockSakuraBishaVictim,beginStockSakuraBishaFatalVictim,refreshStockSakuraBishaLockedVictim,stepNarutoZhao3Victim,ownsStockNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";
import {isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {isOriginalIchigoUpJCombat} from "./stock-ichigo-up-j-media.mjs";
import {isOriginalArcadeGroundU} from "./original-arcade-ground-u.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
const f=Object.freeze,states=new WeakMap(),victims=new WeakMap(),deaths=new WeakSet(),lockedReceipts=new WeakMap();
function valid(resources,receipts){
 const m=resources?.mission,e=resources?.p2?.candidate;
 return resources?.mode===20&&isStockArcadeCandidateFirstStage(m)&&m.p2.fighter==="sakura"&&m.aiLevel===1&&
  isOriginalArcadeCandidateEntry(e,"sakura")&&isOriginalSakuraGroundBisha(e.sakuraBisha)&&isOriginalSakuraBishaFace1(e.sakuraBishaFace1)&&isVerifiedOriginalIchigoZhao3Hurt(e.sakuraBishaFly)&&
  isOriginalIchigoUpJCombat(resources.p1?.arcadeUpJ)&&isOriginalArcadeGroundU(resources.p1?.arcadeGroundU)&&
  isOriginalStockBishaCutIn(resources.p1?.arcadeBishaCutIn)&&isOriginalIchigoGroundBisha(resources.p1?.arcadeBisha)&&isVerifiedOriginalKonEffects(resources.kon?.effects)&&ownsStockBattleLoadingReceipts(resources,receipts);
}
export function ownsArcadeSakuraBisha(a,mission){
 const s=a?.sakuraBishaState,o=states.get(s);
 return !!o&&o.resources.mission===mission&&valid(o.resources,o.receipts)&&a.id==="sakura"&&a.actorSymbol===629&&a.slot==="p2"&&a.active==="sakura-bisha"&&a.frame===s.frame&&ownsSakuraGroundBisha(o.resources.p2.candidate.sakuraBisha,s);
}
export function ownsArcadeSakuraBishaVictim(a,mission){
 const token=victims.get(a?.sakuraBishaVictim);
 return !!token&&token.mission===mission&&a.id==="ichigo"&&a.actorSymbol===642&&a.slot==="p1"&&
  ["zhao3-hurt","zhao3-fly"].includes(a.active)&&ownsStockNarutoZhao3Victim(a);
}
export function stepArcadeSakuraBishaVictim(a,t,mission){
 if(!ownsArcadeSakuraBishaVictim(a,mission))return null;
 const n=stepNarutoZhao3Victim(a,t);return n?.active==="move"?{...n,sakuraBishaVictim:null,child:n.idleFrame??3}:n;
}
function ownDeath(d,actor){
 const death=f({...d,actor:f(actor),frame:actor.frame,actionState:actor.actionState,phase:actor.zhao3Victim.phase});
 deaths.add(death);return death;
}
export function ownsArcadeSakuraBishaFatal(d,mission=d?.mission,entry=d?.candidateEntry){
 return deaths.has(d)&&d.mode===20&&d.mission===mission&&d.candidateEntry===entry&&d.actor.id==="ichigo"&&d.actor.slot==="p1"&&
  d.actor.alive===false&&d.actor.hp===0&&d.result.winner===2&&d.result.loser===1&&isOriginalArcadeCandidateEntry(entry,"sakura");
}
export function claimArcadeSakuraBishaLocked(next,prior,winner,hit){
 const r=lockedReceipts.get(next);
 if(!r||r.prior!==prior||r.winner!==winner||r.hit!==hit)return false;
 lockedReceipts.delete(next);return true;
}
export function advanceArcadeSakuraBishaFatal(d,{animationTick,speedPlus,camera}={}){
 if(!ownsArcadeSakuraBishaFatal(d))throw TypeError("Expected original Sakura fatal");
 const v=stepNarutoZhao3Victim(d.actor,{animation:animationTick,speedPlus,camera,stage:d.stage});
 const events=v.zhao3Events.flatMap(e=>["normal-floor","low-floor"].includes(e.type)?[{type:"floor-impact",symbolId:e.symbol,soundId:e.soundId,x:e.x,y:e.y,shakeY:2*e.shakeY}]:d.early&&e.type==="death-voice"?[e]:[]);
 return {state:ownDeath(d,{...v,renderX:v.x,renderY:v.y}),events};
}
export function createArcadeSakuraBisha({resources,receipts,play,playVoice,effect2,rng=Math.random}={}){
 if(!valid(resources,receipts)||typeof play!=="function"||typeof playVoice!=="function"||!effect2?.audio?.hit)return null;
 const e=resources.p2.candidate,art=e.sakuraBisha,cut=createStockBishaCutInPainter(resources.p1.arcadeBishaCutIn,e.sakuraBishaFace1),common=resources.kon.effects,beginSound=resources.p1.arcadeBisha.cue(488);
 if(!cut||!beginSound||beginSound.sampleRate!==11025||beginSound.numberOfChannels!==1||beginSound.length!==13248)return null;
 const magic=resources.p1.arcadeUpJ.m,guardBreak=resources.p1.arcadeGroundU,profile=stockQualityProfile(loadStockQuality());
 const hitFx=createStockHitEffectTrack(r=>{if(r.source===679)return guardBreak.readImpact(r.age);const cell=magic.frames[Math.max(0,r.age-1)];return cell?{image:magic.image,cell}:null;},{spliceOnExpiry:true,stackShine:true});
 let face=null,flash=null,cast=null,lastPaid=-1,fatalIssued=false,lastLockedFrame=null,shines=[];const events=[];const record=e=>{events.push(f(e));if(events.length>48)events.shift();};
 function project(a,s,entry,animation){
  if(s.frame===1){return {...a,...s,qi:a.qi,active:"move",pose:"idle",actionLabel:"站立",sakuraBishaState:null,child:3,cachedBodyFrame:1,idleFacingTicks:1};}
  states.set(s,{resources,receipts});return {...a,...s,qi:entry?s.qi:a.qi,active:"sakura-bisha",child:0,sakuraBishaState:s,cachedBodyFrame:entry||s.branch?null:animation?s.frame:a.cachedBodyFrame,strike:null};
 }
 function ordinaryHitFx(hit,dead=false){
   const heavy=hit.hitType===5,source=heavy?679:690,cue=heavy?6:3;
   hitFx.mark({source,...hit.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});hitFx.cue(cue);
   play(heavy?guardBreak.audio[6]:effect2.audio.hit);
   if(heavy){hitFx.flash(.2);hitFx.startShake(6,400);if(!dead)playVoice(e.sakuraBishaFly.audio[2],"hurtFly");}
 }
 function sampleLocked(owner,death,victim,body){
   if(!ownsArcadeSakuraBishaFatal(death,resources.mission,e)||!death.early||death.cast!==cast||
      !ownsArcadeSakuraBisha(owner,resources.mission)||owner.cachedBodyFrame!==owner.frame||owner.frame<=death.hit.frame||
      victim.zhao3Victim!==death.actor.zhao3Victim||victim.alive!==false||victim.hp!==0||victim.allowLoseHP!==false||
      victim.cachedBodyFrame!==victim.frame||!victim.isAllowBeHit||victim.hitGap!==0||!body)return null;
   const state=owner.sakuraBishaState,dx=owner.x-state.x,dy=owner.y-state.y;
   const sample=readSakuraBishaHit(art,state,{animation:true,targetBody:{left:body.x-dx,top:body.y-dy,right:body.x+body.width-dx,bottom:body.y+body.height-dy}});
   return sample?{...sample,dx,dy}:null;
 }
 function consume(a,s,other,t){
  if(s.events.includes("cinema-start")){face=startStockBishaCutIn(s.x,other.x,t.camera.zoom);flash={age:0,x:s.x,y:s.y-50};play(beginSound);record({type:"cinema-start",frame:s.frame});}
  else if(face)face=advanceStockBishaCutIn(face);
  if(s.events.includes("cinema-end")){face=null;record({type:"cinema-end",frame:s.frame});}
  if(s.events.includes("cue-58")){play(art.cue(588));record({type:"cue",frame:s.frame,id:58});}
  if(s.events.includes("cue-250")){play(art.cue(615));record({type:"cue",frame:615,id:250});}
  if(s.events.includes("shine-white"))shines.push({alpha:30,color:"#ffffff"});
  if(s.events.includes("shine-pink"))shines.push({alpha:20,color:"#ff1b40"});
  if(s.branch)record({type:"checker",frame:603,targetX:other.x,targetY:other.y,x:s.x});
 }
 return f({
  enter(a,other,cmd,t,x){if(!valid(resources,receipts)||!other.alive||other.id!=="ichigo"||other.actorSymbol!==642||other.slot!=="p1"||
   !other.grounded||other.inAir||a.y!==resources.map.stage.playerBottom||other.y!==a.y)return null;
   const s=beginSakuraGroundBisha(art,a,cmd,{enabled:t.actionEnabled!==false,animation:t.animation,x,speedPlus:t.speedPlus??.5});if(!s)return null;
   cast=f({});lastPaid=-1;fatalIssued=false;lastLockedFrame=null;record({type:"enter",frame:s.frame,qiBefore:a.qi,qiAfter:s.qi});return project(a,s,true,t.animation);},
  step(a,other,t,x,body){
   if(!ownsArcadeSakuraBisha(a,resources.mission))return null;
   const s=stepSakuraGroundBisha(art,a.sakuraBishaState,{worldRan:!a.sakuraBishaState.casterOnly,animation:t.animation,x,speedPlus:t.speedPlus??.5,targetBody:body,vec2X:a.vec2X??0,damping2X:a.damping2X??0});
   if(!s)return null;consume(a,s,other,t);return project(a,s,false,t.animation);
  },
  contact(owner,victim,body,t,{competing=false,round}={}){
   if(!cast||fatalIssued||!ownsArcadeSakuraBisha(owner,resources.mission)||!t.animation||owner.cachedBodyFrame!==owner.frame||
     victim.cachedBodyFrame!==victim.frame||!victim.alive||!victim.isAllowBeHit||victim.hitGap>0||!body)return null;
   const state=owner.sakuraBishaState,dx=owner.x-state.x,dy=owner.y-state.y;
   const sample=readSakuraBishaHit(art,state,{animation:true,targetBody:{left:body.x-dx,top:body.y-dy,right:body.x+body.width-dx,bottom:body.y+body.height-dy}});
   if(!sample)return null;
   if(lastPaid===t.outerTick)return null;
   const {hitVO,rect,frame}=sample;
   const ownVictim=ownsArcadeSakuraBishaVictim(victim,resources.mission)&&victims.get(victim.sakuraBishaVictim).cast===cast;
   const neutral=victim.active==="move"&&victim.actionState===0&&["idle","walk"].includes(victim.pose);
   if(competing||t.timeoutHpLocked||victim.id!=="ichigo"||victim.actorSymbol!==642||victim.slot!=="p1"||!victim.grounded||victim.inAir||
      !(neutral||ownVictim&&victim.active==="zhao3-hurt")||victim.steel||victim.defending||victim.hurtOverride||victim.defenseRate!==1||victim.flatDefense!==0)
     return {boundary:"sakura-bisha-contact-boundary"};
   const out=readSakuraBishaContactOutcome(owner,victim,hitVO);
   if(!out||out.kind!=="hit")return {boundary:"sakura-bisha-contact-boundary"};
   const fatal=out.hpAfter===0;
   const hitCenter={x:rect.x+rect.width/2+dx,y:rect.y+rect.height/2+dy};
   const hit={kind:fatal?"ko":"hit",sourceAction:"sakura-bisha",id:hitVO.id,attacker:"p2",target:"p1",frame,hpBefore:victim.hp,hpAfter:out.hpAfter,
     hitType:hitVO.hitType,hitVO,hurtVelocity:out.hurtVelocity,hitCenter,wall:!!out.recoil,recoil:out.recoil?.x??0,recoilDamping:out.recoil?.dampingX??0};
   if(fatal){
     // Same-cast F604 → F608 early light fatal, exact right-wall cohort.
     // Existing final heavy wall path remains unchanged.
     const mission=resources.mission,stage=resources.map.stage,previous=victims.get(victim.sakuraBishaVictim);
     const early=frame===608&&hitVO.id==="bs1"&&previous?.frame===604&&previous?.hitId==="bs1"&&victim.frame===781&&
       victim.zhao3Victim?.age===4&&[-1,1].includes(victim.facing)&&owner.facing===Math.sign(victim.x-owner.x)&&!owner.isTouchSide&&
       isOriginalEnhancedKoBackground(e.arcadeSakuraBishaBackground);
     if(!ownVictim||victim.active!=="zhao3-hurt"||!(hitVO.id==="bs"||early)||!out.recoil||!victim.isTouchSide||!victim.isTouchBottom||
       !owner.grounded||owner.inAir||!owner.isTouchBottom||owner.y!==stage.playerBottom||victim.y!==stage.playerBottom||
       t.mode!==20||t.arcadeMission!==mission||t.stage!==stage||t.actionEnabled!==true||
       !Number.isInteger(round)||round<1)return {boundary:"sakura-bisha-fatal-boundary"};
     const n=beginStockSakuraBishaFatalVictim(victim,hit);if(!n)return {boundary:"sakura-bisha-fatal-boundary"};
     const row=f({...hit,tick:t.outerTick,round}),dead={...n,sakuraBishaVictim:null,pose:"ko-hurt"};
     const d=ownDeath({mode:20,mission,candidateEntry:e,stage,result:f({cause:"ko",winner:2,loser:1,draw:false,isTimerOver:false}),
       loserAlive:false,loserHp:0,loserFighterId:"ichigo",winnerFighterId:"sakura",hit:row,...(early?{early:true,cast}: {})},dead);
     lastPaid=t.outerTick;fatalIssued=true;if(early)lastLockedFrame=608;record({type:"fatal",frame,hitId:hitVO.id});
     if(early)ordinaryHitFx(hit,true);
     // Type5 and KO presentation share one existing runtime track. Never emit
     // living hurtFly or a duplicate heavy effect here.
     return {p1:{...dead,koDeath:d},p2:{...owner,vec2X:out.recoil.x,vec2Y:0,damping2X:out.recoil.dampingX,damping2Y:0},freeze:out.freeze,hit:row,ko:d};
   }
   const n=beginStockSakuraBishaVictim(victim,hit);if(!n)return {boundary:"sakura-bisha-victim"};
   const receipt=f({});victims.set(receipt,{mission:resources.mission,cast,frame,hitId:hitVO.id});lastPaid=t.outerTick;
   ordinaryHitFx(hit);
   return {p1:{...n,sakuraBishaVictim:receipt,qi:Math.min(300,victim.qi+out.victimQi)},
     p2:{...owner,...(out.recoil?{vec2X:out.recoil.x,vec2Y:0,damping2X:out.recoil.dampingX,damping2Y:0}:{})},freeze:out.freeze,hit};
  },
  lockedContactBoundary:(owner,death,victim,body)=>!!sampleLocked(owner,death,victim,body),
  lockedContact(owner,death,victim,body,{tick,round}={}){
   const sample=sampleLocked(owner,death,victim,body);
   if(!sample)return null;
   const {hitVO,frame,rect,dx,dy}=sample,prior=death.lockedFrame??608,stage=resources.map.stage;
   if(!(frame===612&&prior===608&&hitVO.id==="bs1"||frame===616&&prior===612&&hitVO.id==="bs")||
      lastLockedFrame!==prior||!Number.isSafeInteger(tick)||tick<=death.hit.tick||round!==death.hit.round||
      victim.id!=="ichigo"||victim.actorSymbol!==642||victim.slot!=="p1"||victim.frame!==death.actor.frame||victim.facing!==death.actor.facing||
      victim.qi!==death.actor.qi||victim.currentHurtDamage!==death.actor.currentHurtDamage||victim.y!==death.actor.y||
      !victim.isTouchSide||!victim.isTouchBottom||!owner.isTouchBottom||owner.isTouchSide||!owner.grounded||owner.inAir||
      owner.y!==stage.playerBottom||victim.y!==stage.playerBottom||owner.facing!==Math.sign(victim.x-owner.x)||
      victim.steel||victim.defending||victim.hurtOverride||victim.defenseRate!==1||victim.flatDefense!==0)return {boundary:"sakura-bisha-locked-contact-boundary"};
   const out=readSakuraBishaContactOutcome(owner,victim,hitVO,{hpLocked:true});
   if(out?.kind!=="hit"||!out.recoil)return {boundary:"sakura-bisha-locked-contact-boundary"};
   const hit=f({kind:"hit",hpLocked:true,sourceAction:"sakura-bisha",id:hitVO.id,attacker:"p2",target:"p1",frame,tick,round,hpBefore:0,hpAfter:0,
     hitType:hitVO.hitType,hitVO,hurtVelocity:out.hurtVelocity,hitCenter:{x:rect.x+rect.width/2+dx,y:rect.y+rect.height/2+dy},
     wall:true,recoil:out.recoil.x,recoilDamping:out.recoil.dampingX});
   const victimNext=refreshStockSakuraBishaLockedVictim(victim,hit);if(!victimNext)return {boundary:"sakura-bisha-locked-contact-boundary"};
   const next=ownDeath({...death,lockedFrame:frame},{...victimNext,renderX:victimNext.x,renderY:victimNext.y}),
     winner={...owner,vec2X:out.recoil.x,vec2Y:0,damping2X:out.recoil.dampingX,damping2Y:0};
   lastLockedFrame=frame;lockedReceipts.set(next,{prior:death,winner,hit});record({type:"locked-hit",frame,hitId:hitVO.id});
   // Type5 belongs to the KO runtime, whose actual slow-motion effect clock
   // also owns the death voice; light F612 stays on the signed ordinary track.
   if(hit.hitType===4)ordinaryHitFx(hit,true);
   return {death:next,winner,hit,freeze:out.freeze};
  },
  body:a=>ownsArcadeSakuraBisha(a,resources.mission)?art.body(a):null,
  drawActor:(ctx,a)=>ownsArcadeSakuraBisha(a,resources.mission)&&art.draw(ctx,a),
  drawBack:ctx=>face?cut.draw(ctx,face):false,
  draw(ctx){hitFx.draw(ctx);if(!flash)return;const p=readOriginalKonEffectFrame(common,"flash",flash.age),c=p?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(p.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}},
  advanceFx(animation){hitFx.advance(animation);if(flash&&animation&&++flash.age>=16)flash=null;
   const loss=stockShineLoss(profile,animation);if(loss)shines=shines.map(v=>({...v,alpha:v.alpha-loss})).filter(v=>v.alpha>5);},
  drawShine(ctx){hitFx.shine(ctx);if(!shines.length)return;ctx.save();try{ctx.globalCompositeOperation="lighter";for(const v of shines){ctx.globalAlpha=v.alpha/100;ctx.fillStyle=v.color;ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftY:hitFx.shiftY,
  cinematic:()=>!!face,read:()=>f({face:face?[face.slot,face.frame]:null,flash:flash?f({...flash}):null,events:f([...events]),hitFx:hitFx.witness(),shines:f(shines.map(v=>f({...v})))}),
  clear(){face=null;flash=null;cast=null;shines=[];lastPaid=-1;fatalIssued=false;lastLockedFrame=null;hitFx.reset();events.length=0;}
 });
}
