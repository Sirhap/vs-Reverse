// Source addAttacker("shou",{x:{moveToTarget:true,offset:0},y:{moveToTarget:false,offset:0},applyG:false}).
import {isOriginalNarutoFourTailJ4} from "./original-naruto-four-tail-j4.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const owned=new WeakMap(),emitted=new WeakSet(),f=Object.freeze;
const seal=(a,p)=>{const s=f(a);owned.set(s,p);return s;};
export const isFourTailHand=(p,s)=>isOriginalNarutoFourTailJ4(p)&&owned.get(s)===p;
export function spawnFourTailHand(p,a,mission,target,entry){
 if(!isOriginalNarutoFourTailJ4(p)||!isArcadeNarutoPlayer(a,mission)||a.actorSymbol!==1858||a.active!=="naruto-sw-j"||a.formCut!==4||a.frame!==208||a.fourJ4!==p||
    !a.fourSpawn||emitted.has(a)||!ownsBleachArcadeTarget(target,{mission,entry}))return null;
 const spec=p.frame(a.frame)?.spawn;if(!spec)return null;
 emitted.add(a);return seal({symbol:1460,frame:1,x:target.x,y:a.y+spec.initY,facing:a.facing,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,
  gravity:0,isApplyG:false,isFighter:false,allowCrossMapXY:false,allowCrossMapBottom:false,isAttacking:true},p);
}
export function stepFourTailHand(p,s,{stage,animation=false,speedPlus=.5}={}){
 if(!isFourTailHand(p,s)||!stage)return null;
 const n=s.frame+Number(animation);if(n>=16)return null;
 const a=stepStockJumpPhysics(s,{stage,speedPlus});return seal({...a,frame:n,isAttacking:n<=3},p);
}
export function sampleFourTailHand(p,s,body){
 if(!isFourTailHand(p,s)||!s.isAttacking||!body)return null;
 const h=p.child(s.frame)?.hit,contact=h&&stockSecondJIntersection(stockSecondJWorldRect(h.rect,s),body);
 return contact?f({hitVO:h.vo,contact}):null;
}
