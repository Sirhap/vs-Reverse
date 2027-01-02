// Original Konan #561. J1 F161 zeros motion via FighterMcCtrler.doAction,
// F163–165 authored hit area, F169 grants J2/dash, F175 end, F178 idle.
import {isOriginalKonanFirstJ,isOriginalKonanSecondJ,isOriginalKonanThirdJ,isOriginalKonanDownJ,isOriginalKonanDownFollow} from "./original-stock-konan.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const hit2=Object.freeze({id:"k2",power:40,hitType:1,hitx:3,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const hit3=Object.freeze({id:"k3",power:60,hitType:6,hitx:4,hity:0,hurtTime:600,hurtType:0,isBreakDef:false});
const hitDown=Object.freeze({id:"kj1",power:70,hitType:6,hitx:3,hity:0,hurtTime:350,hurtType:0,isBreakDef:false});
const hitFollow=Object.freeze({id:"kj12",power:50,hitType:1,hitx:5,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false});
const downAttack=i=>i?.attack===true&&i.down===true&&!i.up&&!i.jump;
export function enterKonanFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,downPack}={}){
 const down=isOriginalKonanDownJ(downPack)&&downAttack(input)&&a?.pose==="idle"&&a.frame===1&&!fromWalk;
 if(!enabled||preempted||alive!==true||grounded!==true||a?.id!=="konan"||a.actorSymbol!=null&&a.actorSymbol!==561||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===10*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.attack!==true||
    (!down&&["left","right","up","down","guard","catch","jump","dash","super","skill","assist"].some(k=>input[k])))return null;
 return own({id:a.id,actorSymbol:561,x:a.x,y:a.y,facing:a.facing,frame:down?269:161,pose:"attack",actionState:down?11:10,actionLabel:down?"砍技1":"砍1",
   vecX:0,vecY:0,dampingX:0,soundFrame:null,qiDelta:0});
}
export function stepKonanFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x,input,chainPack,thirdPack,downPack,followPack,speedPlus=.5}={}){
 if(!live.has(a))throw new TypeError("Live original Konan first J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX))throw new TypeError("Invalid source stage position");
 const third=a.actionLabel==="砍3",down=a.actionLabel==="砍技1",follow=a.actionLabel==="砍技12",x=constrainedX+((third||down||follow)?a.vecX*speedPlus:0);
 // Source FighterKeyCtrl.attack excludes up/down/jump, not horizontal movement.
 if(a.actionLabel==="砍1"&&a.frame>=169&&a.frame<175&&input?.attack===true&&!input.up&&!input.down&&!input.jump&&isOriginalKonanSecondJ(chainPack)){
  return own({...a,x,actionLabel:"砍2",frame:187+Number(animation),soundFrame:null});
 }
 const second=a.actionLabel==="砍2";
 if(second&&a.frame>=199&&a.frame<207&&downAttack(input)&&isOriginalKonanSecondJ(chainPack)&&isOriginalKonanDownJ(downPack)){
  const frame=269+Number(animation);
  return own({...a,x,actionLabel:"砍技1",actionState:11,frame,vecX:frame===270?15*a.facing:0,dampingX:frame===270?1.5:0,soundFrame:frame===270?270:null,qiDelta:frame===270?10:0});
 }
 if(second&&a.frame>=199&&a.frame<207&&input?.attack===true&&!input.up&&!input.down&&!input.jump&&isOriginalKonanSecondJ(chainPack)&&isOriginalKonanThirdJ(thirdPack)){
  return own({...a,x,actionLabel:"砍3",frame:225+Number(animation),soundFrame:null});
 }
 if(down&&a.frame>=277&&a.frame<282&&input?.attack===true&&!input.up&&!input.down&&!input.jump&&isOriginalKonanDownJ(downPack)&&isOriginalKonanDownFollow(followPack)){
  const frame=291+Number(animation);
  return own({...a,x,actionLabel:"砍技12",actionState:10,frame,vecX:frame===292?10*a.facing:0,dampingX:frame===292?2:0,soundFrame:null,qiDelta:0});
 }
 const frame=a.frame+Number(animation),propel=animation&&(third&&frame===227||down&&frame===270||follow&&frame===292);
 const vecX=propel?(follow?10:down?15:5)*a.facing:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX*speedPlus/.5),dampingX=propel?(follow?2:down?1.5:.5):a.dampingX;
 if(frame===(follow?305:down?285:third?256:second?210:178))return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",soundFrame:null,vecX:0,dampingX:0,qiDelta:0});
 return own({...a,x,frame,vecX,dampingX,soundFrame:animation&&(follow?frame===293:down?[270,272].includes(frame):third?[227,231].includes(frame):frame===(second?191:163))?frame:null,qiDelta:down&&animation&&frame===270?10:0,actionState:frame>=(follow?297:down?282:third?247:second?207:175)?40:down?11:10});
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
export const readKonanDownJHitVO=(pack,a)=>isOriginalKonanDownJ(pack)&&live.has(a)&&a.actionLabel==="砍技1"?hitDown:null;
export const readKonanDownFollowHitVO=(pack,a)=>isOriginalKonanDownFollow(pack)&&live.has(a)&&a.actionLabel==="砍技12"?hitFollow:null;
