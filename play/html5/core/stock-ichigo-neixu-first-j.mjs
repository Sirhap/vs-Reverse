// Original inner-hollow #729 F174, F176 speed9*0.5 with damping0.45, F182 grants J2/S+I.
// Existing walk pays before entry; new F176 movement pays on the next world.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalIchigoNeixuFirstJ,isOriginalIchigoNeixuChain} from "./original-stock-ichigo-neixu.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);};
const hit=F({id:"k1",power:30,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const phases=F({"砍1":F({entry:174,idle:191,grant:182,next:"砍2",sounds:[178],hit}),
 "砍2":F({entry:199,idle:216,grant:207,end:211,next:"砍3",sounds:[203],hit:F({...hit,id:"k2",power:40,hitx:2,hurtTime:400})}),
 "砍3":F({entry:220,idle:246,grant:229,end:239,sounds:[221,222],hit:F({...hit,id:"k3",power:80,hitType:6,hitx:5,hity:-7,hurtTime:600})})});
const neutral=i=>![ "left","right","up","down","guard","catch","jump","dash","super","assist"].some(k=>i?.[k]);
const attack=i=>i?.attack===true&&neutral(i)&&!i.skill;
function begin(a){return own({id:"ichigo_neixu",actorSymbol:729,pose:"attack",actionLabel:"砍1",actionState:10,frame:174,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null});}
export function enterGrantedNeixuFirstJ(a,input,granted){
 if(granted!==true||!attack(input)||a.actorSymbol!==729||!a.alive||!a.grounded||a.inAir||a.slot!=="p2")return null;
 return begin(a);
}
export function enterIchigoNeixuFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="ichigo_neixu"||
   a.actorSymbol!=null&&a.actorSymbol!==729||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<=25&&a.vecX===9*a.facing))return null;
 return begin(a);
}
export function stepIchigoNeixuFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input={},chainPack=null}={}){
 if(!live.has(s))throw Error("Expected original inner-hollow #729 slash");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw Error("Invalid stage clamp");
 const p=phases[s.actionLabel],chain=isOriginalIchigoNeixuChain(chainPack);
 if(!p||s.actionLabel!=="砍1"&&!chain)throw Error("Missing signed #729 chain");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(p.next&&s.frame>=p.grant&&s.frame<(p.end??p.idle)&&neutral(input)&&input.attack===true&&!input.skill){
  if(!chain)return F({...s,x,frame:199,pose:"handoff",actionLabel:"砍2",actionState:10,soundFrame:null});
  const next=phases[p.next],launch=p.next==="砍3",frame=next.entry+Number(animation);
  return own({...s,x,frame,actionLabel:p.next,actionState:10,vecX:launch?13.5*s.facing:0,dampingX:0,soundFrame:animation&&next.sounds.includes(frame)?frame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const launch=animation&&(frame===176||frame===202),brake=animation&&frame===223;
 return own({...s,x,frame,actionState:p.end&&frame>=p.end?40:10,vecX:launch?(frame===176?4.5:2.25)*s.facing:vecX,dampingX:launch?(frame===176?.45:.135):brake?1.35:s.dampingX,soundFrame:animation&&p.sounds.includes(frame)?frame:null});
}
export function readIchigoNeixuFirstJHitVO(pack,s){return isOriginalIchigoNeixuFirstJ(pack)&&live.has(s)&&s.actionLabel==="砍1"?hit:null;}
export function readIchigoNeixuChainHitVO(pack,s){return isOriginalIchigoNeixuChain(pack)&&live.has(s)&&["砍2","砍3"].includes(s.actionLabel)?phases[s.actionLabel].hit:null;}
export function hasIchigoNeixuGroundGrant(s,label){
 if(!live.has(s)||s.actionState!==10)return false;
 const f=s.frame,l=s.actionLabel;
 if(l==="砍1"&&f>=182&&f<191)return ["砍2","超必杀"].includes(label);
 if(l==="砍2"&&f>=207&&f<211)return ["砍3","砍技1","招2"].includes(label);
 if(l==="砍3"&&f>=229&&f<239)return ["招3","必杀","瞬步","超必杀"].includes(label);
 return false;
}
export function sampleIchigoNeixuFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 const symbol={ichigo:642,naruto:737}[target?.id];
 if(!readIchigoNeixuFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!symbol||target.actorSymbol!==symbol||!target.alive||
  !target.grounded||target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.canBeHit===false||(target.hitGap??0)!==0)return null;
 const m=pack.attackArea(s.frame,s.x,s.y,s.facing),t=stockSecondJWorldRect(readStockFirstJFrame(target.id,1).body,target);
 const rect=m&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},t);
 return rect?F({frame:s.frame,rect,hitVO:hit}):null;
}
