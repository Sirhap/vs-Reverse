// Original ordinary Toushirou F2/#612. The shared host still owns movement,
// contact order, health, qi, and hitstop; this profile owns only signed source.
import {enterToushirouFirstJ,stepToushirouFirstJ,readToushirouFirstJHitVO,readToushirouJ23HitVO} from "./stock-toushirou-first-j.mjs";
import {isOriginalToushirouJ23} from "./original-stock-toushirou.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {playCandidateGroundHurtVoice} from "./stock-candidate-hurt-voice.mjs";
export const id="toushirou",symbol=612,hurtFrame=873,idleFrames=16;
export {enterToushirouFirstJ as enterJ,stepToushirouFirstJ as stepJ,readToushirouFirstJHitVO as readHitVO};
const enabled=(entry,mode)=>mode===40&&isOriginalToushirouJ23(entry.toushirouChain);
const chainArt=(entry,a)=>a.actionLabel==="砍1"?entry.firstJ:entry.toushirouChain;
const chainOptions=(entry,input,mode,a,active)=>enabled(entry,mode)&&a.slot==="p2"
 ?{chainPack:entry.toushirouChain,input:active===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function contact(entry,a,b,mode,bodyOf){
 if(!enabled(entry,mode)||!a.alive||!b.alive||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return;
 if(a.id===id&&a.actorSymbol===symbol&&a.slot==="p2"&&a.active==="candidate-j"&&b.id==="ichigo"&&b.slot==="p1"){
  const pack=chainArt(entry,a),hitVO=(a.actionLabel==="砍1"?readToushirouFirstJHitVO:readToushirouJ23HitVO)(pack,a.candidateJ);
  const mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=bodyOf(b),rect=mark&&target&&stockSecondJIntersection(box(mark),box(target));
  return hitVO&&rect?{hitVO,rect}:null;
 }
 if(a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&b.id===id&&b.slot==="p2"&&["candidate-j","candidate-hurt"].includes(b.active)){
  const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=bodyOf(b);
  const rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),box(target));
  return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
 }
}
function victimHurt(entry,owner,victim,hit,world){
 if(!enabled(entry,world.mode)||owner.id!==id||owner.actorSymbol!==symbol||owner.slot!=="p2"||owner.active!=="candidate-j"||victim.id!=="ichigo"||victim.slot!=="p1"||
    hit.kind!=="hit"||hit.hpAfter<=0||hit.hitVO!==readToushirouJ23HitVO(entry.toushirouChain,owner.candidateJ)||hit.id!=="k3")return;
 // Original k3 hurtType0 is ordinary airborne recoil, not a fly/down state.
 return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
}
function stepVictim(entry,a,c){
 if(enabled(entry,c.mode)&&a.id==="ichigo"&&a.slot==="p1"&&a.xzAirHurt){
  const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};
 }
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps),frames=entry.toushirouChain?[172,194,195]:[];
 const buffers={152:entry.firstJ.sound(152),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt"),...Object.fromEntries(frames.map(f=>[f,entry.toushirouChain.sound(f)]))};
 return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>f===152||frames.includes(f)?[f]:[],
  move:a=>a.pose==="walk"&&[13,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
}
export const ground=Object.freeze({directions:()=>false,chainArt,chainOptions,contact,victimHurt,stepVictim,audio});
// Reuse the shared effect clock and the source Type6/ordinary voice packs.
// k1/k2 Type1 still belongs to the existing shared first-J renderer.
export function createToushirouChainMedia(entry,{getSfxGain,rng=Math.random}={}){
 if(!enabled(entry,40)||!isOriginalTentenType6(entry.toushirouType6)||!isOriginalIchigoHurtVoice(entry.toushirouHurtVoice))return null;
 const heavy=entry.toushirouType6,voices=entry.toushirouHurtVoice;
 const track=createStockHitEffectTrack(e=>e.source===507?heavy.readImpact(e.age):null);
 const sound=createLocalRoundAudio({29:heavy.voice,...voices.audio},[29,...voices.order],{getSfxGain});
 const voice={isPlaying:sound.isPlaying,play(n){sound.play(n);track.cue(n);}};
 return Object.freeze({unlock:sound.unlock,step(animation,contacts){
  track.advance(animation);
  for(const c of contacts)if(c.attacker==="p2"&&c.target==="p1"&&c.kind==="hit"&&c.id==="k3"&&c.hitType===6){
   track.mark({source:507,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});voice.play(29);track.flash();track.startShake(6,400);
   playCandidateGroundHurtVoice(c,voice,voices.order,rng,"p1");
  }
 },draw:track.draw,shiftY:track.shiftY,shine:track.shine,witness:track.witness,dispose:sound.destroy});
}
