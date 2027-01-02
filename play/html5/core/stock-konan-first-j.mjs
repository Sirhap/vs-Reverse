// Original Konan #561. J1 F161 zeros motion via FighterMcCtrler.doAction,
// F163–165 authored hit area, F169 grants J2/dash, F175 end, F178 idle.
import {isOriginalKonanFirstJ,isOriginalKonanSecondJ,isOriginalKonanThirdJ} from "./original-stock-konan.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const hit2=Object.freeze({id:"k2",power:40,hitType:1,hitx:3,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const hit3=Object.freeze({id:"k3",power:60,hitType:6,hitx:4,hity:0,hurtTime:600,hurtType:0,isBreakDef:false});
export function enterKonanFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||a?.id!=="konan"||a.actorSymbol!=null&&a.actorSymbol!==561||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===10*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.attack!==true||
    ["left","right","up","down","guard","catch","jump","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own({id:a.id,actorSymbol:561,x:a.x,y:a.y,facing:a.facing,frame:161,pose:"attack",actionState:10,actionLabel:"砍1",
   vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepKonanFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x,input,chainPack,thirdPack,speedPlus=.5}={}){
 if(!live.has(a))throw new TypeError("Live original Konan first J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX))throw new TypeError("Invalid source stage position");
 const third=a.actionLabel==="砍3",x=constrainedX+(third?a.vecX*speedPlus:0);
 // Source FighterKeyCtrl.attack excludes up/down/jump, not horizontal movement.
 if(a.actionLabel==="砍1"&&a.frame>=169&&a.frame<175&&input?.attack===true&&!input.up&&!input.down&&!input.jump&&isOriginalKonanSecondJ(chainPack)){
  return own({...a,x,actionLabel:"砍2",frame:187+Number(animation),soundFrame:null});
 }
 const second=a.actionLabel==="砍2";
 if(second&&a.frame>=199&&a.frame<207&&input?.attack===true&&!input.up&&!input.down&&!input.jump&&isOriginalKonanSecondJ(chainPack)&&isOriginalKonanThirdJ(thirdPack)){
  return own({...a,x,actionLabel:"砍3",frame:225+Number(animation),soundFrame:null});
 }
 const frame=a.frame+Number(animation),propel=third&&animation&&frame===227;
 const vecX=propel?5*a.facing:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX*speedPlus/.5),dampingX=propel?.5:a.dampingX;
 if(frame===(third?256:second?210:178))return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",soundFrame:null,vecX:0,dampingX:0});
 return own({...a,x,frame,vecX,dampingX,soundFrame:animation&&(third?[227,231].includes(frame):frame===(second?191:163))?frame:null,actionState:frame>=(third?247:second?207:175)?40:10});
}
export const readKonanFirstJHitVO=(pack,a)=>isOriginalKonanFirstJ(pack)&&live.has(a)&&a.actionLabel==="砍1"?hitVO:null;
export function sampleKonanFirstJContact(pack,a,target,{animationTick,opposingPair}={}){
 if(!readKonanFirstJHitVO(pack,a)||animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
    target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||!target.alive||!target.grounded)return null;
 const h=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=h&&stockSecondJIntersection({left:h.x,top:h.y,right:h.x+h.width,bottom:h.y+h.height},
   stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:a.frame,hitVO,rect}):null;
}
export const readKonanSecondJHitVO=(pack,a)=>isOriginalKonanSecondJ(pack)&&live.has(a)&&a.actionLabel==="砍2"?hit2:null;
export const readKonanThirdJHitVO=(pack,a)=>isOriginalKonanThirdJ(pack)&&live.has(a)&&a.actionLabel==="砍3"?hit3:null;
