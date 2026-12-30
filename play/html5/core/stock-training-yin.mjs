// Original #435 ordinary Mode40 owner. Keep chain source and per-fighter
// policies here rather than teaching the shared lane another ad hoc J table.
import {enterYinFirstJ,stepYinFirstJ,readYinFirstJHitVO,readYinChainHitVO} from "./stock-yin-first-j.mjs";
import {isOriginalYinChain} from "./original-stock-yin.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";

export const id="yin",symbol=435,hurtFrame=938,idleFrames=12;
export {enterYinFirstJ as enterJ,stepYinFirstJ as stepJ,readYinFirstJHitVO as readHitVO};
const chainArt=(entry,a)=>a.actionLabel==="砍1"?entry.firstJ:entry.yinChain;
const enabled=(entry,mode)=>mode===40&&isOriginalYinChain(entry.yinChain);
const chainOptions=(entry,input,mode,a,active)=>enabled(entry,mode)&&a.slot==="p2"
 ?{chainPack:entry.yinChain,input:active===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function contact(entry,a,b,mode,bodyOf){
 if(!enabled(entry,mode)||a.id!==id||a.slot!=="p2"||b.id!=="ichigo"||!b.alive||a.active!=="candidate-j"||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return;
 const pack=chainArt(entry,a),hitVO=(a.actionLabel==="砍1"?readYinFirstJHitVO:readYinChainHitVO)(pack,a.candidateJ);
 const mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=bodyOf(b),rect=mark&&target&&stockSecondJIntersection(box(mark),box(target));
 return hitVO&&rect?{hitVO,rect}:null;
}
function victimHurt(entry,owner,victim,hit,world){
 if(!enabled(entry,world.mode)||owner.id!==id||owner.slot!=="p2"||victim.id!=="ichigo"||victim.slot!=="p1"||owner.active!=="candidate-j")return;
 const vo=hit.hitVO;
 if(vo!==readYinChainHitVO(entry.yinChain,owner.candidateJ)||!["k4","k5"].includes(vo.id))return;
 const next=vo.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false};
 return {...next,qi:Math.min(300,victim.qi+vo.power*.08)};
}
function stepVictim(entry,a,c){
 if(!enabled(entry,c.mode)||a.slot!=="p1"||a.id!=="ichigo")return;
 if(a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.active==="move"?{...n,childFrame:0}:n;}
 if(a.xzAirHurt){const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};}
 const n=releaseNarutoZhao3HurtResume(a,c.animation);if(n!==a)return n;
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps),buffers={153:entry.firstJ.sound(153),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")};
 if(entry.yinChain)for(const n of [48,93,104,115,118])buffers[n]=entry.yinChain.sound(n);
 return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>f===153?[153]:entry.yinChain?.cueIds(f)??[],
  move:a=>a.pose==="walk"&&[14,19].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
}
export const ground=Object.freeze({directions:enabled,chainArt,chainOptions,contact,victimHurt,stepVictim,audio});
