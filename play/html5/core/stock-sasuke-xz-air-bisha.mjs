// Signed #602 airborne Bisha. It asks for "佐助1" although this fighter
// registers only "须佐助1/2": source EffectCtrl pauses, but the face is null.
import {isOriginalSasukeXzAirBisha} from "./original-stock-sasuke-xz.mjs";
import {isStockSasukeXzAirJ} from "./stock-sasuke-xz-air-j.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>{owners.set(s,p);return F(s);};
const HIT=F({id:"kbs",power:260,hitType:7,hitx:10,hity:10,hurtTime:0,hurtType:1,isBreakDef:false});
export const isStockSasukeXzAirBisha=(p,s)=>isOriginalSasukeXzAirBisha(p)&&owners.get(s)===p;
function advance(p,s,{animation}){
 let n={...s,cues:F([]),shine:null,bishaEvent:null};
 if(animation){
  ++n.frame;
  if(n.frame===1067){n.casterOnly=true;n.bishaEvent="start-no-face";n.cues=F([8]);}
  if(n.frame===1087){n.casterOnly=false;n.bishaEvent="end";n.cues=F([278]);n.bodyWarm=true;}
  if(n.frame===1089){n.vecX=-5*n.facing;n.vecY=-10;n.dampingX=n.dampingY=.3;n.shine=15663104;n.cues=F([320]);}
  if(n.frame===1121){const fall=n.inAir;return own(p,{...n,frame:fall?50:1,phase:fall?"fall":"idle",pose:fall?"jump":"idle",actionLabel:fall?"落":"站立",actionState:0,bodyWarm:false,vecX:0,vecY:fall?n.vecY:0});}
 }
 return own(p,n);
}
export function enterSasukeXzAirBisha(p,a,input,{animation=false,stage,camera,enabled=true,speedPlus=.5}={}){
 if(!enabled||!isOriginalSasukeXzAirBisha(p)||a?.id!=="sasuke_xz"||!a.alive||a.qi<100||!Number.isFinite(a.qi)||input?.super!==true||input.skill)return null;
 const airJ=a.active==="xz-air-j"&&isStockSasukeXzAirJ(a.xzAirJ)&&a.xzAirJ.frame>=82&&a.xzAirJ.frame<=85;
 const jump=a.active==="move"&&["rise","midair","descent","fall"].includes(a.move?.jumpState?.phase)&&!a.xzAirJSpent&&!input.attack;
 if(!airJ&&!jump)return null;
 const phys=stepStockJumpPhysics({...airJ?a.xzAirJ:a.move.jumpState,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});
 if(!phys.inAir)return null;
 return advance(p,{...phys,phase:"air-bisha",frame:1065,actionLabel:"空中必杀",actionState:12,pose:"air-bisha",
  qi:a.qi-100,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,airHitTimes:0,jumpTimes:0,jumping:false,falling:false,bodyWarm:false,casterOnly:false},{animation});
}
export function stepSasukeXzAirBisha(p,s,{animation=false,stage,camera,speedPlus=.5,worldRan=true,paused=false,x=s.x,y=s.y}={}){
 if(!isStockSasukeXzAirBisha(p,s)||s.phase!=="air-bisha")throw Error("Expected signed #602 airborne Bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n=s.casterOnly?s:stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus});
 return advance(p,n,{animation});
}
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleSasukeXzAirBisha(p,s,a,b,body,{animation}={}){
 if(!animation||!isStockSasukeXzAirBisha(p,s)||s.casterOnly||!s.bodyWarm||s.phase!=="air-bisha"||
  a?.id!=="sasuke_xz"||a.cachedBodyFrame!==s.frame||b?.id!=="ichigo"||!b.alive||b.canBeHit===false||b.isAllowBeHit===false||(b.hitGap??0)!==0||!body)return null;
 const marker=p.attackArea(s.frame,a.x,a.y,a.facing),r=marker&&stockSecondJIntersection(rect(marker),rect(body));
 return r?F({hitVO:HIT,rect:r}):null;
}

export function resumeSasukeXzAirBisha(p,a,s,tick){
 if(!isStockSasukeXzAirBisha(p,s)||s.phase!=="fall")throw Error("Expected source F1121 fall");
 const walk=createStockWalk(a.id,{x:s.x,y:s.y,facing:s.facing}),seed=createJumpPreviewState(walk);
 const jump=createStockJump(a.id,{...s,frame:50,phase:"fall",falling:true,jumping:false,controllerOnFloor:false,horizontalAirGrant:true,landingGrant:true,jumpGranted:true,jumpTimes:0,vecX:0,isApplyG:true,frameCallbacks:0});
 const actor={...walk,frame:50,pose:"jump",vecY:s.vecY,gravity:s.gravity,inAir:s.inAir,platformContact:s.platformContact};
 const move={...seed,actor,jumpState:jump,evidence:{...seed.evidence,tick,animation:true,frame:50,childFrame:3,phase:"fall",pose:"jump",inAir:s.inAir,vecX:0,vecY:s.vecY,event:"air-bisha-end"}};
 return {...a,...actor,move,active:"move",actionState:0,actionLabel:"落",grounded:!s.inAir,cachedBodyFrame:50,xzAirBisha:null,xzAirJ:null,xzAirJSpent:true,childFrame:0};
}
