// Ordinary F2/#640 ground skill callbacks. An authored grant and its
// controller eligibility are distinct (e.g. post-endAct F402 while airborne).
import {createStockJump,stepStockJumpPhysics,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {hasByakuyaChainGrant} from "./stock-byakuya-first-j.mjs";
import {hasByakuyaDirectionGrant} from "./stock-byakuya-direction-j.mjs";
import {isOriginalByakuyaGroundU} from "./original-stock-byakuya.mjs";
const F=Object.freeze,own=new WeakMap(),seal=(p,s)=>{own.set(s,p);return F(s);};
export const isByakuyaGroundU=(p,s)=>isOriginalByakuyaGroundU(p)&&own.get(s)===p;
const def=(id,power,hitType,hitx,hity,hurtTime,hurtType=0,isBreakDef=false)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef});
const attacks=F({zh1atm:def("zh1",40,4,8,0,300),zh2atm:def("zh2",100,5,12,0,0,1,true),zh3atm:def("zh3",30,1,8,-6,500),zh32atm:def("zh32",50,1,8,-6,500,1)});
export const readByakuyaGroundUHitVO=(p,s)=>isByakuyaGroundU(p,s)?attacks[p.attackLabel(s.frame)]??null:null;
export function hasByakuyaGroundUGrant(p,s,key){
 return isByakuyaGroundU(p,s)&&(s.frame>=303&&s.frame<311&&key==="down-j"||s.frame>=402&&s.frame<409&&["neutral-bisha","air-j","air-u"].includes(key));
}
export function enterByakuyaGroundU(p,a,input,{enabled=true,preempted=false,directionPack,x=a?.x,speedPlus=.5}={}){
 if(!isOriginalByakuyaGroundU(p)||a?.id!=="byakuya"||a.actorSymbol!==640||a.slot!=="p2"||!a.alive||!enabled||preempted||!a.grounded||a.inAir||a.vecY!==0||
    ![x,a.y,a.vecX,speedPlus].every(Number.isFinite)||speedPlus<=0||![1,-1].includes(a.facing)||!input?.skill)return null;
 const idle=a.active==="move"&&a.pose==="idle"&&a.actionState===0&&a.frame===1&&a.vecX===0;
 const walk=a.active==="move"&&a.pose==="walk"&&a.actionState===0&&a.frame>=10&&a.frame<27&&a.vecX===10*a.facing;
 const up=input.up&&(idle||walk||a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasByakuyaChainGrant(a.candidateJ,"up-u")||
  a.active==="byakuya-direction-j"&&a.byakuyaDirectionJ?.frame===a.frame&&hasByakuyaDirectionGrant(directionPack,a.byakuyaDirectionJ,"up-u"));
 const down=!up&&input.down&&idle,neutral=!input.up&&!input.down&&(idle||walk);
 if(!up&&!down&&!neutral)return null;
 const extra=a.vec2X??0,damp=a.damping2X??0,frame=up?383:down?338:295;
 const escaped=Math.sign(extra)*Math.max(0,Math.abs(extra)-damp*speedPlus/.5);
 const s=createStockJump("byakuya",{id:a.id,actorSymbol:640,from:a.actionLabel??a.pose,phase:"acting",pose:"attack",actionState:11,
  actionLabel:up?"招3":down?"招2":"招1",x:x+(a.vecX+extra)*speedPlus,y:a.y,facing:a.facing,platformContact:a.platformContact??a.move?.jumpState?.platformContact??null,
  frame,vecX:up?10*a.facing:0,vecY:up?-10:0,dampingX:up?.2:0,dampingY:up?.2:0,vec2X:escaped,damping2X:damp,
  grounded:true,pendingEntry:true,shadow:!!up,shine:0,soundFrames:F(neutral?[295]:[]),qiDelta:0});
 return seal(p,s);
}
export function stepByakuyaGroundU(p,s,{worldRan=true,animation=false,stage,camera,speedPlus=.5,x=s?.x,y=s?.y,vec2X=s?.vec2X,vec2Y=s?.vec2Y,damping2X=s?.damping2X,damping2Y=s?.damping2Y}={}){
 if(!isByakuyaGroundU(p,s)||s.phase!=="acting"||![x,y,vec2X,vec2Y,damping2X,damping2Y,speedPlus].every(Number.isFinite)||speedPlus<=0)throw TypeError("Expected signed #640 ground skill");
 if(!worldRan)return s;
 const cam=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
 const q=s.pendingEntry?s:stepStockJumpPhysics({...s,x,y,vec2X,vec2Y,damping2X,damping2Y},{stage,camera:cam,speedPlus});
 const sounds=s.pendingEntry?[...s.soundFrames]:[],n={...q,frame:s.frame+Number(animation),grounded:!q.inAir,controllerOnFloor:s.controllerOnFloor&&!q.inAir,pendingEntry:false,shine:0,qiDelta:0};
 if(animation){
  if([296,340,348,387,388].includes(n.frame))sounds.push(n.frame);
  if([296,339,384].includes(n.frame))n.qiDelta=n.frame===339?10:5;
  if(n.frame===350)Object.assign(n,{vecX:-5*n.facing,dampingX:.5});
  if([298,350,387].includes(n.frame))n.shine=n.frame===387?0xe78ce7:0x7dd1ec;
  if([301,311,359,400].includes(n.frame))n.actionState=40;
  if([317,368,409].includes(n.frame)){const fall=!n.controllerOnFloor;Object.assign(n,{fromFrame:n.frame,frame:fall?STOCK_JUMP_PROFILES.byakuya.frames.fall:1,
    actionLabel:fall?"落":"站立",actionState:0,phase:fall?"fall":"idle",pose:fall?"jump":"idle",shadow:false,vecX:0,...(!fall?{vecY:0,dampingX:0,dampingY:0}:{})});}
 }
 return seal(p,{...n,soundFrames:F(sounds)});
}
