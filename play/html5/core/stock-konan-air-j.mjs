// Original ordinary #561 F90–109. F90 grants horizontal air movement,
// F102 grants the next skillAIR/air bisha, F108 clears; no StartSound.
import {isOriginalKonanAirJ} from "./original-stock-konan.mjs";
import {hasStockAirStrikeGrant,consumeKonanAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>(states.set(s,p),F(s));
const hits=F({tk1:F({id:"tk1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false}),
 tk:F({id:"tk",power:40,hitType:1,hitx:4,hity:8,hurtTime:500,hurtType:0,isBreakDef:false})});
export const isKonanAirJ=(p,s)=>isOriginalKonanAirJ(p)&&states.get(s)===p;
export const retireKonanAirJ=(p,s)=>isKonanAirJ(p,s)&&states.delete(s);
export const hasKonanAirUSkillGrant=(p,s)=>isKonanAirJ(p,s)&&s.skillGrant===true&&s.frame>=102&&s.frame<108;
export const readKonanAirJHitVO=(p,s)=>isKonanAirJ(p,s)?hits[p.row(s.frame)?.hitId]??null:null;
const source=(a,c)=>c.mode===40&&c.stage===XIANSHI_STAGE&&a?.alive&&a.slot==="p2"&&a.id==="konan"&&a.actorSymbol===561;
function physics(s,x,y,c){
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 return stepStockJumpPhysics({...s,x,y},{stage:c.stage,camera,speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5});
}
function motion(s,input,c){
 const axis=c.actionEnabled!==false&&s.horizontalAirGrant?Number(!!input.right)-Number(!!input.left):0;
 return {...s,x:s.x+axis*STOCK_JUMP_PROFILES.konan.speed*(c.speedPlus??.5)};
}
function advance(p,s,input,c){
 const n={...motion(s,input,c),frame:s.frame+Number(c.animation===true)};
 if(c.animation&&n.frame===102)n.skillGrant=true;
 if(c.animation&&n.frame===108){n.skillGrant=false;n.horizontalAirGrant=false;n.actionState=40;}
 if(n.frame===110)return F({phase:"return",move:resumeJumpFromAction(s.baseMove,n,c.tick,{fromFrame:110,jumpTimes:0,deferLanding:true})});
 return own(p,n);
}
export function enterKonanAirJ(p,a,input,c){
 if(!isOriginalKonanAirJ(p)||!source(a,c)||c.worldRan===false||c.actionEnabled===false||!input.attack||a.active!=="move"||!a.inAir||a.grounded||
   !hasStockAirStrikeGrant(a.move,"konan")||a.frame!==a.move.jumpState.frame||a.facing!==a.move.actor.facing)return null;
 const k=physics(a.move.jumpState,a.x,a.y,c);if(!k.inAir||!consumeKonanAirStrikeGrant(a.move))return null;
 const n={...k,baseMove:a.move,phase:"air-j",frame:90,actionLabel:"跳砍",pose:"attack",actionState:10,
  jumpTimes:0,airHitTimes:k.airHitTimes-1,jumpGranted:false,quickJumpGranted:false,dropGranted:false,horizontalAirGrant:true,landingGrant:false,controllerOnFloor:false,
  falling:false,jumping:false,isApplyG:true,vecX:0,vecY:0,dampingX:0,dampingY:0,skillGrant:false};
 return advance(p,n,input,c);
}
export function stepKonanAirJ(p,a,input,c){
 const s=a.konanAirJ;
 if(!isKonanAirJ(p,s)||!source(a,c)||a.active!=="konan-air-j"||a.frame!==s.frame||a.facing!==s.facing)return null;
 if(c.worldRan===false)return s;
 retireKonanAirJ(p,s);
 return advance(p,physics(s,a.x,a.y,c),input,c);
}
export function sampleKonanAirJ(p,a,b,body,c){
 if(!source(a,c)||!c.animation||a.active!=="konan-air-j"||a.frame!==a.konanAirJ?.frame||a.cachedBodyFrame!==a.frame||
   b?.id!=="ichigo"||b.slot!=="p1"||b.actorSymbol!=null&&b.actorSymbol!==642||!b.alive||b.cachedBodyFrame!==b.frame||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap)return null;
 const hitVO=readKonanAirJHitVO(p,a.konanAirJ),m=hitVO&&p.attackArea(a.frame,a.x,a.y,a.facing),box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height});
 const rect=m&&body&&stockSecondJIntersection(box(m),box(body));
 return rect&&b.hp>hitVO.power?{hitVO,rect,konanAirJ:true}:null;
}
