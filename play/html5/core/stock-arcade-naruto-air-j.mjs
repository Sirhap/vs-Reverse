// Original first-form #737 airborne J; the one air hit is spent even on
// whiff. F85 grants direct air movement, F92 grants only the live Air U link.
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {isOriginalNarutoAirJ} from "./original-naruto-air-j.mjs";
import {stepStockJumpPhysics,pollStockJump,stepStockJumpAnimation} from "./stock-jump.mjs";
const f=Object.freeze,owners=new WeakMap(),own=(s,m,p)=>{s=f(s);owners.set(s,{m,p});return s;};
export const ownsArcadeNarutoAirJ=(s,m,p)=>{const v=owners.get(s);return !!v&&v.m===m&&(!p||v.p===p)&&isOriginalNarutoAirJ(v.p);};
export function canEnterArcadeNarutoAirJ(a,input,enabled){
 const j=a.move?.jumpState;
 return enabled&&a.alive&&a.active==="move"&&a.pose==="jump"&&a.inAir&&a.airJSpent!==true&&j?.fighter==="naruto"&&j.frame===a.frame&&["rise","midair","descent","fall"].includes(j.phase)&&
  input.attack===true&&!["skill","super","dash","assist","jump"].some(k=>input[k]);
}
export function stepArcadeNarutoAirJ(pack,mission,a,input,{enter=false,animation=false,stage,camera,enabled=true,speedPlus=.5}={}){
 if(!isOriginalNarutoAirJ(pack)||!isArcadeNarutoPlayer(a,mission))return null;
 const prior=enter?a.move?.jumpState:a.airJState;
 if(!prior||!enter&&!ownsArcadeNarutoAirJ(prior,mission,pack))return null;
 const s=stepNarutoAirJMotion(prior,a,input,{enter,animation,stage,camera,enabled,speedPlus});
 return s?own(s,mission,pack):null;
}
export function stepNarutoAirJMotion(prior,a,input,{enter=false,animation=false,stage,camera,enabled=true,speedPlus=.5}={}){
 let s={...stepStockJumpPhysics({...prior,x:a.x,y:a.y,vec2X:a.vec2X??prior.vec2X,vec2Y:a.vec2Y??prior.vec2Y,damping2X:a.damping2X??prior.damping2X,damping2Y:a.damping2Y??prior.damping2Y},{stage,camera,speedPlus}),soundId:null};
 if(enter){
   if(!s.inAir)return null;
   // doAirAttack's preliminary addDamping is superseded by doAction's
   // setVelocity(0,0). Preserve gravity and the independent secondary vector.
   Object.assign(s,{phase:"air-j",frame:85,actionState:10,jumpTimes:0,jumping:false,falling:false,controllerOnFloor:false,jumpGranted:false,quickJumpGranted:false,jumpRegrantDelay:0,landingGrant:false,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,airHitTimes:0,childFrame:0});
 }
 if(s.phase==="air-j"){
   if(enabled&&s.inAir)s.x+=(Number(!!input.right)-Number(!!input.left))*8*speedPlus;
   if(animation){
     const n=++s.frame;if(n===87)s.soundId=58;
     if(n===96)Object.assign(s,{phase:"fall",frame:69,actionState:0,falling:true,jumping:false,controllerOnFloor:false,horizontalAirGrant:true,landingGrant:true,jumpGranted:true,jumpTimes:0,vecX:0,childFrame:2});
   }
 }else{
   const next=pollStockJump(s,{left:input.left,right:input.right},{enabled,speedPlus});
   s=animation?stepStockJumpAnimation(next):next;
   s={...s,airHitTimes:["landing","idle"].includes(s.phase)?1:s.airHitTimes,childFrame:s.phase==="fall"?(animation?(prior.childFrame%4)+1:prior.childFrame):0};
 }
 return s;
}
