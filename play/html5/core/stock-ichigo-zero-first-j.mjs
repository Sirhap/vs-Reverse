// Original separate zero form #270 F98 first strike. The old walk displacement
// is already paid by the caller; F100 movement pays on the following world.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalIchigoZeroFirstJ,isOriginalIchigoZeroChain} from "./original-stock-ichigo-zero.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);};
const hit=F({id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const phases=F({
 "砍1":F({entry:98,idle:110,grant:106,next:"砍2",sounds:[102],hit}),
 "砍2":F({entry:115,idle:133,grant:123,end:129,next:"砍3",sounds:[119],hit:F({...hit,id:"k2",hitx:2,hurtTime:400})}),
 "砍3":F({entry:135,idle:155,grant:144,end:151,sounds:[136,137],hit:F({...hit,id:"k3",power:60,hitType:6,hitx:10,hurtTime:600})}),
});
const neutral=i=>![ "left","right","up","down","guard","catch","jump","dash","super","assist"].some(k=>i?.[k]);
const attack=i=>i?.attack===true&&neutral(i)&&!i.skill;
export function enterIchigoZeroFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="ichigo_zero"||
   a.actorSymbol!=null&&a.actorSymbol!==270||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<=25&&a.vecX===7*a.facing||fromLanding&&a.pose==="jump"&&a.frame>=68&&a.frame<73&&a.move?.jumpState?.landingAttackGranted===true))return null;
 return own({id:"ichigo_zero",actorSymbol:270,pose:"attack",actionLabel:"砍1",actionState:10,frame:98,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepIchigoZeroFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,speedPlus=STOCK_WALK_SPEED_PLUS,input={},chainPack=null}={}){
 if(!live.has(s))throw Error("Expected Zero form #270 first strike");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw Error("Invalid stage clamp");
 const p=phases[s.actionLabel],chain=isOriginalIchigoZeroChain(chainPack);
 if(!p||s.actionLabel!=="砍1"&&!chain)throw Error("Missing signed Zero form chain");
 const x=constrainedX+s.vecX*speedPlus,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/STOCK_WALK_SPEED_PLUS);
 if(p.next&&s.frame>=p.grant&&s.frame<(p.end??p.idle)&&neutral(input)&&input.attack===true&&!input.skill){
  if(chain){
   const next=phases[p.next],launch=p.next==="砍3",frame=next.entry+Number(animation);
   return own({...s,x,frame,actionLabel:p.next,actionState:10,vecX:launch?10.5*s.facing:0,dampingX:0,soundFrame:animation&&next.sounds.includes(frame)?frame:null});
  }
  if(s.actionLabel==="砍1")return F({...s,x,frame:115,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 }
 if(!chain&&s.actionLabel==="砍1"&&s.frame>=106&&s.frame<110&&neutral(input)&&input.skill&&!input.attack)return F({...s,x,frame:230,pose:"handoff",actionLabel:"招1",actionState:11,soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const launch=animation&&(frame===100||frame===118),brake=animation&&frame===138;
 return own({...s,x,frame,actionState:p.end&&frame>=p.end?40:10,vecX:launch?(frame===100?3.5:1.75)*s.facing:vecX,
  dampingX:launch?(frame===100?.35:.105):brake?1.05:s.dampingX,soundFrame:animation&&p.sounds.includes(frame)?frame:null});
}
export function readIchigoZeroFirstJHitVO(pack,s){return isOriginalIchigoZeroFirstJ(pack)&&live.has(s)&&s.actionLabel==="砍1"?hit:null;}
export function readIchigoZeroChainHitVO(pack,s){return isOriginalIchigoZeroChain(pack)&&live.has(s)&&["砍2","砍3"].includes(s.actionLabel)?phases[s.actionLabel].hit:null;}
export function hasIchigoZeroGroundGrant(s,label){
 if(!live.has(s)||s.actionState!==10)return false;
 if(s.actionLabel==="砍1"&&s.frame>=106&&s.frame<110)return label==="砍2"||label==="招1";
 if(s.actionLabel==="砍2"&&s.frame>=123&&s.frame<129)return ["砍3","砍技1","招2"].includes(label);
 if(s.actionLabel==="砍3"&&s.frame>=144&&s.frame<151)return ["招1","必杀","瞬步"].includes(label);
 return false;
}
export function sampleIchigoZeroFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 const symbol={ichigo:642,naruto:737}[target?.id];
 const vo=readIchigoZeroFirstJHitVO(pack,s)??readIchigoZeroChainHitVO(pack,s);
 if(!vo||animationTick!==true||opposingPair!==true||!symbol||target.actorSymbol!==symbol||!target.alive||
  !target.grounded||target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.canBeHit===false||(target.hitGap??0)!==0)return null;
 const m=pack.attackArea(s.frame,s.x,s.y,s.facing),t=stockSecondJWorldRect(readStockFirstJFrame(target.id,1).body,target);
 const rect=m&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},t);
 return rect?F({frame:s.frame,rect,hitVO:vo}):null;
}
export const hasZeroEarlyWanKaiGrant=s=>live.has(s)&&s.actionLabel==="砍1"&&s.actionState===10&&(s.frame===98||s.frame===99);
