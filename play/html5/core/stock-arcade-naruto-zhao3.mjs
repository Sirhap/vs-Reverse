// The same first-form #737 authored motion as the original CPU move, with
// a separate P1/Mode20 admission. No Mode22 decision is substituted.
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {isOriginalNarutoZhao3} from "./original-naruto-zhao3.mjs";
import {createNarutoZhao3Motion,stepNarutoZhao3Motion} from "./stock-cpu-naruto-zhao3.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
const owned=new WeakMap(),f=Object.freeze;
const own=(p,m,s)=>{s=f(s);owned.set(s,{p,m});return s;};
export const isArcadeNarutoZhao3Motion=(s,m)=>{const v=owned.get(s);return !!v&&v.m===m&&isOriginalNarutoZhao3(v.p);};
export const ownsArcadeNarutoZhao3=(s,p,m)=>{const v=owned.get(s);return !!v&&v.p===p&&v.m===m&&isOriginalNarutoZhao3(p);};
export function canEnterArcadeNarutoZhao3(a,input,enabled){
 return !!(enabled&&a.alive&&a.grounded&&!a.inAir&&input.up&&input.skill&&!input.down&&!input.attack&&!input.left&&!input.right&&!input.jump&&!input.super&&!input.assist&&
  (a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-j-chain"&&a.actionLabel==="砍4"&&a.actionGrants?.zhao3==="招3"&&a.frame>=204&&a.frame<=211));
}
export function stepArcadeNarutoZhao3(pack,mission,a,{enter=false,animation=false,camera,stage,speedPlus=.5,controls,enabled=true}={}){
 if(!isOriginalNarutoZhao3(pack)||!isArcadeNarutoPlayer(a,mission))return null;
 let prior=a.zhao3State,anchor=a;
 if(enter){
  const moved=stepStockJumpPhysics(createStockJump("naruto",{x:a.x,y:a.y,facing:a.facing,vecX:a.vecX,vecY:a.vecY}),{camera,stage,speedPlus});
  prior=createNarutoZhao3Motion({...a,x:moved.x,y:moved.y});
  anchor={...a,x:moved.x,y:moved.y};
 }else if(!ownsArcadeNarutoZhao3(prior,pack,mission))return null;
 const next=stepNarutoZhao3Motion(prior,{worldRan:true,animation,camera,actor:anchor,speedPlus,stage,controls,enabled});
 return own(pack,mission,next);
}
