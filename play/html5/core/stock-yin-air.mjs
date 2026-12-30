// Original Yin #435 F85–96 and F105–128; source frame controls, not another fighter.
import {isOriginalYinAir} from "./original-stock-yin.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>(states.set(s,p),F(s));
export const isYinAirClock=(p,s)=>isOriginalYinAir(p)&&states.get(s)===p;
const J=F({id:"tk",power:40,hitType:4,hitx:4,hity:8,hurtTime:600,hurtType:0,isBreakDef:false}),
 U=F({id:"tz",power:100,hitType:6,hitx:10,hity:10,hurtTime:0,hurtType:1,isBreakDef:false});
function enter(s,skill){
 // doAction zeroes primary velocity and damping; F105's source move immediately sets Y=-2.
 return {...s,frame:skill?105:85,phase:skill?"air-u":"air-j",pose:"attack",actionLabel:skill?"跳招":"跳砍",actionState:skill?11:10,
  vecX:0,vecY:skill?-2:0,dampingX:0,dampingY:0,jumpTimes:0,airHitTimes:skill?0:Math.max(0,(s.airHitTimes??1)-1),
  isApplyG:true,jumping:false,falling:false,controllerOnFloor:false,airMove:!skill,skillGrant:false,bodyWarm:false,qiDelta:0,soundFrame:null,event:null};
}
function advance(p,s,animation){
 if(!animation)return own(p,s);
 const n={...s,frame:s.frame+1};n.bodyWarm=!!p.bodyArea(n.frame,n.x,n.y,n.facing);
 if([89,109,110].includes(n.frame))n.soundFrame=n.frame;
 if(n.frame===93)n.skillGrant=true;
 if(n.frame===106)n.qiDelta=5;
 if(n.frame===109)Object.assign(n,{vecX:-10*n.facing,vecY:-10,dampingX:.5,dampingY:.5});
 if(n.frame===116)Object.assign(n,{actionState:40,skillGrant:false,airMove:false});
 // idle() calls fall() from prior _doingAirAction, even if physical floor was already reached.
 if(n.frame===96||n.frame===128)return own(p,{...n,fromFrame:n.frame,frame:65,phase:"fall",pose:"jump",actionLabel:"落",actionState:0,vecX:0,
  skillGrant:false,airMove:false,falling:true,bodyWarm:false,event:"air-return"});
 return own(p,n);
}
function steer(s,i,enabled,speedPlus){
 // doAirMove is a direct movement, not new horizontal velocity or facing change.
 if(enabled&&s.airMove)s.x+=(Number(i?.right===true)-Number(i?.left===true))*10*speedPlus;
 return s;
}
export function enterYinAir(p,a,i,{animation=false,enabled=true,worldRan=true,stage,camera,speedPlus=.5}={}){
 const k=a?.move?.jumpState;
 if(!worldRan||!enabled||!isOriginalYinAir(p)||a?.id!=="yin"||a.actorSymbol!==435||a.slot!=="p2"||!a.alive||a.active!=="move"||a.grounded||a.inAir!==true||a.yinAirSpent||!k||k.fighter!=="yin"||
   !((k.airHitTimes??1)>0)||!["rise","midair","descent","fall"].includes(k.phase)||(!i?.attack&&!i?.skill))return null;
 const q=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});
 return q.inAir?advance(p,steer(enter(q,!i.attack),i,enabled,speedPlus),animation):null;
}
export function stepYinAir(p,s,i,{animation=false,enabled=true,worldRan=true,stage,camera,speedPlus=.5,x=s.x,y=s.y}={}){
 if(!isYinAirClock(p,s)||s.phase==="fall")throw TypeError("Expected original Yin air action");
 if(!worldRan)return s;
 const q={...stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus}),soundFrame:null,qiDelta:0,event:null};
 // _doingAirAction is still live until idle; the original F93 setSkillAIR grants even at physical floor.
 if(enabled&&s.skillGrant&&i?.skill)return advance(p,enter(q,true),animation);
 return advance(p,steer(q,i,enabled,speedPlus),animation);
}
export function sampleYinAir(p,s,a,target,{animation=false}={}){
 if(!animation||!isYinAirClock(p,s)||s.frame!==a.frame||a.cachedBodyFrame!==a.frame||!s.bodyWarm||!target)return null;
 const id=p.attackId(s.frame),hitVO=id==="tk"?J:id==="tz"?U:null,area=hitVO&&p.attackArea(s.frame,a.x,a.y,a.facing),rect=area&&intersectStockBodies(area,target);
 return rect?F({hitVO,rect,sourceFrame:s.frame}):null;
}
