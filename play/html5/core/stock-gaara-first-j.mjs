// Original ordinary Gaara #500. F126 begins a new #19 base child and a separate sand layer.
// F128 plays #58 and exposes k1atm only at F128–129, F132 grants J2, F137 endAct, F141 idle.
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {STOCK_WALK_SPEED_PLUS,STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {isOriginalGaaraFirstJ} from "./original-stock-gaara.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const active=new WeakSet(),own=s=>{active.add(s);return Object.freeze(s);};
const speed=STOCK_WALK_PROFILES.gaara.speed;
const hitVO=Object.freeze({id:"k1",power:30,hitType:2,hitx:1,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const neutral=i=>i?.attack===true&&!i.up&&!i.down&&!i.jump;
export function enterGaaraFirstJ(w,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false,actorSnapshot}={}){
 const walking=fromWalk===true&&w?.pose==="walk"&&Number.isInteger(w.frame)&&w.frame>=10&&w.frame<23&&w.vecX===speed*w.facing;
 // Ordinary touchFloor grants only J after its delayed callback. FighterKeyCtrl
 // rejects W/S/K with J but allows horizontal input; other grants were cleared.
 const move=actorSnapshot?.move;
 const landing=fromLanding===true&&hasJumpLandingAttack(move)&&move.actor.id==="gaara"&&w?.pose==="jump"&&
   !w.inAir&&w.vecX===0&&w.frame===move.actor.frame&&w.facing===move.actor.facing&&w.x===move.actor.x&&w.y===move.actor.y;
 if(!enabled||preempted||alive!==true||grounded!==true||w?.id!=="gaara"||w.actorSymbol!=null&&w.actorSymbol!==500||
    !(landing||walking||w.pose==="idle"&&w.frame===1&&w.vecX===0)||w.vecY!==0||![1,-1].includes(w.facing)||
    ![w.x,w.y].every(Number.isFinite)||!neutral(input)||!landing&&["left","right","dash","super","skill","assist","guard","catch"].some(k=>input[k]))return null;
 // F126's source PlaceObject removes any prior visual depth 23 and places a
 // fresh #19. FighterMC.goFrame immediately renders the child once (F2).
 return own({id:"gaara",actorSymbol:500,frame:126,child:2,pose:"attack",actionLabel:"砍1",actionState:10,
   x:w.x,y:w.y,facing:w.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepGaaraFirstJ(s,{animation=false,worldRan=true,constrainedX,input}={}){
 if(!active.has(s))throw new TypeError("Expected live ordinary Gaara J1");
 if(!worldRan)return s;
 if(constrainedX!==undefined&&!Number.isFinite(constrainedX))throw new TypeError("Invalid source stage clamp");
 const x=(constrainedX??s.x)+s.vecX*STOCK_WALK_SPEED_PLUS;
 if(s.frame>=132&&s.frame<137&&neutral(input))return Object.freeze({...s,x,frame:144,child:0,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===141)return Object.freeze({...s,x,frame:1,child:3,pose:"idle",actionLabel:"站立",actionState:0,soundFrame:null});
 return own({...s,x,frame,child:animation?s.child%18+1:s.child,
   actionState:frame>=137?40:10,soundFrame:animation&&frame===128?128:null});
}
export function readGaaraFirstJHitVO(pack,s){return isOriginalGaaraFirstJ(pack)&&active.has(s)?hitVO:null;}
export function sampleGaaraFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 if(!isOriginalGaaraFirstJ(pack)||!active.has(s)||animationTick!==true||opposingPair!==true||
    target?.fighterId!=="ichigo"||target.actorSymbol!==642||target.frame!==1||target.cachedBodyFrame!==1||
    target.actionState!==0||target.actionLabel!=="站立"||target.grounded!==true||target.alive!==true)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);if(!a)return null;
 const rect=stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},
   stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:s.frame,hitVO,rect}):null;
}
