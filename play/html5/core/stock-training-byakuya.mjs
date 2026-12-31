// Normal F2/#640 grounded chain. Keep loading, input and hurt receipts owned by the existing training host.
import {enterByakuyaFirstJ,stepByakuyaFirstJ,readByakuyaFirstJHitVO,readByakuyaChainHitVO} from "./stock-byakuya-first-j.mjs";
import {isOriginalByakuyaChain} from "./original-stock-byakuya.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
export const symbol=640,hurtFrame=878,idleFrames=16;
export {enterByakuyaFirstJ as enterJ,stepByakuyaFirstJ as stepJ,readByakuyaFirstJHitVO as readHitVO};
const enabled=(e,m)=>m===40&&isOriginalByakuyaChain(e.byakuyaChain);
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function contact(e,a,b,m,body){
 if(!enabled(e,m)||a.slot!=="p2"||a.id!=="byakuya"||a.active!=="candidate-j"||a.actionLabel==="砍1"||b.slot!=="p1"||b.id!=="ichigo")return;
 if(!b.alive||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const p=e.byakuyaChain,hitVO=readByakuyaChainHitVO(p,a.candidateJ),mark=p.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
 const rect=mark&&target&&stockSecondJIntersection(box(mark),box(target));return rect&&hitVO?{rect,hitVO}:null;
}
function victimHurt(e,a,b,hit,w){
 if(!enabled(e,w.mode)||a.slot!=="p2"||a.id!=="byakuya"||b.slot!=="p1"||b.id!=="ichigo"||hit.kind!=="hit"||hit.id!=="k3"||hit.hitVO!==readByakuyaChainHitVO(e.byakuyaChain,a.candidateJ))return;
 return {...beginSasukeXzJ4Hurt(b,hit),isAllowBeHit:false,qi:Math.min(300,b.qi+hit.hitVO.power*.08)};
}
function stepVictim(e,a,c){
 if(enabled(e,c.mode)&&a.slot==="p1"&&a.id==="ichigo"&&a.xzAirHurt){const n=stepSasukeXzJ4Hurt(a,c);return {...n,isAllowBeHit:n.canBeHit!==false};}
}
function audio(e){
 const steps=getOriginalStockFootstepBuffers(e.steps),buffers={135:e.firstJ.sound(135),201:steps[0],202:steps[1],203:steps[2]};
 const frames=[135];if(isOriginalByakuyaChain(e.byakuyaChain))for(const f of [152,169,171]){frames.push(f);buffers[f]=e.byakuyaChain.sound(f);}
 return {signedClock:frames.length>1,ids:Object.keys(buffers).map(Number),buffers,cues:f=>frames.includes(f)?[f]:[],move:a=>a.pose==="walk"&&[12,21].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
}
export const ground=Object.freeze({directions:()=>false,chainArt:(e,a)=>a.actionLabel==="砍1"?e.firstJ:e.byakuyaChain,chainOptions:(e,input,mode,a,active)=>enabled(e,mode)&&a.slot==="p2"?{chainPack:e.byakuyaChain,input:active===false?{}:input}:{chainPack:null,input:{}},audio,contact,victimHurt,stepVictim});
