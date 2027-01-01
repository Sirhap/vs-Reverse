import {isOriginalTemariChain,isOriginalTemariDownJ,isOriginalTemariUpJ} from "./original-stock-temari.mjs";
import {enterRooftopRivalFirstJ,stepRooftopRivalFirstJ,readRooftopRivalFirstJHitVO,readTemariSecondJHitVO,readTemariThirdJHitVO} from "./stock-rooftop-rival-first-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {stockHitEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {enterTemariDownJ,stepTemariDownJ,readTemariDownJHitVO} from "./stock-temari-down-j.mjs";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {createNarutoZhao3FloorFx,isOriginalZhao3Floor} from "./stock-naruto-zhao3-floor.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {enterTemariUpJ,stepTemariUpJ,readTemariUpJHitVO} from "./stock-temari-up-j.mjs";
import {isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const chainOptions=(e,input,mode,a,enabled)=>mode===40&&a.slot==="p2"&&isOriginalTemariChain(e.temariChain)?{chainPack:e.temariChain,input:enabled===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const chainArt=(e,a)=>a.actionLabel==="砍1"?e.firstJ:a.actionLabel==="砍技1"?e.temariDownJ:a.actionLabel==="砍技2"?e.temariUpJ:e.temariChain;
function contact(e,a,b,mode,bodyOf){
 if(mode!==40||a.slot!=="p2"||a.id!=="temari"||a.active!=="candidate-j"||!["砍2","砍3","砍技1","砍技2"].includes(a.actionLabel))return;
 if(!isOriginalTemariChain(e.temariChain)||a.cachedBodyFrame!==a.frame||a.candidateJ?.frame!==a.frame||b.id!=="ichigo"||!b.alive||!b.grounded||b.hitGap||b.cachedBodyFrame!==b.frame||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const art=chainArt(e,a),hitVO=(a.actionLabel==="砍技1"?readTemariDownJHitVO:a.actionLabel==="砍技2"?readTemariUpJHitVO:a.actionLabel==="砍2"?readTemariSecondJHitVO:readTemariThirdJHitVO)(art,a.candidateJ),attack=art?.attackArea(a.frame,a.x,a.y,a.facing),target=bodyOf(b);
 const rect=hitVO&&b.hp>hitVO.power&&attack&&target&&stockSecondJIntersection(box(attack),box(target));
 return rect?{hitVO,rect}:null;
}
const directions=(e,mode)=>mode===40&&isOriginalTemariDownJ(e.temariDownJ);
function stepGround(e,a,_b,input,c,x,clear){
 const prior=a.active==="candidate-j"&&["砍技1","砍技2"].includes(a.actionLabel)?a.candidateJ:null;
 const options={enabled:c.actionEnabled!==false,x,speedPlus:c.speedPlus??.5},actor={...a,actorSymbol:a.actorSymbol??505};
 const start=prior??(input.up?enterTemariUpJ(e.temariUpJ,actor,input,options):enterTemariDownJ(e.temariDownJ,e.temariChain,actor,input,options));
 if(!start)return;
 const up=start.actionLabel==="砍技2";
 const n=(up?stepTemariUpJ:stepTemariDownJ)(up?e.temariUpJ:e.temariDownJ,start,{animation:c.animation,constrainedX:prior?x:start.x,speedPlus:options.speedPlus});
 const state={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),candidateJ:n,active:"candidate-j",cachedBodyFrame:c.animation?n.frame:prior?a.cachedBodyFrame:null};
 return n.pose==="idle"?clear(state):state;
}
function audio(e){
 const buffers={180:e.firstJ.sound(180)};
 if(isOriginalTemariChain(e.temariChain))for(const f of [208,240,243])buffers[f]=e.temariChain.sound(f);
 if(isOriginalTemariDownJ(e.temariDownJ))for(const f of [330,334])buffers[f]=e.temariDownJ.sound(f);
 if(isOriginalTemariUpJ(e.temariUpJ))for(const f of [280,285])buffers[f]=e.temariUpJ.sound(f);
 const ids=Object.keys(buffers).map(Number);
 return {ids,buffers,signedClock:true,cues:f=>ids.includes(f)?[f]:[]};
}
const isHeavyHit=c=>c.attacker==="p2"&&c.target==="p1"&&c.kind==="hit"&&(c.id==="kj2"&&c.hitType===5||["k3","kj1"].includes(c.id)&&c.hitType===3);
function victimHurt(e,owner,victim,h,world){
 if(world.mode!==40||owner.id!=="temari"||owner.slot!=="p2"||victim.slot!=="p1"||victim.id!=="ichigo"||!isHeavyHit(h))return;
 const down=h.id==="kj1",vo=down?readTemariDownJHitVO(e.temariDownJ,owner.candidateJ):h.id==="kj2"?readTemariUpJHitVO(e.temariUpJ,owner.candidateJ):readTemariThirdJHitVO(e.temariChain,owner.candidateJ);
 if(h.hitVO!==vo)return;
 const n=down?beginNarutoZhao3Victim({...victim,xzAirHurt:false},h):beginSasukeXzJ4Hurt(victim,h);
 return {...n,isAllowBeHit:false,qi:Math.min(300,victim.qi+h.hitVO.power*.08)};
}
function stepVictim(e,a,c){
 if(c.mode!==40||a.slot!=="p1"||a.id!=="ichigo"||!isOriginalTemariChain(e.temariChain))return;
 if(a.xzAirHurt){const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};}
 if(isOriginalTemariDownJ(e.temariDownJ)){
  if(a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.active==="move"?{...n,childFrame:0}:n;}
  const n=releaseNarutoZhao3HurtResume(a,c.animation);if(n!==a)return n;
 }
}
export function createTemariHeavyMedia(e,{getSfxGain,rng=Math.random}={}){
 if(e?.id!=="temari"||!isOriginalTemariChain(e.temariChain)||!isOriginalStockHeavyContact(e.temariHeavy)||!isOriginalIchigoHurtVoice(e.temariVoice))return null;
 const launch=e.temariLaunch;
 if(!isOriginalTemariDownJ(e.temariDownJ)||!isOriginalTemariUpJ(e.temariUpJ)||!isOriginalStockGuardBreakEffects(e.temariType5)||!isVerifiedOriginalIchigoZhao3Hurt(launch?.fly)||!isVerifiedOriginalGroundKoArt(launch?.ko)||!isOriginalZhao3Floor(launch?.floor))return null;
 const heavy=e.temariHeavy,voice=e.temariVoice,track=createStockHitEffectTrack(q=>{
  if(q.source===679)return e.temariType5.read(q.age);
  const cell=heavy.frames[Math.max(0,q.age-1)];return cell?{image:heavy.image,cell}:null;
 });
 const buffers={...heavy.audio,...voice.audio,...launch.fly.audio,...launch.floor.audio,6:e.temariType5.audio};
 const sound=createLocalRoundAudio(buffers,Object.keys(buffers).map(Number),{getSfxGain}),
  floor=createNarutoZhao3FloorFx(launch.floor,{playSound:id=>sound.play(id)});
 return Object.freeze({handlesImpact:isHeavyHit,unlock:()=>sound.unlock(),step(animation,contacts,battle,_prior,worldRan){
  track.advance(animation);floor.advance(animation);
  if(worldRan)for(const event of battle.p1.zhao3Events??[]){
   if(event.type==="victim-voice"&&!sound.isPlaying(event.soundId))sound.play(event.soundId);
   else floor.begin(event);
  }
  for(const h of contacts)if(isHeavyHit(h)){
   const magic=h.hitType===5,cue=magic?6:9;
   track.mark({source:magic?679:651,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});track.flash(.2);track.startShake(6,400);
   sound.play(cue);track.cue(cue);
   if(h.id!=="kj1"&&!voice.order.some(i=>sound.isPlaying(i))&&rng()<=.5)sound.play(voice.order[Math.floor(rng()*voice.order.length)]);
  }
 },draw(ctx){floor.draw(ctx);track.draw(ctx);},drawReaction:(ctx,a)=>drawFirstFormLaunch(ctx,a,launch),shine:ctx=>track.shine(ctx,0),
 shiftY:()=>track.shiftY()+floor.shiftY(),witness:()=>({...track.witness(),floor:floor.read()}),dispose:sound.destroy});
}
export const temariTrainingProfile=Object.freeze({symbol:505,hurtFrame:978,idleFrames:18,enterJ:enterRooftopRivalFirstJ,stepJ:stepRooftopRivalFirstJ,readHitVO:readRooftopRivalFirstJHitVO,
 ground:Object.freeze({chainArt,chainOptions,contact,audio,directions,stepGround,victimHurt,stepVictim,heavyContactFreeze:(c,e)=>isOriginalTemariChain(e.temariChain)&&isHeavyHit(c)&&stockHitEffectFreezeFrames(c.hitType)===24})});
