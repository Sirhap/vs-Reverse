import {isOriginalTemariChain} from "./original-stock-temari.mjs";
import {enterRooftopRivalFirstJ,stepRooftopRivalFirstJ,readRooftopRivalFirstJHitVO,readTemariSecondJHitVO,readTemariThirdJHitVO} from "./stock-rooftop-rival-first-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {stockHitEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const chainOptions=(e,input,mode,a,enabled)=>mode===40&&a.slot==="p2"&&isOriginalTemariChain(e.temariChain)?{chainPack:e.temariChain,input:enabled===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const chainArt=(e,a)=>a.actionLabel==="砍1"?e.firstJ:e.temariChain;
function contact(e,a,b,mode,bodyOf){
 if(mode!==40||a.slot!=="p2"||a.id!=="temari"||a.active!=="candidate-j"||!["砍2","砍3"].includes(a.actionLabel))return;
 if(!isOriginalTemariChain(e.temariChain)||a.cachedBodyFrame!==a.frame||a.candidateJ?.frame!==a.frame||b.id!=="ichigo"||!b.alive||!b.grounded||b.hitGap||b.cachedBodyFrame!==b.frame||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const hitVO=(a.actionLabel==="砍2"?readTemariSecondJHitVO:readTemariThirdJHitVO)(e.temariChain,a.candidateJ),attack=e.temariChain.attackArea(a.frame,a.x,a.y,a.facing),target=bodyOf(b);
 const rect=hitVO&&b.hp>hitVO.power&&attack&&target&&stockSecondJIntersection(box(attack),box(target));
 return rect?{hitVO,rect}:null;
}
function audio(e){
 const buffers={180:e.firstJ.sound(180)};
 if(isOriginalTemariChain(e.temariChain))for(const f of [208,240,243])buffers[f]=e.temariChain.sound(f);
 const ids=Object.keys(buffers).map(Number);
 return {ids,buffers,signedClock:true,cues:f=>ids.includes(f)?[f]:[]};
}
const isThirdHit=c=>c.attacker==="p2"&&c.target==="p1"&&c.kind==="hit"&&c.id==="k3"&&c.hitType===3;
function victimHurt(e,owner,victim,h,world){
 if(world.mode!==40||owner.id!=="temari"||owner.slot!=="p2"||victim.slot!=="p1"||victim.id!=="ichigo"||!isThirdHit(h)||h.hitVO!==readTemariThirdJHitVO(e.temariChain,owner.candidateJ))return;
 return {...beginSasukeXzJ4Hurt(victim,h),isAllowBeHit:false,qi:Math.min(300,victim.qi+h.hitVO.power*.08)};
}
function stepVictim(e,a,c){
 if(c.mode===40&&a.slot==="p1"&&a.id==="ichigo"&&a.xzAirHurt&&isOriginalTemariChain(e.temariChain)){
  const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};
 }
}
export function createTemariJ3Media(e,{getSfxGain,rng=Math.random}={}){
 if(e?.id!=="temari"||!isOriginalTemariChain(e.temariChain)||!isOriginalStockHeavyContact(e.temariHeavy)||!isOriginalIchigoHurtVoice(e.temariVoice))return null;
 const heavy=e.temariHeavy,voice=e.temariVoice,track=createStockHitEffectTrack(q=>{
  const cell=heavy.frames[Math.max(0,q.age-1)];return cell?{image:heavy.image,cell}:null;
 });
 const sound=createLocalRoundAudio({...heavy.audio,...voice.audio},[9,...voice.order],{getSfxGain});
 return Object.freeze({handlesImpact:isThirdHit,unlock:()=>sound.unlock(),step(animation,contacts){
  track.advance(animation);
  for(const h of contacts)if(isThirdHit(h)){
   track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});track.flash(.2);track.startShake(6,400);
   sound.play(9);track.cue(9);
   if(!voice.order.some(i=>sound.isPlaying(i))&&rng()<=.5)sound.play(voice.order[Math.floor(rng()*voice.order.length)]);
  }
 },draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,witness:track.witness,dispose:sound.destroy});
}
export const temariTrainingProfile=Object.freeze({symbol:505,hurtFrame:978,idleFrames:18,enterJ:enterRooftopRivalFirstJ,stepJ:stepRooftopRivalFirstJ,readHitVO:readRooftopRivalFirstJHitVO,
 ground:Object.freeze({chainArt,chainOptions,contact,audio,directions:()=>false,victimHurt,stepVictim,heavyContactFreeze:(c,e)=>isOriginalTemariChain(e.temariChain)&&isThirdHit(c)&&stockHitEffectFreezeFrames(c.hitType)===24})});
