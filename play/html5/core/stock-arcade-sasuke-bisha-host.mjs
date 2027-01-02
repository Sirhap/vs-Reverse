// Ordinary #548 Mode20 ground I using the original training source clock.
// The non-damaging checker and the subsequent signed attack rectangle are
// separate. Only the signed live, open-floor neutral victim admission is
// paid here; wall, trade and other targets remain boundaries.
import {enterSasukeGroundBisha,stepSasukeGroundBisha,sampleSasukeGroundBishaHit,isSasukeGroundBishaClock} from "./stock-sasuke-ground-bisha.mjs";
import {isOriginalSasukeGroundBisha} from "./original-stock-sasuke-ground-bisha.mjs";
import {isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {createSasukeBishaPresentation} from "./stock-sasuke-bisha-presentation.mjs";
import {isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {isOriginalEnhancedKoBackground} from "./original-stock-enhanced-ko-background.mjs";
import {isOriginalStockShockImpact} from "./original-stock-shock-impact.mjs";
import {beginNarutoZhao3Victim,beginStockSasukeBishaFatalVictim,ownsStockNarutoZhao3Victim,stepNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";
import {stockHitEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
const f=Object.freeze,states=new WeakMap(),victims=new WeakMap(),deaths=new WeakSet(),fatalCasts=new WeakSet();

function ownDeath(d,actor){
 const next=f({...d,actor:f(actor),frame:actor.frame,actionState:actor.actionState,phase:actor.zhao3Victim.phase});deaths.add(next);return next;
}
export function ownsArcadeSasukeBishaFatal(d,mission=d?.mission,entry=d?.candidateEntry){
 return deaths.has(d)&&fatalCasts.has(d.cast)&&d.mode===20&&d.mission===mission&&d.candidateEntry===entry&&d.actor.id==="ichigo"&&d.actor.slot==="p1"&&d.actor.alive===false&&d.actor.hp===0&&d.result.winner===2&&d.result.loser===1&&isOriginalArcadeCandidateEntry(entry,"sasuke");
}
export function advanceArcadeSasukeBishaFatal(d,{animationTick,speedPlus,camera}={}){
 if(!ownsArcadeSasukeBishaFatal(d))throw TypeError("Expected original Sasuke ground bisha fatal");
 const v=stepNarutoZhao3Victim(d.actor,{animation:animationTick,speedPlus,camera,stage:d.stage});
 const events=v.zhao3Events.filter(e=>["normal-floor","low-floor"].includes(e.type)).map(e=>({type:"floor-impact",symbolId:e.symbol,soundId:e.soundId,x:e.x,y:e.y,shakeY:2*e.shakeY}));
 return {state:ownDeath(d,{...v,renderX:v.x,renderY:v.y}),events};
}
export function ownsArcadeSasukeBishaVictim(a,m){
 const v=victims.get(a?.sasukeBishaVictim);
 return !!v&&v.mission===m&&a.id==="ichigo"&&a.actorSymbol===642&&a.slot==="p1"&&a.active==="zhao3-fly"&&ownsStockNarutoZhao3Victim(a);
}
export function stepArcadeSasukeBishaVictim(a,t,m){
 if(!ownsArcadeSasukeBishaVictim(a,m))return null;
 const n=stepNarutoZhao3Victim(a,t);if(!n)return null;
 if(n.active==="move"){victims.delete(a.sasukeBishaVictim);return {...n,sasukeBishaVictim:null,child:n.idleFrame??3};}
 return n;
}
function valid(resources,receipts){
 const m=resources?.mission,e=resources?.p2?.candidate;
 return resources?.mode===20&&isStockArcadeCandidateFirstStage(m)&&m.p2.fighter==="sasuke"&&m.aiLevel===1&&
   isOriginalArcadeCandidateEntry(e,"sasuke")&&isOriginalSasukeGroundBisha(e.arcadeSasukeBisha)&&
   isOriginalStockBishaCutIn(e.arcadeSasukeBishaCutIn)&&isVerifiedOriginalIchigoZhao3Hurt(e.arcadeSasukeUFly)&&
   isOriginalStockShockImpact(e.arcadeSasukeUpJShock)&&isVerifiedOriginalKonAudio(resources.kon?.audio)&&
   isVerifiedOriginalKonEffects(resources.kon?.effects)&&ownsStockBattleLoadingReceipts(resources,receipts);
}
export function ownsArcadeSasukeBisha(a,m){
 const s=a?.sasukeBishaState,o=states.get(s);
 return !!o&&o.live(s)&&o.resources.mission===m&&valid(o.resources,o.receipts)&&
   a.id==="sasuke"&&a.actorSymbol===548&&a.slot==="p2"&&a.active==="sasuke-bisha"&&a.frame===s.frame&&
   isSasukeGroundBishaClock(o.resources.p2.candidate.arcadeSasukeBisha,s);
}
const neutral=(a,id,symbol,slot,y)=>a?.id===id&&a.actorSymbol===symbol&&a.slot===slot&&
  a.alive===true&&a.grounded===true&&!a.inAir&&a.isTouchBottom===true&&a.y===y&&
  a.pose==="idle"&&a.active==="move"&&a.frame===1&&a.actionState===0&&a.cachedBodyFrame===1&&
  a.hitGap===0&&a.isAllowBeHit===true&&a.defending===false&&a.steel===false&&a.hurtOverride===false&&a.defenseRate===1&&a.flatDefense===0;
export function createArcadeSasukeBisha({resources,receipts,play,enhancedBackground=resources?.p2?.candidate?.arcadeSasukeBishaBackground}={}){
 if(!valid(resources,receipts)||typeof play!=="function")return null;
 const e=resources.p2.candidate,m=resources.mission,art=e.arcadeSasukeBisha,stage=resources.map.stage;
 const makeView=()=>createSasukeBishaPresentation(art,e.arcadeSasukeBishaCutIn,{audio:resources.kon.audio,effects:resources.kon.effects},play);
 let view=makeView(),current=null,shade=[],counter=0,events=[],cast=null,branchSeen=false,paid=false,victimToken=null;if(!view)return null;
 const record=event=>{events.push(f(event));if(events.length>48)events.shift();},live=s=>current===s;
 function project(a,s,enter,animation){
   current=s;
   if(s.pose==="idle"){current=null;return {...a,...s,qi:a.qi,active:"move",child:3,sasukeBishaState:null,strike:null,steel:false,cachedBodyFrame:1,idleFacingTicks:1};}
   states.set(s,{resources,receipts,live});
   return {...a,...s,qi:enter?s.qi:a.qi,active:"sasuke-bisha",child:0,sasukeBishaState:s,strike:null,
     cachedBodyFrame:enter||s.branch||!s.bodyWarm?null:animation?s.frame:a.cachedBodyFrame};
 }
 const host=f({
   enter(a,target,cmd,t,x){
     if(current||!valid(resources,receipts)||t.actionEnabled!==true||cmd?.action!=="bisha"||!neutral(a,"sasuke",548,"p2",stage.playerBottom)||
       !neutral(target,"ichigo",642,"p1",stage.playerBottom)||!Number.isFinite(x)||a.facing!==-target.facing||
       Math.sign(target.x-a.x)!==a.facing||!Number.isFinite(a.qi)||a.qi<100||a.qi>300||a.vec2X||a.vec2Y)return null;
     const s=enterSasukeGroundBisha(art,{...a,x},{super:true},{enabled:true});
     if(!s)return null;fatalCasts.delete(cast);cast=f({});branchSeen=paid=false;record({type:"enter",frame:538,qiBefore:a.qi,qiAfter:s.qi});return project(a,s,true,t.animation);
   },
   step(a,target,t,x,body){
     if(!ownsArcadeSasukeBisha(a,m)||target?.id!=="ichigo"||target.actorSymbol!==642||target.slot!=="p1"||!t.camera)return null;
     if(!target.alive&&!(t.actionEnabled===false&&ownsArcadeSasukeBishaFatal(target.koDeath,m,e)&&target.koDeath.cast===cast))return null;
     const s=stepSasukeGroundBisha(art,a.sasukeBishaState,{animation:t.animation,worldRan:!current.casterOnly,x,speedPlus:t.speedPlus??.5,targetBody:body});
     if(view.consume(s,target.x,t.camera.zoom)){
       if(s.cues.includes(8))record({type:"cinema-start",frame:541});
       if(current.casterOnly&&!s.casterOnly)record({type:"cinema-end",frame:s.frame});
       for(const id of s.cues)record({type:"cue",frame:s.frame,id});
       if(s.branch){branchSeen=true;record({type:"checker",sourceFrame:575,frame:s.frame,x:s.x,targetX:target.x,targetY:target.y});}
       if(s.shine===648163)record({type:"shine",frame:s.frame,color:s.shine});
     }
     return project(a,s,false,t.animation);
   },
   contact(owner,v,body,t,{competing=false,round}={}){
     if(!ownsArcadeSasukeBisha(owner,m)||!t.animation||owner.cachedBodyFrame!==owner.frame||v.cachedBodyFrame!==v.frame||
       !v.alive||!v.isAllowBeHit||v.hitGap!==0||!body)return null;
     const s=owner.sasukeBishaState,dx=owner.x-s.x,dy=owner.y-s.y;
     const h=sampleSasukeGroundBishaHit(art,s,{...body,x:body.x-dx,y:body.y-dy});
     if(!h)return null;
     const eligible=!competing&&!t.timeoutHpLocked&&v.id==="ichigo"&&v.actorSymbol===642&&v.slot==="p1"&&v.grounded===true&&!v.inAir&&
       v.isTouchBottom===true&&v.y===stage.playerBottom&&v.defending===false&&v.steel===false&&v.hurtOverride===false&&v.defenseRate===1&&v.flatDefense===0;
     const vo=h.hitVO,rect=f({x:h.rect.x+dx,y:h.rect.y+dy,width:h.rect.width,height:h.rect.height});
     const exact=cast&&branchSeen&&h.sourceFrame===577&&vo.id==="bs"&&vo.power===300&&vo.hitType===9&&vo.hitx===15&&vo.hity===0&&
       vo.hurtType===1&&vo.hurtTime===0&&vo.isBreakDef===false&&owner.grounded===true&&!owner.inAir&&owner.isTouchBottom===true&&
       owner.y===stage.playerBottom&&owner.actionState===12&&owner.steel===false&&owner.isTouchSide===false&&owner.vec2X===0&&owner.vec2Y===0&&
       v.isTouchSide===false&&Math.abs(v.x-(stage.left+10))>3&&Math.abs(v.x-(stage.right-10))>3&&v.facing===-owner.facing&&
       Math.sign(v.x-owner.x)===owner.facing&&neutral(v,"ichigo",642,"p1",stage.playerBottom)&&v.allowLoseHP!==false;
     if(!paid&&eligible&&exact&&v.hp>0&&v.hp<=300&&t.mode===20&&t.arcadeMission===m&&t.stage===stage&&t.actionEnabled===true&&
        Number.isInteger(round)&&round>0&&enhancedBackground===e.arcadeSasukeBishaBackground&&isOriginalEnhancedKoBackground(enhancedBackground)){
       const hit=f({kind:"ko",sourceAction:"sasuke-bisha",id:"bs",attacker:"p2",target:"p1",frame:h.sourceFrame,
         sourceFrame:h.sourceFrame,hpBefore:v.hp,hpAfter:0,hitType:9,hitVO:vo,wall:false,recoil:null,
         hurtVelocity:f({x:15*owner.facing,y:0}),hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),tick:t.outerTick,round});
       const n=beginStockSasukeBishaFatalVictim(v,hit);if(!n)return {boundary:"sasuke-bisha-fatal-boundary"};
       const dead={...n,pose:"ko-hurt",hurt:null,strike:null,defending:false,steel:false};
       fatalCasts.add(cast);
       const d=ownDeath({mode:20,mission:m,candidateEntry:e,stage,cast,result:f({cause:"ko",winner:2,loser:1,draw:false,isTimerOver:false}),
         loserAlive:false,loserHp:0,loserFighterId:"ichigo",winnerFighterId:"sasuke",hit},dead);
       paid=true;record({type:"fatal",frame:h.sourceFrame,hitId:"bs",hpBefore:v.hp,hpAfter:0,tick:t.outerTick});
       return {p1:{...dead,koDeath:d},p2:owner,freeze:stockHitEffectFreezeFrames(9),hit,ko:d};
     }
     if(!paid&&eligible&&exact&&v.hp>300){
       const hit=f({kind:"hit",sourceAction:"sasuke-bisha",id:"bs",attacker:"p2",target:"p1",frame:h.sourceFrame,
         sourceFrame:h.sourceFrame,hpBefore:v.hp,hpAfter:v.hp-300,hitType:9,hitVO:vo,wall:false,recoil:null,
         hurtVelocity:f({x:15*owner.facing,y:0}),hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2})});
       const n=beginNarutoZhao3Victim(v,hit);
       victimToken=f({});victims.set(victimToken,{mission:m,cast});paid=true;
       record({type:"hit",frame:h.sourceFrame,hitId:"bs",hpBefore:v.hp,hpAfter:hit.hpAfter,tick:t.outerTick});
       return {p1:{...n,sasukeBishaVictim:victimToken,hurt:null,strike:null,defending:false,steel:false,qi:Math.min(300,v.qi+20)},
         p2:owner,freeze:stockHitEffectFreezeFrames(9),hit};
     }
     const boundary=paid?"sasuke-bisha-rehit-boundary":eligible&&v.hp<=vo.power?"sasuke-bisha-fatal-boundary":"sasuke-bisha-contact-boundary";
     const witness=f({type:"contact-boundary",frame:h.sourceFrame,hitVO:vo,hpBefore:v.hp,
       hpAfterIfPaid:Math.max(0,v.hp-vo.power),rect,boundary});
     record(witness);return f({boundary,hitVO:vo});
   },
   body:a=>ownsArcadeSasukeBisha(a,m)&&a.cachedBodyFrame===a.frame?art.area(a.frame,a.x,a.y,a.facing,"bdmn"):null,
   drawActor:(ctx,a)=>ownsArcadeSasukeBisha(a,m)&&art.draw(ctx,a.frame,a.x,a.y,a.facing,{steel:a.steel}),
   advanceFx(animation,prior){
     view.advance(animation);
     if(animation){if(ownsArcadeSasukeBisha(prior,m)&&prior.sasukeBishaState.shadow&&counter++>1){counter=0;shade.push({frame:prior.frame,x:prior.renderX??prior.x,y:prior.renderY??prior.y,facing:prior.facing,alpha:.8});}
       shade=shade.map(a=>({...a,alpha:a.alpha-.1})).filter(a=>a.alpha>0);}
   },
   drawShadows(ctx){for(const a of [...shade].reverse()){ctx.save();try{ctx.globalAlpha*=a.alpha;art.draw(ctx,a.frame,a.x,a.y,a.facing,{shadow:true});}finally{ctx.restore();}}},
   drawBack:ctx=>view.drawBack(ctx),draw:ctx=>view.drawFlash(ctx),drawShine:ctx=>view.drawShine(ctx),
   cinematic:()=>view.hidden(),
   read(){const r=view.read();return f({face:r.face?[r.face.slot,r.face.frame]:null,flash:r.flash,shine:r.shine,events:f([...events]),shadows:f(shade.map(a=>f({...a})))});},
   clear(){fatalCasts.delete(cast);current=cast=null;branchSeen=paid=false;victims.delete(victimToken);victimToken=null;view=makeView();shade=[];counter=0;events=[];}
 });
 return host;
}
