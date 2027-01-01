// #505 F97 "跳招": distinct source permission from ordinary grounded U.
import {isOriginalJuggoAir} from "./original-stock-juggo.mjs";
import {hasStockAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {hasJuggoAirUSkillGrant} from "./stock-juggo-air-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const states=new WeakMap(),F=Object.freeze,hit=F({id:"tz",power:100,hitType:3,hitx:5,hity:15,hurtTime:0,hurtType:1,isBreakDef:false});
const own=(p,s)=>(states.set(s,p),F(s));
export const isJuggoAirU=(p,s)=>isOriginalJuggoAir(p)&&states.get(s)===p;
export const readJuggoAirUHitVO=(p,s)=>isJuggoAirU(p,s)&&p.attackId(s.frame)==="tz"?hit:null;
function physics(s,a,c){return stepStockJumpPhysics({...s,x:a.x,y:a.y,facing:a.facing},{stage:c.stage,speedPlus:c.speedPlus??.5,
 camera:c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera});}
function advance(p,s,c){
 const frame=s.frame+Number(c.animation===true),n={...s,frame,soundFrame:null};
 if(c.animation){
  if(frame===98||frame===99)n.soundFrame=frame;
  if(frame===100)Object.assign(n,{vecX:6*n.facing,vecY:4,dampingX:.3,dampingY:.2});
  if(frame===111)return F({phase:"return",move:resumeJumpFromAction(s.baseMove,n,c.tick,{fromFrame:111,jumpTimes:0,deferLanding:true})});
 }
 return own(p,n);
}
export function enterJuggoAirU(p,a,input,c){
 if(!isOriginalJuggoAir(p)||!a?.alive||a.slot!=="p2"||a.id!=="juggo"||a.actorSymbol!==505||
  c.worldRan===false||c.actionEnabled===false||!input.skill)return null;
 const link=a.active==="juggo-air-j"&&hasJuggoAirUSkillGrant(p,a.juggoAirJ)&&a.frame===a.juggoAirJ.frame;
 const free=!input.attack&&a.active==="move"&&hasStockAirStrikeGrant(a.move,"juggo")&&a.frame===a.move.jumpState.frame;
 if(!free&&!link)return null;
 const previous=link?a.juggoAirJ:a.move.jumpState,k=physics(previous,a,c);
 if(!link&&!k.inAir)return null;
 const s={...k,baseMove:link?previous.baseMove:a.move,from:link?"跳砍":"jump",phase:"air-u",frame:97,actionLabel:"跳招",pose:"attack",actionState:11,
  jumpTimes:0,airHitTimes:0,jumpGranted:false,horizontalAirGrant:false,landingGrant:false,controllerOnFloor:false,
  falling:false,jumping:false,isApplyG:true,vecX:2*k.facing,vecY:-2,dampingX:0,dampingY:0,skillGrant:false,soundFrame:null};
 return advance(p,s,c);
}
export function stepJuggoAirU(p,s,c){
 if(!isJuggoAirU(p,s))return null;if(c.worldRan===false)return s;
 return advance(p,physics(s,{x:c.x??s.x,y:c.y??s.y,facing:s.facing},c),c);
}
