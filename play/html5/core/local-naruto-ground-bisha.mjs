// Mode22 P2 original signed ground bisha; source action and private local receipt.
import {isOriginalNarutoGroundBisha} from "./original-naruto-ground-bisha.mjs";
import {neutralActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
import {localStockWorldBody} from "./local-duel-contact.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {stepSteelStamina} from "./stock-naruto-zhao3-counter.mjs";
import {beginNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";
import {canEnterNarutoGroundBisha,stepNarutoGroundBishaMotion} from "./stock-arcade-naruto-ground-bisha.mjs";
import {createArcadeNarutoBishaPresentation} from "./stock-arcade-naruto-bisha-presentation.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {stockHitEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
import {getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
export function createLocalNarutoGroundBishaClock(pack){
 if(!isOriginalNarutoGroundBisha(pack))return null;
 const issued=new WeakSet();
 const owns=s=>issued.has(s)&&isOriginalNarutoGroundBisha(pack);
 function step(a,prior,{input={},actionEnabled=false,mode,...clock}={}){
  if(mode!==22||a?.id!=="naruto"||a.slot!=="p2"||!a.alive||
    (prior?!owns(prior)||prior.frame===1||a.active!=="naruto-ground-bisha"||a.bishaState!==prior||a.frame!==prior.frame:
      a.active!=="move"||a.y!==clock.stage?.playerBottom||["assist","attack","skill","jump","dash","zhao1","zhao2","zhao3","bishaUp","bishaSuper"].some(k=>input[k])||!canEnterNarutoGroundBisha(a,{super:input.bisha===true},actionEnabled)))return null;
  const s=stepNarutoGroundBishaMotion(pack,a,prior,clock);
  if(s)issued.add(s);
  return s;
 }
 return Object.freeze({step,owns});
}
const owners=new WeakMap();
export function ownsLocalNarutoGroundBisha(a){return a?.id==="naruto"&&a.slot==="p2"&&a.active==="naruto-ground-bisha"&&a.frame===a.bishaState?.frame&&isOriginalNarutoGroundBisha(owners.get(a.bishaState));}
export function readLocalNarutoGroundBishaBody(a){return ownsLocalNarutoGroundBisha(a)?a.bishaState.body:null;}
export function createLocalNarutoGroundBisha(pack){
 const lane=createLocalNarutoGroundBishaClock(pack);if(!lane)return null;
 const struck=new WeakMap();
 function step(a,target,input,c){
  const prior=ownsLocalNarutoGroundBisha(a)?a.bishaState:null;
  const s=lane.step(a,prior,{...c,input,justHit:id=>target.active==="hurt"&&struck.get(target.bishaHurt)===id});
  if(!s)return null;
  if(s.frame===1)return neutralActor({...a,...s,bishaState:null},c.animation);
  owners.set(s,pack);
  const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
  return {...a,...s,bishaState:s,active:"naruto-ground-bisha",pose:"attack",grounded:true,
    cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,attackEvent:null,swingFrame:null};
 }
 function contact(pair,p1,p2,c){
  if(c.mode!==22||!c.animation||!ownsLocalNarutoGroundBisha(p2)||!p2.bishaState.hit||p2.cachedBodyFrame!==p2.frame||
    pair.ko||pair.contacts?.length||c.suppressContacts||c.timeoutHpLocked)return pair;
  const {rect,vo}=p2.bishaState.hit,body=localStockWorldBody(p1);
  const overlap=stockSecondJIntersection(stockSecondJWorldRect(rect,p2),body&&{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
  if(!overlap||!p1.alive||p1.canBeHit===false||p1.hitGap>0)return pair;
  if(p1.id!=="ichigo"||p1.slot!=="p1"||!p1.grounded||p1.inAir||p1.y!==570||p1.hp<=vo.power||
    !["move","hurt"].includes(p1.active)||p1.active==="move"&& !["idle","walk"].includes(p1.pose))
    return {...pair,narutoBishaBoundary:"naruto-ground-bisha-contact"};
  const hit=Object.freeze({id:vo.id,hitVO:vo,kind:"hit",sourceAction:"naruto-ground-bisha",hitType:vo.hitType,attacker:"p2",target:"p1",
    sourceFrame:p2.frame,rawDamage:vo.power,hpBefore:p1.hp,hpAfter:p1.hp-vo.power,hpLost:vo.power,hitRect:overlap,
    hitCenter:Object.freeze({x:overlap.x+overlap.width/2,y:overlap.y+overlap.height/2}),hurtVelocity:Object.freeze({x:vo.hitx*p2.facing,y:vo.hity})});
  const receipt={};struck.set(receipt,vo.id);
  const victim=vo.hurtType===1?beginNarutoZhao3Victim(pair.p1,hit):{...applyLocalStockHurt(pair.p1,hit),bishaHurt:receipt};
  return {...pair,p1:{...victim,qi:c.trackQi?Math.min(300,(victim.qi??0)+vo.power*.08):victim.qi},freeze:stockHitEffectFreezeFrames(vo.hitType),contacts:[hit]};
 }
 // Special action early returns bypass the ordinary actor stamina clock.
 return Object.freeze({step(a,b,input,c){const next=step(a,b,input,c);return next&&stepSteelStamina(a,next,c.animation);},contact,owns:ownsLocalNarutoGroundBisha,drawActor(ctx,a){return ownsLocalNarutoGroundBisha(a)&&pack.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);}});
}
export function createLocalNarutoBishaPresentation(pack,cutIn,kon,garra,light,lightAudio,getSfxGain){
 const heavyAudio=getOriginalGarraHitAudioBuffer(garra?.hitAudio),flashAudio=getOriginalKonAudioBuffers(kon?.audio)?.[8];
 if(!heavyAudio||!flashAudio||!lightAudio||!light?.frames)return null;
 const buffers=[...new Set([flashAudio,heavyAudio,lightAudio,...[622,626,652,680,694].flatMap(n=>pack.sounds(n))])];
 const audio=createLocalRoundAudio(buffers,buffers.map((_,i)=>i),{getSfxGain});
 const play=buffer=>audio.play(buffers.indexOf(buffer));
 const cinema=createArcadeNarutoBishaPresentation(pack,cutIn,kon,play);
 if(!cinema){audio.destroy();return null;}
 const fx=createStockHitEffectTrack(e=>e.source===690?(light.frames[Math.max(0,e.age-1)]?{image:light.image,cell:light.frames[Math.max(0,e.age-1)]}:null):readOriginalGarraEffectFrame(garra.effects,"hit-type5",Math.max(0,e.age)));
 return {pack,audio,cinema,fx,dispose(){audio.destroy();},contact(c){
   if(c.sourceAction!=="naruto-ground-bisha")return;
   fx.mark({source:c.hitType===4?690:679,...c.hitCenter,age:0,rotation:Math.floor(Math.random()*360),add:true});
   play(c.hitType===4?lightAudio:heavyAudio);
 }};
}
