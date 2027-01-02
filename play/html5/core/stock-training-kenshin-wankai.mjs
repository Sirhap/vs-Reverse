// Original #618 outer F2 -> #1411 outer F3 in the same Mode40 seat.
// Only the signed target opening, locomotion, first neutral J and light hurt
// are admitted here. Target form's other actions retain their own source gap.
import {isOriginalKenshinWankai} from "./original-stock-kenshin-wankai.mjs";
import {hasKenshinEarlyWankaiGrant} from "./stock-kenshin-first-j.mjs";
import {neutralActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze, clocks=new WeakMap(), forms=new WeakMap();
const signed=e=>e?.id==="kenshin"&&isOriginalKenshinWankai(e.kenshinWankai);
const own=(e,s)=>{s=F(s);clocks.set(s,e.kenshinWankai);return s;};
const form=(e,s)=>{const t=F({from:s.from,actorSymbol:1411,outerFrame:3});forms.set(t,e.kenshinWankai);return t;};
export const ownsKenshinWankai=(e,a)=>signed(e)&&a?.slot==="p2"&&a.active==="kenshin-transform"&&clocks.get(a.kenshinTransform)===e.kenshinWankai;
export const ownsKenshinBdz=(e,a)=>signed(e)&&a?.slot==="p2"&&a.id==="kenshin_bdz"&&a.actorSymbol===1411&&forms.get(a.kenshinForm)===e.kenshinWankai;
export const kenshinWankaiFocus=(e,a)=>ownsKenshinWankai(e,a)&&a.kenshinTransform.casterOnly;
const idle=a=>({...neutralActor(a,false),canBeHit:true,isAllowBeHit:true,gravityEnabled:true,isApplyG:true,kenshinBdzJ:null,kenshinTransform:null,kenshinForm:a.kenshinForm});
function project(e,a,s){
 const transformed=s.actorSymbol===1411;
 const owned=transformed?(ownsKenshinBdz(e,a)?a.kenshinForm:form(e,s)):null;
 return {...a,id:transformed?"kenshin_bdz":"kenshin",actorSymbol:s.actorSymbol,outerFrame:transformed?3:2,active:"kenshin-transform",
  kenshinTransform:s,kenshinForm:owned,candidateJ:null,frame:s.frame,pose:"attack",actionLabel:transformed?"开场":"万解",actionState:50,move:null,
  vecX:0,vecY:0,dampingX:0,dampingY:0,canBeHit:false,isAllowBeHit:false,steelBody:false,isSuperSteelBody:false,cachedBodyFrame:null};
}
function advance(e,a,animation){
 if(!animation)return a;
 const s=a.kenshinTransform;
 let frame=s.frame+1,actorSymbol=s.actorSymbol;
 if(actorSymbol===618&&frame===1091){actorSymbol=1411;frame=1314;}
 if(actorSymbol===1411&&frame===1358)return idle(a);
 const n=own(e,{...s,frame,actorSymbol,childTick:s.childTick+1,casterOnly:s.casterOnly&&frame!==1339||frame===1073,
  event:frame===1073?"start":frame===1318?"shine":frame===1319?"opening-voice":frame===1339?"end":frame===1347?"opening-end-voice":frame===1348?"end-shake":null});
 return project(e,a,n);
}
export function stepTrainingKenshinWankai(e,a,input,c){
 if(c.mode!==40||a.slot!=="p2"||!signed(e))return null;
 if(ownsKenshinWankai(e,a))return {actor:advance(e,a,c.animation)};
 if(a.id!=="kenshin"||a.actorSymbol!=null&&a.actorSymbol!==618||!a.alive||!a.grounded||c.actionEnabled===false||!input.attack||!input.jump)return null;
 const standing=a.active==="move"&&a.pose==="idle"&&a.frame===1&&!a.vecX,early=a.active==="candidate-j"&&a.actionLabel==="砍1"&&a.frame===a.candidateJ?.frame&&hasKenshinEarlyWankaiGrant(a.candidateJ,e.firstJ);
 if(!standing&&!early)return null;
 // Stand has no directional Bankai label; early J consumes even an invalid
 // directional poll. Neither a failed 300-cost nor early invalid chord freezes
 // the old root animation.
 const directional=input.up||input.down;
 if(directional&&!early)return null;
 if(directional||!Number.isFinite(a.qi)||a.qi<300)return {blocked:true};
 const s=own(e,{frame:1069,actorSymbol:618,childTick:0,from:early?a.frame:1,casterOnly:false,event:"enter"});
 return {actor:project(e,{...a,qi:a.qi-300},s)};
}
export function advanceTrainingKenshinWankai(e,battle,animation){
 if(!kenshinWankaiFocus(e,battle.p2))return null;
 return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:advance(e,battle.p2,animation)};
}
const camera=c=>({zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect});
const moved=(a,c)=>advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera:camera(c),speedPlus:c.speedPlus??.5}),{speedPlus:c.speedPlus??.5});
const dec=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export function stepTrainingKenshinBdz(e,a,b,input,c,base){
 if(!ownsKenshinBdz(e,a))return null;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 if(a.active==="kenshin-bdz-hurt"){
  const n=moved(a,c),age=a.hurtAge+Number(c.animation);
  if(age>a.hurtHold)return idle({...n,hitGap:0});
  const frame=1233+Math.min(age,7);
  return {...n,hurtAge:age,frame,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame,vecX:dec(n.vecX,.1),hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
 }
 if(a.active==="kenshin-bdz-j"){
  const n=moved(a,c),frame=a.frame+Number(c.animation);
  if(frame===173)return idle({...n,hitGap:gap});
  return {...n,frame,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame,actionState:frame>=166?40:10,
   vecX:dec(n.vecX,1.4*(c.speedPlus??.5)/.5),hitGap:gap,kenshinBdzJ:F({frame,sound:c.animation&&frame===158?647:null})};
 }
 if(a.active!=="move")return a;
 const neutralJ=c.actionEnabled!==false&&a.alive&&a.grounded&&["idle","walk"].includes(a.pose)&&input.attack&&!input.jump&&!input.up&&!input.down&&!input.super&&!input.left&&!input.right;
 if(neutralJ){
  const n=moved(a,c);
  return {...n,active:"kenshin-bdz-j",pose:"attack",actionLabel:"砍1",actionState:10,frame:154,cachedBodyFrame:null,
   vecX:14*a.facing,vecY:0,dampingX:1.4,kenshinBdzJ:F({frame:154,sound:null}),hitGap:gap};
 }
 const n=base(a,b,{left:input.left,right:input.right,jump:input.jump&&!input.attack,down:input.down},{...c,roleAirJump:true});
 return n.pose==="idle"&&a.pose==="idle"?{...n,idleFrame:c.animation?(a.idleFrame%8)+1:a.idleFrame}:n;
}
const hitVO=F({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const bounds=b=>({left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});
export function sampleKenshinBdzJ(e,a,b,target,{animation}){
 if(!animation||!ownsKenshinBdz(e,a)||a.active!=="kenshin-bdz-j"||![156,157].includes(a.frame)||a.cachedBodyFrame!==a.frame||!a.alive||!b.alive||
    !target||b.cachedBodyFrame!==b.frame||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0)return null;
 const mark=e.kenshinWankai.attackArea(1411,a.frame,a.x,a.y,a.facing),rect=mark&&stockSecondJIntersection(bounds(mark),bounds(target));
 return rect?{hitVO,rect,kenshinBdzJ:true}:null;
}
export function beginKenshinBdzHurt(a,h){
 return {...applyLocalStockHurt(a,h),active:"kenshin-bdz-hurt",frame:1233,dampingX:.1,dampingY:.5,canBeHit:false,isAllowBeHit:false,kenshinBdzJ:null,
  qi:Math.min(300,a.qi+Math.min(20,h.hitVO.power*.08))};
}
export function drawKenshinWankai(e,ctx,a){
 const t=a.kenshinTransform,child=a.active==="move"?(a.pose==="idle"?a.idleFrame-1:Math.max(0,(a.move?.evidence?.childFrame??1)-1)):0;
 return e.kenshinWankai.draw(ctx,a.actorSymbol,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,t?.childTick??Math.max(0,child));
}
