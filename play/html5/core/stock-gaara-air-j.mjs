// Original ordinary #500 F80–91. The authenticated F87 U grant is separate
// from the actual U action; neither J nor K can spend the same air hit twice.
import {isOriginalGaaraAir} from "./original-stock-gaara.mjs";
import {hasStockAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const states=new WeakMap(),F=Object.freeze,hit=F({id:"tk",power:40,hitType:2,hitx:3,hity:3,hurtTime:400,hurtType:0,isBreakDef:false});
const own=(p,s)=>(states.set(s,p),F(s));
export const isGaaraAirJ=(p,s)=>isOriginalGaaraAir(p)&&states.get(s)===p;
export const hasGaaraAirUSkillGrant=(p,s)=>isGaaraAirJ(p,s)&&s.skillGrant===true&&s.frame>=87&&s.frame<91;
export const readGaaraAirJHitVO=(p,s)=>isGaaraAirJ(p,s)&&p.attackId(s.frame)==="tk"?hit:null;
function physics(s,x,y,c){
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 return stepStockJumpPhysics({...s,x,y},{stage:c.stage,camera,speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5});
}
function advance(p,s,c){
 const frame=s.frame+Number(c.animation===true),n={...s,frame,soundFrame:null};
 // doAction has cleared the previous raw velocity, all action grants and
 // airMove, so F82 is the only added velocity and cannot be steered.
 if(c.animation&&frame===82){n.vecX=0;n.vecY=-2;n.dampingX=0;n.dampingY=.2;n.soundFrame=82;}
 if(c.animation&&frame===87)n.skillGrant=true;
 if(frame===91){
  states.delete(s);
  return F({phase:"return",move:resumeJumpFromAction(s.baseMove,n,c.tick,{fromFrame:91,jumpTimes:0,deferLanding:true})});
 }
 return own(p,n);
}
export function enterGaaraAirJ(p,a,input,c){
 if(!isOriginalGaaraAir(p)||c.mode!==40||c.stage!==XIANSHI_STAGE||!a?.alive||a.slot!=="p2"||a.id!=="gaara"||a.actorSymbol!==500||
  c.worldRan===false||c.actionEnabled===false||!input.attack||a.active!=="move"||!a.inAir||a.grounded||
  !hasStockAirStrikeGrant(a.move,"gaara")||a.frame!==a.move.jumpState.frame)return null;
 const k=physics(a.move.jumpState,a.x,a.y,c);if(!k.inAir)return null;
 const s={...k,baseMove:a.move,phase:"air-j",frame:80,actionLabel:"跳砍",pose:"attack",actionState:10,
  jumpTimes:0,airHitTimes:k.airHitTimes-1,jumpGranted:false,horizontalAirGrant:false,landingGrant:false,controllerOnFloor:false,
  falling:false,jumping:false,isApplyG:true,vecX:0,vecY:0,dampingX:0,dampingY:0,skillGrant:false,soundFrame:null};
 return c.animation?advance(p,s,c):own(p,s);
}
export function stepGaaraAirJ(p,a,c){
 const s=a.gaaraAirJ;
 if(!isGaaraAirJ(p,s)||c.mode!==40||c.stage!==XIANSHI_STAGE||!a.alive||a.id!=="gaara"||a.actorSymbol!==500||
   a.slot!=="p2"||a.active!=="gaara-air-j"||a.frame!==s.frame)return null;
 if(c.worldRan===false)return s;
 // Retire the previous live clock before producing the next state.
 states.delete(s);return advance(p,physics(s,a.x,a.y,c),c);
}
export function sampleGaaraAirJ(p,a,b,c){
 if(c.mode!==40||c.stage!==XIANSHI_STAGE||!c.animation||a.id!=="gaara"||a.actorSymbol!==500||a.slot!=="p2"||!a.alive||
  a.active!=="gaara-air-j"||a.frame!==a.gaaraAirJ?.frame||a.cachedBodyFrame!==a.frame||
  b.id!=="ichigo"||b.actorSymbol!=null&&b.actorSymbol!==642||b.slot!=="p1"||!b.alive||b.hp<=40||
  !b.grounded||b.inAir||b.isTouchSide||b.active!=="move"||b.frame!==1||b.cachedBodyFrame!==1||
  b.canBeHit===false||b.isAllowBeHit===false||b.hitGap)return null;
 const vo=readGaaraAirJHitVO(p,a.gaaraAirJ),mark=vo&&p.attackArea(a.frame,a.x,a.y,a.facing),box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height});
 const target=readStockFirstJFrame("ichigo",1)?.body,rect=mark&&target&&stockSecondJIntersection(box(mark),stockSecondJWorldRect(target,b));
 return rect?{hitVO:vo,rect,gaaraAirJ:true}:null;
}
