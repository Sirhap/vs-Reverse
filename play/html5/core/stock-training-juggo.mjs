// Ordinary #505 native chain. The shared lane keeps input, collision, freeze and KO ownership.
import {enterJuggoFirstJ,stepJuggoFirstJ,readJuggoFirstJHitVO,readJuggoChainHitVO} from "./stock-juggo-first-j.mjs";
import {isOriginalJuggoChain} from "./original-stock-juggo.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
export const symbol=505,hurtFrame=1085,idleFrames=12;
export {enterJuggoFirstJ as enterJ,stepJuggoFirstJ as stepJ,readJuggoFirstJHitVO as readHitVO};
const enabled=(entry,mode)=>mode===40&&isOriginalJuggoChain(entry.juggoChain);
const chainArt=(entry,a)=>a.actionLabel==="砍1"?entry.firstJ:entry.juggoChain;
const chainOptions=(entry,input,mode,a,active)=>enabled(entry,mode)&&a.slot==="p2"
 ?{chainPack:entry.juggoChain,input:active===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function contact(entry,a,b,mode,bodyOf){
 if(!enabled(entry,mode)||a.id!=="juggo"||a.slot!=="p2"||a.active!=="candidate-j"||a.actionLabel==="砍1"||b.id!=="ichigo"||!b.alive)return;
 if(a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const pack=entry.juggoChain,hitVO=readJuggoChainHitVO(pack,a.candidateJ),m=pack.attackArea(a.frame,a.x,a.y,a.facing),t=bodyOf(b);
 const rect=m&&t&&stockSecondJIntersection(box(m),box(t));return hitVO&&rect?{hitVO,rect}:null;
}
function victimHurt(entry,owner,victim,hit,world){
 if(!enabled(entry,world.mode)||owner.id!=="juggo"||owner.slot!=="p2"||victim.id!=="ichigo"||victim.slot!=="p1"||hit.kind!=="hit"||hit.hitVO.id!=="k3"||
    hit.hitVO!==readJuggoChainHitVO(entry.juggoChain,owner.candidateJ))return;
 return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hit.hitVO.power*.08)};
}
function stepVictim(entry,a,c){
 if(!enabled(entry,c.mode)||a.slot!=="p1"||a.id!=="ichigo"||!a.xzAirHurt)return;
 const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps),buffers={121:entry.firstJ.sound(121),46:entry.movement.sound(46),201:steps[0],202:steps[1],203:steps[2]};
 if(entry.juggoChain)for(const f of [140,164,167])buffers[f]=entry.juggoChain.sound(f);
 return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>f===121||entry.juggoChain&&[140,164,167].includes(f)?[f]:[],
  move:a=>a.move?.evidence.event==="launch"?[46]:[15,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
}
export const ground=Object.freeze({directions:()=>false,chainArt,chainOptions,contact,victimHurt,stepVictim,audio});
