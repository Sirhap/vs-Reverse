import {isOriginalTemariChain} from "./original-stock-temari.mjs";
import {enterRooftopRivalFirstJ,stepRooftopRivalFirstJ,readRooftopRivalFirstJHitVO,readTemariSecondJHitVO} from "./stock-rooftop-rival-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const chainOptions=(e,input,mode,a,enabled)=>mode===40&&a.slot==="p2"&&isOriginalTemariChain(e.temariChain)?{chainPack:e.temariChain,input:enabled===false?{}:input}:{chainPack:null,input:{}};
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const chainArt=(e,a)=>a.actionLabel==="砍2"?e.temariChain:e.firstJ;
function contact(e,a,b,mode,bodyOf){
 if(mode!==40||a.slot!=="p2"||a.id!=="temari"||a.active!=="candidate-j"||a.actionLabel!=="砍2")return;
 if(!isOriginalTemariChain(e.temariChain)||a.cachedBodyFrame!==a.frame||a.candidateJ?.frame!==a.frame||b.id!=="ichigo"||!b.alive||!b.grounded||b.hp<=50||b.hitGap||b.cachedBodyFrame!==b.frame||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const hitVO=readTemariSecondJHitVO(e.temariChain,a.candidateJ),attack=e.temariChain.attackArea(a.frame,a.x,a.y,a.facing),target=bodyOf(b);
 const rect=hitVO&&attack&&target&&stockSecondJIntersection(box(attack),box(target));
 return rect?{hitVO,rect}:null;
}
function audio(e){
 const buffers={180:e.firstJ.sound(180)};
 if(isOriginalTemariChain(e.temariChain))buffers[208]=e.temariChain.sound(208);
 const ids=Object.keys(buffers).map(Number);
 return {ids,buffers,cues:f=>ids.includes(f)?[f]:[]};
}
export const temariTrainingProfile=Object.freeze({symbol:505,hurtFrame:978,idleFrames:18,enterJ:enterRooftopRivalFirstJ,stepJ:stepRooftopRivalFirstJ,readHitVO:readRooftopRivalFirstJHitVO,
 ground:Object.freeze({chainArt,chainOptions,contact,audio,directions:()=>false})});
