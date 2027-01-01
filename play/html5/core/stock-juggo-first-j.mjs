// Original Juggo/重吾 F2 #505: F120 moves at whole raw speed; F121–122 k1atm,
// F126 grants J2/Skill2, F131 ends action, F134 immediately returns to idle.
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalJuggoFirstJ,isOriginalJuggoChain} from "./original-stock-juggo.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const active=new WeakSet(),own=s=>{active.add(s);return Object.freeze(s);};
const vo=(id,power,hitType,hitx,hity,hurtTime)=>Object.freeze({id,power,hitType,hitx,hity,hurtTime,hurtType:0,isBreakDef:false});
const hitVO=vo("k1",40,2,2,0,300);
const spec=(start,grant,end,idle,move,damp,cues,next,grants,hit)=>Object.freeze({start,grant,end,idle,move,damp,cues:Object.freeze(cues),next,grants:Object.freeze(grants),hit});
const moves=Object.freeze({
 "砍1":spec(120,126,131,134,7,.7,[121],"砍2",["j2","up-j"],hitVO),
 "砍2":spec(138,147,152,161,3.5,.35,[140],"砍3",["j3","down-j","u","neutral-bisha","super-bisha","dash"],vo("k2",40,2,6,0,300)),
 "砍3":spec(162,174,179,186,10.5,.7,[164,167],null,["up-u","upper-bisha","dash"],vo("k3",80,3,3,-8,500))
});
const attackPressed=i=>i?.attack===true&&!i.up&&!i.down&&!i.jump;
export function hasJuggoChainGrant(s,next){
 const m=active.has(s)&&moves[s.actionLabel];return !!m&&s.actionState===10&&s.frame>=m.grant&&s.frame<m.end&&m.grants.includes(next);
}
export function enterJuggoFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false,actorSnapshot}={}){
 // touchFloor clears the other actions. Its delayed setAttack still uses
 // FighterKeyCtrl.attack(), which excludes W/S/K but allows horizontal J.
 const move=actorSnapshot?.move;
 const landing=fromLanding&&hasJumpLandingAttack(move)&&move.actor.id==="juggo"&&a?.pose==="jump"&&
  !a.inAir&&a.vecX===0&&a.frame===move.actor.frame&&a.facing===move.actor.facing&&a.x===move.actor.x&&a.y===move.actor.y;
 if(!enabled||preempted||alive!==true||grounded!==true||a?.id!=="juggo"||a.actorSymbol!=null&&a.actorSymbol!==505||
    !(landing||a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===7*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||!attackPressed(input)||
    !landing&&["left","right","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own({id:a.id,actorSymbol:505,x:a.x,y:a.y,facing:a.facing,frame:120,pose:"attack",actionState:10,actionLabel:"砍1",
    vecX:7*a.facing,vecY:0,dampingX:.7,soundFrame:null,pendingEntry:true});
}
export function stepJuggoFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x,input,chainPack,preempted=false}={}){
 if(!active.has(a))throw new TypeError("Live source Juggo first J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX))throw new TypeError("Invalid source stage position");
 const m=moves[a.actionLabel],signed=isOriginalJuggoChain(chainPack);
 if(a.actionLabel!=="砍1"&&!signed)throw new TypeError("Missing original Juggo chain");
 const x=constrainedX+(a.pendingEntry?0:a.vecX*STOCK_WALK_SPEED_PLUS),
  v=a.pendingEntry?a.vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX);
 if(m.next&&signed&&!preempted&&a.frame>=m.grant&&a.frame<m.end&&attackPressed(input)){
  const q=moves[m.next];return own({...a,x,frame:q.start+Number(animation),actionLabel:m.next,actionState:10,
   vecX:q.move*a.facing,vecY:0,dampingX:q.damp,soundFrame:null,pendingEntry:false});
 }
 const frame=a.frame+Number(animation);
 if(frame===m.idle)return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,soundFrame:null,pendingEntry:false});
 return own({...a,x,frame,vecX:v,soundFrame:animation&&m.cues.includes(frame)?frame:null,actionState:frame>=m.end?40:10,pendingEntry:false});
}
export const readJuggoFirstJHitVO=(pack,a)=>isOriginalJuggoFirstJ(pack)&&active.has(a)&&a.actionLabel==="砍1"?hitVO:null;
export const readJuggoChainHitVO=(pack,a)=>isOriginalJuggoChain(pack)&&active.has(a)&&a.actionLabel!=="砍1"?moves[a.actionLabel]?.hit??null:null;
export function sampleJuggoFirstJContact(pack,a,target,{animationTick,opposingPair}={}){
 if(!readJuggoFirstJHitVO(pack,a)||animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
  target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||!target.alive||!target.grounded)return null;
 const h=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=h&&stockSecondJIntersection({left:h.x,top:h.y,right:h.x+h.width,bottom:h.y+h.height},
  stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:a.frame,hitVO,rect}):null;
}
