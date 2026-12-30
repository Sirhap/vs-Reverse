import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {hasOneTailUToJGrant} from "./stock-arcade-naruto-one-tail-u.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalNarutoYwFirstJ} from "./original-stock-naruto-yw.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const handoffs=new WeakMap(),claimed=new WeakSet();
export function takeNarutoYwJ2Grant(h){const source=handoffs.get(h);if(!source||claimed.has(source))return false;claimed.add(source);handoffs.delete(h);return true;}
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:1,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterNarutoYwFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="naruto_yw"||
   a.actorSymbol!=null&&a.actorSymbol!==1302||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<26&&a.vecX===10*a.facing))return null;
 return begin(a,a.x);
}
// FighterMcCtrler.touchFloor("落地") installs setAttack after delay=1.
export function enterNarutoYwLandingFirstJ(a,input,x){
 const jump=a?.move?.jumpState;
 if(a?.actorSymbol!==1302||a.active!=="naruto-yw-jump"||!a.alive||!a.grounded||a.inAir||a.frame!==jump?.frame||jump.fighter!=="naruto_yw"||!hasJumpLandingAttack(a.move)||!attack(input)||!Number.isFinite(x)||![1,-1].includes(a.facing))return null;
 return begin(a,x);
}
function begin(a,x){return own({id:"naruto_yw",actorSymbol:1302,pose:"attack",actionLabel:"砍1",actionState:10,frame:132,
  x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,pendingEntry:true,soundFrame:null});}
export function enterNarutoYwGrantedFirstJ(a,input,mission,x){return hasOneTailUToJGrant(a,mission)&&attack(input)&&Number.isFinite(x)?begin(a,x):null;}
export function stepNarutoYwFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input}={}){
 if(!live.has(s))throw TypeError("Expected original NarutoYw J1");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=constrainedX+(s.pendingEntry?0:s.vecX*STOCK_WALK_SPEED_PLUS),vecX=s.pendingEntry?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.frame>=138&&s.frame<146&&attack(input)){const next=Object.freeze({...s,x,frame:151,pose:"handoff",actionLabel:"砍2",soundFrame:null});handoffs.set(next,s);return next;}
 const frame=s.frame+Number(animation);
 if(frame===146)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 return own({...s,x,frame,vecX:animation&&frame===134?3*s.facing:vecX,dampingX:animation&&frame===134?.3:s.dampingX,pendingEntry:false,actionState:10,soundFrame:animation&&frame===134?134:null});
}
export function readNarutoYwFirstJHitVO(pack,s){return live.has(s)&&isOriginalNarutoYwFirstJ(pack)?hit:null;}
export function sampleNarutoYwFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readNarutoYwFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
