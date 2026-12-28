// Native Cursed Sasuke #966 upper U and independently rendered attacker #764.
import {isOriginalSasukeZyUpU} from "./original-stock-sasuke-zy.mjs";
import {isSasukeZyChainClock} from "./stock-sasuke-zy-first-j.mjs";
import {sasukeZyUpJGrant} from "./stock-sasuke-zy-up-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,actions=new WeakMap(),children=new WeakMap(),receipts=new WeakMap(),issued=new WeakSet(),consumed=new WeakSet();
const own=(m,p,s)=>(m.set(s,p),F(s)),hit=F({id:"zh3",power:100,hitType:6,hitx:-8,hity:-7,hurtTime:600,hurtType:0,isBreakDef:false});
export const ownsSasukeZyUpU=(p,s)=>isOriginalSasukeZyUpU(p)&&actions.get(s)===p;
export const ownsSasukeZyUpUChild=(p,s)=>isOriginalSasukeZyUpU(p)&&children.get(s)===p;
export function enterSasukeZyUpU(p,a,i,{enabled=true,upJPack}={}){
 if(!isOriginalSasukeZyUpU(p)||!enabled||a?.id!=="sasuke_zy"||a.actorSymbol!==966||!a.alive||!a.grounded||a.inAir||i?.up!==true||i.skill!==true||[i.down,i.attack,i.jump,i.dash,i.super].some(Boolean)||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite))return null;
 const move=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
 const j3=a.active==="candidate-j"&&a.actionLabel==="砍3"&&a.frame>=193&&a.frame<201&&a.candidateJ?.frame===a.frame&&isSasukeZyChainClock(a.candidateJ);
 const wj=a.active==="zy-up-j"&&a.zyUpJ?.frame===a.frame&&sasukeZyUpJGrant(upJPack,a.zyUpJ,"up-u");
 return move||j3||wj?own(actions,p,{pose:"attack",actionLabel:"招3",actionState:11,frame:424,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,bodyWarm:false,qiDelta:0,soundFrame:null,fire:false}):null;
}
export function stepSasukeZyUpU(p,s,{worldRan=true,animation=false,constrainedX=s?.x}={}){
 if(!ownsSasukeZyUpU(p,s)||!Number.isFinite(constrainedX))return null;if(!worldRan)return s;
 const f=s.frame+Number(animation);
 if(f===453)return own(actions,p,{...s,x:constrainedX,frame:1,pose:"idle",actionLabel:"站立",actionState:0,qiDelta:0,soundFrame:null,fire:false,bodyWarm:false});
 return own(actions,p,{...s,x:constrainedX,frame:f,qiDelta:animation&&f===425?5:0,soundFrame:animation&&f===430?430:null,fire:animation&&f===430,bodyWarm:animation||s.bodyWarm});
}
export const sasukeZyUpUGrant=(p,s,kind)=>ownsSasukeZyUpU(p,s)&&(s.frame>=439&&s.frame<453&&["jump","up-j","bisha"].includes(kind)||s.frame>=443&&s.frame<453&&kind==="upper-bisha");
export function fireSasukeZyUpU(p,s,a,target,tick){
 if(!ownsSasukeZyUpU(p,s)||s.frame!==430||!s.fire||issued.has(s)||a?.id!=="sasuke_zy"||a.slot!=="p2"||a.actorSymbol!==966||a.frame!==s.frame||a.facing!==s.facing||!Number.isFinite(tick)||target?.slot!=="p1"||target.id!=="ichigo"||!target.alive||!Number.isFinite(target.x))return null;
 const spec=p.bullet();if(!spec)return null;issued.add(s);return own(children,p,{id:"p2-zy-zh3-"+tick,symbol:764,frame:1,facing:s.facing,x:target.x,y:a.y+spec.y,soundFrame:null,hit:false});
}
export function advanceSasukeZyUpUChild(p,s,{worldRan=true,animation=false}={}){
 if(!ownsSasukeZyUpUChild(p,s))return null;if(!worldRan)return s;
 const f=s.frame+Number(animation);if(f===13)return null;
 return own(children,p,{...s,frame:f,soundFrame:animation&&f===7?1007:null});
}
export function sampleSasukeZyUpUChild(p,s,target,body,{animation=false}={}){
 if(!ownsSasukeZyUpUChild(p,s)||s.hit||![6,7].includes(s.frame)||!animation||target?.slot!=="p1"||target.id!=="ichigo"||!target.alive||target.canBeHit===false||target.isAllowBeHit===false||target.hitGap>0||target.cachedBodyFrame!==target.frame)return null;
 const r=p.bullet()?.rect,rect=r&&intersectStockBodies({x:s.x+(s.facing===1?r.x:-r.x-r.width),y:s.y+r.y,width:r.width,height:r.height},body);if(!rect)return null;
 return own(receipts,s,{hitVO:hit,rect,sourceFrame:s.frame,detachedSymbol:764,ownerQiGain:13,child:s});
}
export function hitSasukeZyUpUChild(p,s,h){
 if(!ownsSasukeZyUpUChild(p,s)||receipts.get(h)!==s||consumed.has(h)||s.hit)return null;consumed.add(h);return own(children,p,{...s,hit:true});
}
export const isOwnedSasukeZyUpUChildSample=(p,s,h)=>ownsSasukeZyUpUChild(p,s)&&receipts.get(h)===s;
