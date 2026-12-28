// Curse F3/#966: F133 #50, F134 #53 and raw10 damping2, F139 grant, F144 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalSasukeZyFirstJ,isOriginalSasukeZyChain} from "./original-stock-sasuke-zy.mjs";
import {sasukeZyDownUGrant} from "./stock-sasuke-zy-down-u.mjs";
import {sasukeZyDownJGrant} from "./stock-sasuke-zy-down-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:30,hitType:2,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const chainHits=Object.freeze({砍2:Object.freeze({id:"k2",power:40,hitType:2,hitx:3,hity:0,hurtTime:500,hurtType:0,isBreakDef:false}),砍3:Object.freeze({id:"k3",power:70,hitType:3,hitx:8,hity:-6,hurtTime:600,hurtType:0,isBreakDef:false})});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterSasukeZyFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,downPack,fromDownJ,downUPack,fromDownU}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="sasuke_zy"||
   a.actorSymbol!=null&&a.actorSymbol!==966||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<16&&a.vecX===10*a.facing||a.active==="zy-down-j"&&a.zyDownJ===fromDownJ&&a.frame===fromDownJ?.frame&&a.vecX===0&&sasukeZyDownJGrant(downPack,fromDownJ,"j1")||a.active==="zy-down-u"&&a.zyDownU===fromDownU&&a.frame===fromDownU?.frame&&a.vecX===0&&sasukeZyDownUGrant(downUPack,fromDownU,"j1")))return null;
 return own({id:"sasuke_zy",actorSymbol:966,pose:"attack",actionLabel:"砍1",actionState:10,frame:132,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepSasukeZyFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack}={}){
 if(!live.has(s))throw TypeError("Expected original SasukeZy J1");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 const first=s.actionLabel==="砍1",second=s.actionLabel==="砍2",third=s.actionLabel==="砍3";
 const grant=first&&s.frame>=139&&s.frame<144||second&&s.frame>=160&&s.frame<167;
 if(grant&&attack(input)){
  if(isOriginalSasukeZyChain(chainPack))return own({...s,x,frame:first?150:181,pose:"attack",actionLabel:first?"砍2":"砍3",vecX:20*s.facing,dampingX:2,soundFrame:null});
  if(first&&chainPack===undefined)return Object.freeze({...s,x,frame:150,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 }
 const frame=s.frame+Number(animation);
 if(first&&frame===144||second&&frame===172||third&&frame===208)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&first&&frame===134;
 return own({...s,x,frame,vecX:propel?10*s.facing:vecX,dampingX:propel?2:s.dampingX,actionState:second&&frame>=167||third&&frame>=201?40:10,soundFrame:animation&&[133,134,152,153,182,183].includes(frame)?frame:null});
}
export function readSasukeZyFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalSasukeZyFirstJ(pack)?hit:null;}
export function sampleSasukeZyFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readSasukeZyFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}

export const readSasukeZyChainHitVO=(pack,s)=>live.has(s)&&isOriginalSasukeZyChain(pack)&&((s.actionLabel==="砍2"&&[154,155].includes(s.frame))||(s.actionLabel==="砍3"&&[187,188].includes(s.frame)))?chainHits[s.actionLabel]:null;
export const isSasukeZyChainClock=s=>live.has(s)&&Object.hasOwn(chainHits,s.actionLabel);

export const isSasukeZyJClock=s=>live.has(s);
