import {hasChadDefenseSuperGrant} from "./stock-chad-defense.mjs";
// Original #541 S+I: checker overlap alone branches into the two actual attack windows.
import {isOriginalChadSuperBisha} from "./original-stock-chad.mjs";
import {hasChadGroundChainGrant} from "./stock-chad-first-j.mjs";
import {hasChadDownJGrant} from "./stock-chad-down-j.mjs";
import {isChadDashReceipt} from "./stock-ground-dash.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>{states.set(s,p);return F(s);},rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const first=F({id:"cbs",power:200,hitType:3,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true,isBisha:true});
const last=F({id:"cbs1",power:350,hitType:5,hitx:20,hity:0,hurtTime:0,hurtType:1,isBreakDef:true,isBisha:true});
export const isChadSuperBishaClock=(p,s)=>isOriginalChadSuperBisha(p)&&states.get(s)===p;
export function enterChadSuperBisha(p,a,i,{enabled=true,entry}={}){
 if(!enabled||!isOriginalChadSuperBisha(p)||a?.id!=="chad"||a.actorSymbol!==541||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<300||![1,-1].includes(a.facing)||i?.super!==true||i.down!==true)return null;
 const stand=a.active==="move"&&a.actionState===0&&a.pose==="idle",chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasChadGroundChainGrant(a.candidateJ,"super-bisha"),down=a.active==="chad-down-j"&&a.chadDownJ?.frame===a.frame&&hasChadDownJGrant(entry?.chadDownJ,a.chadDownJ,"super-bisha"),dash=a.active==="dash"&&isChadDashReceipt(a.chadDash)&&a.chadDash.frame===a.frame&&a.frame>=33&&a.frame<44;
 const guard=hasChadDefenseSuperGrant(a);if(!stand&&!chain&&!down&&!dash&&!guard)return null;
 return own(p,{id:"chad",actorSymbol:541,x:a.x+(dash||chain||down||guard?(a.vecX??0)*.5:0),y:a.y,facing:a.facing,qi:a.qi-300,frame:723,pose:"bisha",actionLabel:"超必杀",actionState:13,vecX:0,dampingX:0,casterOnly:false,focusOne:false,bodyWarm:true,cues:F([]),shine:null,checking:false,branch:null,steel:false,shadow:false,dashFx:false,shake:false,childTick:0});
}
export function stepChadSuperBisha(p,s,{animation=false,worldRan=true,paused=false,constrainedX=s.x,targetBody=null,speedPlus=.5}={}){
 if(!isChadSuperBishaClock(p,s)||s.pose!=="bisha")throw TypeError("Original Chad S+I");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,cues:[],shine:null,dashFx:false,shakeCue:false};
 if(!s.casterOnly){n.x=constrainedX+s.vecX*speedPlus;n.vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5);}
 const check=s.checking&&rect(p.checkerArea(s.frame,n.x,s.y,s.facing)),target=rect(targetBody);
 if(check&&target&&stockSecondJIntersection(check,target)){
  // The real doAction clears the previous velocity/shadow/checker, not super steel.
  Object.assign(n,{frame:768,branch:"hit",actionLabel:"超必杀1",checking:false,vecX:0,dampingX:0,shadow:false});
 }else if(animation){const f=++n.frame;n.bodyWarm=f<725||f>=742;
  if(f===726){n.casterOnly=true;n.focusOne=true;}if(f===741){n.casterOnly=false;n.focusOne=false;}
  if(f===742)Object.assign(n,{vecX:18*s.facing,checking:true,steel:true,shadow:true,dashFx:true,cues:[742]});
  if(f===767)Object.assign(n,{frame:819,branch:"miss",checking:false,dampingX:3});
  if(f===770){n.cues.push(770);n.shine=F([1818876,0xffffff]);}
  if(f===772){n.steel=false;n.shake=true;n.shakeCue=true;n.childTick=1;}else if(f>772&&f<812&&n.branch==="hit")n.childTick=Math.min(12,n.childTick+1);
  if(f===795){n.actionState=40;n.steel=false;}
  if(f===826)Object.assign(n,{frame:1,pose:"idle",actionState:0,actionLabel:"站立",steel:false,shadow:false,shake:false,checking:false,vecX:0,dampingX:0});
 }
 n.cues=F(n.cues);return own(p,n);
}
export function readChadSuperBishaHitVO(p,s){return isChadSuperBishaClock(p,s)&&s.branch==="hit"&&!s.casterOnly?(p.attackLabel(s.frame)==="cbsatm"?first:p.attackLabel(s.frame)==="cbs1atm"?last:null):null;}
export function sampleChadSuperBisha(p,s,a,target){
 const vo=readChadSuperBishaHitVO(p,s);if(!vo||a.frame!==s.frame||!target)return null;const m=rect(p.attackArea(a.frame,a.x,a.y,a.facing));if(!m)return null;
 const r=stockSecondJIntersection(m,rect(target));return r?F({hitVO:vo,rect:r,sourceFrame:s.frame}):null;
}
