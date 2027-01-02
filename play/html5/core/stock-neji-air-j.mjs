// Original ordinary #539: label F78, move/cues F80, SkillAIR F85, idle F89.
import {isOriginalNejiAir} from "./original-stock-neji.mjs";
import {hasStockAirStrikeGrant,consumeNejiAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const states=new WeakMap(),victims=new WeakMap(),F=Object.freeze,hit=F({id:"tk",power:30,hitType:2,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const own=(p,s)=>(states.set(s,p),F(s));
export const isNejiAirJ=(p,s)=>isOriginalNejiAir(p)&&states.get(s)===p;
export const retireNejiAirJ=(p,s)=>isNejiAirJ(p,s)&&states.delete(s);
export const hasNejiAirUSkillGrant=(p,s)=>isNejiAirJ(p,s)&&s.skillGrant===true&&s.frame>=85&&s.frame<89;
export function consumeNejiAirUSkillGrant(p,s){return hasNejiAirUSkillGrant(p,s)&&states.delete(s);}
export function markNejiAirJVictim(p,a,b,contact){
 const s=a.nejiAirJ;if(!isNejiAirJ(p,s)||contact.hitVO!==readNejiAirJHitVO(p,s)||contact.sourceFrame!==s.frame||contact.attacker!=="p2"||contact.target!=="p1"||contact.hpBefore!==b.hp||contact.hpAfter!==b.hp-30)return null;
 const token=F({});victims.set(token,{p,baseMove:s.baseMove,hp:contact.hpAfter});return token;
}
export function isNejiAirJComboVictim(p,baseMove,b){
 const r=victims.get(b.nejiAirJToken);return r?.p===p&&r.baseMove===baseMove&&r.hp===b.hp&&b.nejiAirJVictim&&b.xzAirHurt&&
 b.active==="hurt"&&b.actionState===21&&b.grounded&&!b.inAir&&b.frame>=778&&b.frame<=784&&b.cachedBodyFrame===b.frame;
}
export function retireNejiAirJVictim(b){victims.delete(b.nejiAirJToken);}
export const readNejiAirJHitVO=(p,s)=>isNejiAirJ(p,s)&&p.attackId(s.frame)==="tk"?hit:null;
export function nejiAirActionPhysics(s,x,y,c){
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 return stepStockJumpPhysics({...s,x,y},{stage:c.stage,camera,speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5});
}
function advance(p,s,c){
 const frame=s.frame+Number(c.animation===true),n={...s,frame,soundFrame:null};
 if(c.animation&&frame===80){const speed=STOCK_JUMP_PROFILES.neji.speed;n.vecX=s.facing*speed;n.dampingX=speed*.1;n.vecY=0;n.dampingY=0;n.soundFrame=80;}
 if(c.animation&&frame===85)n.skillGrant=true;
 if(frame===89)return F({phase:"return",move:resumeJumpFromAction(s.baseMove,n,c.tick,{fromFrame:89,jumpTimes:0,deferLanding:true})});
 return own(p,n);
}
export function isNejiAirActor(a,c){return c.mode===40&&c.stage===XIANSHI_STAGE&&a?.alive&&a.slot==="p2"&&a.id==="neji"&&a.actorSymbol===539;}
export function enterNejiAirJ(p,a,input,c){
 if(!isOriginalNejiAir(p)||!isNejiAirActor(a,c)||c.worldRan===false||c.actionEnabled===false||!input.attack||a.active!=="move"||!a.inAir||a.grounded||
  !hasStockAirStrikeGrant(a.move,"neji")||a.frame!==a.move.jumpState.frame||a.facing!==a.move.actor.facing)return null;
 const k=nejiAirActionPhysics(a.move.jumpState,a.x,a.y,c);if(!k.inAir||!consumeNejiAirStrikeGrant(a.move))return null;
 const s={...k,baseMove:a.move,phase:"air-j",frame:78,actionLabel:"跳砍",pose:"attack",actionState:10,
  jumpTimes:0,airHitTimes:k.airHitTimes-1,jumpGranted:false,horizontalAirGrant:false,landingGrant:false,controllerOnFloor:false,
  falling:false,jumping:false,isApplyG:true,vecX:0,vecY:0,dampingX:0,dampingY:0,skillGrant:false,soundFrame:null};
 return c.animation?advance(p,s,c):own(p,s);
}
export function stepNejiAirJ(p,a,c){
 const s=a.nejiAirJ;if(!isNejiAirJ(p,s)||!isNejiAirActor(a,c)||a.active!=="neji-air-j"||a.frame!==s.frame)return null;
 if(c.worldRan===false)return s;
 states.delete(s);return advance(p,nejiAirActionPhysics(s,a.x,a.y,c),c);
}
// Only the warmed original ordinary #642 body or a proven same-chain J target.
export function sampleNejiAirTarget(p,a,b,c,vo,combo=false){
 if(!vo||!isNejiAirActor(a,c)||!c.animation||a.cachedBodyFrame!==a.frame||
  b.id!=="ichigo"||b.actorSymbol!=null&&b.actorSymbol!==642||b.slot!=="p1"||!b.alive||b.hp<=vo.power||!b.grounded||b.inAir||b.isTouchSide||
  !combo&&(b.active!=="move"||b.frame!==1||b.cachedBodyFrame!==1)||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap)return null;
 const mark=p.attackArea(a.frame,a.x,a.y,a.facing),box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height});
 const target=combo?readIchigoNarutoJ1TargetBody(b.frame):readStockFirstJFrame("ichigo",1)?.body,rect=mark&&target&&stockSecondJIntersection(box(mark),stockSecondJWorldRect(target,b));
 return rect?{hitVO:vo,rect}:null;
}
export function sampleNejiAirJ(p,a,b,c){
 if(a.active!=="neji-air-j"||a.frame!==a.nejiAirJ?.frame)return null;
 const h=sampleNejiAirTarget(p,a,b,c,readNejiAirJHitVO(p,a.nejiAirJ));return h?{...h,nejiAirJ:true}:null;
}
