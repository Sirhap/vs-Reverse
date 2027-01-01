// Ordinary F2/#505. Signed J clock and source F87 permission; U owns its own entry.
import {isOriginalJuggoAir} from "./original-stock-juggo.mjs";
import {hasStockAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const states=new WeakMap(),F=Object.freeze,hit=F({id:"tk",power:30,hitType:2,hitx:2,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const own=(p,s)=>(states.set(s,p),F(s));
export const isJuggoAirJ=(p,s)=>isOriginalJuggoAir(p)&&states.get(s)===p;
export const hasJuggoAirUSkillGrant=(p,s)=>isJuggoAirJ(p,s)&&s.frame>=87&&s.frame<=91;
export const readJuggoAirJHitVO=(p,s)=>isJuggoAirJ(p,s)&&p.attackId(s.frame)==="tk"?hit:null;
function physics(s,a,c){return stepStockJumpPhysics({...s,x:a.x,y:a.y,facing:a.facing},{stage:c.stage,speedPlus:c.speedPlus??.5,
 camera:c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera});}
function advance(p,s,input,c){
 // doAirMove uses the absolute controller direction, not the native facing.
 const x=c.actionEnabled===false?s.x:s.x+(Number(!!input.right)-Number(!!input.left))*7*(c.speedPlus??.5);
 const frame=s.frame+Number(c.animation===true),n={...s,x,frame,soundFrame:null,skillGrant:frame>=87};
 if(c.animation&&frame===84)n.soundFrame=frame;
 if(frame===92)return F({phase:"return",move:resumeJumpFromAction(s.baseMove,n,c.tick,{fromFrame:92,jumpTimes:0,deferLanding:true})});
 return own(p,n);
}
export function enterJuggoAirJ(p,a,input,c){
 if(!isOriginalJuggoAir(p)||!a?.alive||a.slot!=="p2"||a.id!=="juggo"||a.actorSymbol!==505||a.active!=="move"||
  c.worldRan===false||c.actionEnabled===false||!input.attack||!hasStockAirStrikeGrant(a.move,"juggo")||a.frame!==a.move.jumpState.frame)return null;
 const k=physics(a.move.jumpState,a,c);if(!k.inAir)return null;
 // goFrame enters F79, even on a world poll which has no animation.
 const s={...k,baseMove:a.move,phase:"air-j",frame:79,actionLabel:"跳砍",pose:"attack",actionState:10,
  jumpTimes:0,airHitTimes:k.airHitTimes-1,jumpGranted:false,horizontalAirGrant:true,landingGrant:false,controllerOnFloor:false,
  falling:false,jumping:false,isApplyG:true,vecX:0,vecY:0,dampingX:0,dampingY:0,gravity:k.gravity,skillGrant:false,soundFrame:79};
 // An entry animation may advance the cel before contact; keep the cue.
 if(c.animation){const n=advance(p,s,input,c);return own(p,{...n,soundFrame:79});}
 return own(p,{...s,x:s.x+(Number(!!input.right)-Number(!!input.left))*7*(c.speedPlus??.5)});
}
export function stepJuggoAirJ(p,s,input,c){
 if(!isJuggoAirJ(p,s))return null;if(c.worldRan===false)return s;
 return advance(p,physics(s,{x:c.x??s.x,y:c.y??s.y,facing:s.facing},c),input,c);
}
