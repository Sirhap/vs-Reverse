// #966 genuine F212 砍技2; steel is ordinary and exists F213–219 only.
import {isOriginalSasukeZyUpJ} from "./original-stock-sasuke-zy.mjs";
import {sasukeZyUpUGrant} from "./stock-sasuke-zy-up-u.mjs";
import {isSasukeZyChainClock} from "./stock-sasuke-zy-first-j.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>(owners.set(s,p),F(s));
const hit=F({id:"kj2",power:100,hitType:9,hitx:10,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false});
const wants=i=>i?.up===true&&i.attack===true&&![i.down,i.jump,i.skill,i.super,i.dash].some(Boolean);
export const ownsSasukeZyUpJ=(p,s)=>isOriginalSasukeZyUpJ(p)&&owners.get(s)===p;
export function enterSasukeZyUpJ(p,a,input,{enabled=true,upUPack}={}){
 if(!isOriginalSasukeZyUpJ(p)||!enabled||!wants(input)||a?.id!=="sasuke_zy"||a.actorSymbol!==966||!a.alive||!a.grounded||a.inAir||![1,-1].includes(a.facing)||
  a.vecY!==0||![a.x,a.y].every(Number.isFinite))return null;
 const stand=a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.actionState===0&&a.vecX===0;
 const walk=a.active==="move"&&a.pose==="walk"&&a.frame>=10&&a.frame<=15&&a.vecX===10*a.facing;
 const j3=a.active==="candidate-j"&&a.actionLabel==="砍3"&&a.frame>=193&&a.frame<201&&a.candidateJ?.frame===a.frame&&isSasukeZyChainClock(a.candidateJ);
 const wu=a.active==="zy-up-u"&&a.frame===a.zyUpU?.frame&&sasukeZyUpUGrant(upUPack,a.zyUpU,"up-j");
 if(!stand&&!walk&&!j3&&!wu)return null;
 return own(p,{pose:"attack",actionLabel:"砍技2",actionState:11,frame:212,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,bodyWarm:false,qiDelta:0,soundFrame:null,shine:null,steelBody:false,from:stand?"stand":walk?"walk":j3?"j3":"wu"});
}
export function stepSasukeZyUpJ(p,s,{worldRan=true,animation=false,constrainedX=s?.x}={}){
 if(!ownsSasukeZyUpJ(p,s)||!Number.isFinite(constrainedX))return null;if(!worldRan)return s;
 const frame=s.frame+Number(animation);
 if(frame===249)return own(p,{...s,x:constrainedX,frame:1,pose:"idle",actionLabel:"站立",actionState:0,qiDelta:0,soundFrame:null,shine:null,bodyWarm:false,steelBody:false});
 return own(p,{...s,x:constrainedX,frame,actionState:frame>=239?40:11,qiDelta:animation&&frame===213?10:0,soundFrame:animation&&[213,217,221].includes(frame)?frame:null,shine:animation&&frame===221?9720574:null,bodyWarm:animation||s.bodyWarm,steelBody:frame>=213&&frame<220});
}
export const readSasukeZyUpJHitVO=(p,s)=>ownsSasukeZyUpJ(p,s)&&s.bodyWarm&&[221,222,223].includes(s.frame)?hit:null;
export const sasukeZyUpJGrant=(p,s,kind)=>ownsSasukeZyUpJ(p,s)&&s.actionState===11&&s.frame>=230&&s.frame<239&&["up-u","dash","upper-bisha"].includes(kind);
