// Ordinary #566 native training continuation; no other host gets new inputs.
import {enterItachiFirstJ,stepItachiFirstJ,readItachiFirstJHitVO,readItachiChainHitVO} from './stock-itachi-first-j.mjs';
import {isOriginalItachiChain} from './original-stock-itachi.mjs';
import {getOriginalStockFootstepBuffers} from './original-stock-footsteps.mjs';
import {stockSecondJIntersection} from './stock-second-j.mjs';
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from './stock-sasuke-xz-j4-hurt.mjs';
export const symbol=566,hurtFrame=968,idleFrames=8;
export {enterItachiFirstJ as enterJ,stepItachiFirstJ as stepJ,readItachiFirstJHitVO as readHitVO};
const enabled=(entry,mode)=>mode===40&&isOriginalItachiChain(entry.itachiChain);
const chainArt=(entry,a)=>a.actionLabel==='砍1'?entry.firstJ:entry.itachiChain;
const chainOptions=(entry,input,mode,a,active)=>enabled(entry,mode)&&a.slot==='p2'?{chainPack:entry.itachiChain,input:active===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function contact(entry,a,b,mode,bodyOf){
 if(!enabled(entry,mode)||a.id!=='itachi'||a.slot!=='p2'||a.active!=='candidate-j'||b.id!=='ichigo'||!b.alive)return;
 if(a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const pack=chainArt(entry,a),hitVO=(a.actionLabel==='砍1'?readItachiFirstJHitVO:readItachiChainHitVO)(pack,a.candidateJ);
 const m=pack.attackArea(a.frame,a.x,a.y,a.facing),t=bodyOf(b),rect=m&&t&&stockSecondJIntersection(box(m),box(t));
 return hitVO&&rect?{hitVO,rect}:null;
}
function victimHurt(entry,owner,victim,hit,world){
 if(!enabled(entry,world.mode)||owner.id!=='itachi'||owner.slot!=='p2'||victim.id!=='ichigo'||victim.slot!=='p1'||hit.kind!=='hit'||hit.hitVO.id!=='k4'||hit.hitVO!==readItachiChainHitVO(entry.itachiChain,owner.candidateJ))return;
 return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
}
function stepVictim(entry,a,c){
 if(!enabled(entry,c.mode)||a.slot!=='p1'||a.id!=='ichigo'||!a.xzAirHurt)return;
 const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps),buffers={140:entry.firstJ.sound(140),201:steps[0],202:steps[1],203:steps[2]};
 if(entry.itachiChain)for(const f of [157,180,181,206,209])buffers[f]=entry.itachiChain.sound(f);
 return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>f===140||[157,180,181,206,209].includes(f)&&entry.itachiChain?[f]:[],move:a=>a.pose==='walk'&&[14,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
}
export const ground=Object.freeze({directions:()=>false,chainArt,chainOptions,contact,victimHurt,stepVictim,audio});
