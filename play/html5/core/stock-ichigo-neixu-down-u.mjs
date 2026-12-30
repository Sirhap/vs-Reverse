import {hasNeixuGuardGrant} from "./stock-ichigo-neixu-guard.mjs";
// Native #729 S+U, two distinct original HitVOs and long source BDMN/attack markers.
import {isOriginalIchigoNeixuDownU} from "./original-stock-ichigo-neixu.mjs";
import {hasIchigoNeixuGroundGrant} from "./stock-ichigo-neixu-first-j.mjs";
import {hasNeixuDirectionGrant} from "./stock-ichigo-neixu-direction-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owner=new WeakMap(),own=(p,s)=>(owner.set(s,p),F(s));
const hits=F({zh2:F({id:"zh2",power:20,hitType:4,hitx:0,hity:-4,hurtTime:500,hurtType:0,isBreakDef:false}),
 zh21:F({id:"zh21",power:50,hitType:5,hitx:4,hity:-3,hurtTime:500,hurtType:0,isBreakDef:false})});
export const ownsNeixuDownU=(p,s)=>isOriginalIchigoNeixuDownU(p)&&owner.get(s)===p;
export function enterNeixuDownU(p,a,input,{entry,enabled=true,x=a?.x}={}){
 if(!isOriginalIchigoNeixuDownU(p)||!enabled||!["ichigo_neixu","ichigo_zero"].includes(a?.id)||a.actorSymbol!==729||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||!input?.down||!input.skill||input.up||input.attack||input.jump||input.dash||input.super||input.assist||![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite))return null;
 const ordinary=a.active==="move"&&a.actionState===0&&a.pose==="idle",
  chain=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasIchigoNeixuGroundGrant(a.candidateJ,"招2"),
  direction=a.active==="neixu-direction-j"&&a.frame===a.neixuDirectionJ?.frame&&hasNeixuDirectionGrant(entry?.neixuDirectionJ,a.neixuDirectionJ,"招2");
 if(!ordinary&&!chain&&!direction&&!hasNeixuGuardGrant(a))return null;
 return own(p,{id:a.id,actorSymbol:729,frame:548,pose:"attack",actionLabel:"招2",actionState:11,x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,qiDelta:0,cue:null,shine:0});
}
export function stepNeixuDownU(p,s,{animation=false,worldRan=true,x=s?.x}={}){
 if(!ownsNeixuDownU(p,s)||s.pose==="idle"||!Number.isFinite(x))return null;if(!worldRan)return s;
 const frame=s.frame+Number(animation);if(frame>=590)return own(p,{...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,qiDelta:0,cue:null,shine:0});
 return own(p,{...s,x,frame,actionState:frame>=583?40:11,qiDelta:animation&&frame===549?5:0,cue:animation&&[557,558].includes(frame)?frame:null,shine:animation&&frame===577?0xff0000:0});
}
export const hasNeixuDownUGrant=(p,s,label)=>ownsNeixuDownU(p,s)&&s.frame>=579&&s.frame<583&&s.actionState===11&&["上必杀","招3"].includes(label);
export function sampleNeixuDownU(p,s,a,targetBody){
 if(!ownsNeixuDownU(p,s)||a.frame!==s.frame||!targetBody)return null;
 const f=s.frame,h=f>=558&&f<=575?hits.zh2:f>=576&&f<=579?hits.zh21:null,r=h&&p.attackArea(f,a.x,a.y,a.facing),box=o=>({left:o.x,top:o.y,right:o.x+o.width,bottom:o.y+o.height});
 const rect=r&&stockSecondJIntersection(box(r),box(targetBody));return rect?F({hitVO:h,rect}):null;
}
