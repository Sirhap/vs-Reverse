import {isOriginalByakuyaAirBisha} from "./original-stock-byakuya.mjs";
import {isByakuyaAirBisha,enterByakuyaAirBisha,stepByakuyaAirBisha,fireByakuyaAirBisha,stepByakuyaAirBishaChild,sampleByakuyaAirBishaChild} from "./stock-byakuya-air-bisha.mjs";
export const ownsAirBisha=(e,a)=>a?.active==="byakuya-air-bisha"&&isByakuyaAirBisha(e.byakuyaAirBisha,a.byakuyaAirBisha);
function project(a,s,prior,c){
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),common={...a,byakuyaAir:null,candidateJ:null,
  hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap,qi:prior?a.qi:s.qi};
 if(s.phase==="return"){const m=s.move;return {...common,...m.jumpState,...m.actor,move:m,active:"move",actionLabel:"落",byakuyaAirBisha:null,grounded:!m.jumpState.inAir,cachedBodyFrame:null};}
 return {...common,...s,qi:common.qi,active:"byakuya-air-bisha",byakuyaAirBisha:s,grounded:!s.inAir,
  cachedBodyFrame:s.bodyWarm?(c.animation?s.frame:a.cachedBodyFrame):null};
}
export function advanceAirBisha(e,a,input,c){

 if(c.mode!==40||!isOriginalByakuyaAirBisha(e.byakuyaAirBisha)||a.id!=="byakuya"||a.slot!=="p2")return;
 const prior=ownsAirBisha(e,a),p=e.byakuyaAirBisha,ctx={...c,x:a.x,y:a.y};
 const s=prior?stepByakuyaAirBisha(p,a.byakuyaAirBisha,ctx):enterByakuyaAirBisha(p,{...a,actorSymbol:a.actorSymbol??640},input,ctx);
 if(s)return project(a,s,prior,c);
}
export function neutralCasterOnly(e,battle,animation){
 const a=battle.p2,s=a.byakuyaAirBisha;
 if(!ownsAirBisha(e,a)||!s.casterOnly)return null;
 const c={animation,worldRan:false,tick:battle.tick},n=stepByakuyaAirBisha(e.byakuyaAirBisha,s,c);
 return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:Object.freeze([]),p2:project(a,n,true,c)};
}
export function advanceBishaShots(e,old,n,c,target){
 if(c.mode!==40||old.slot!=="p2"||!isOriginalByakuyaAirBisha(e.byakuyaAirBisha))return n;
 const p=e.byakuyaAirBisha,list=[...(old.byakuyaBishaChildren??[])],born=fireByakuyaAirBisha(p,n.byakuyaAirBisha,{...n,actorSymbol:640},target);
 if(born)list.push(born);
 for(let i=0;i<list.length;i++){const q=stepByakuyaAirBishaChild(p,list[i],target,c);if(q)list[i]=q;else list.splice(i,1);}
 return {...n,byakuyaBishaChildren:Object.freeze(list)};
}
export const hasBishaContacts=(e,a,w)=>w.mode===40&&isOriginalByakuyaAirBisha(e.byakuyaAirBisha)&&!!a.byakuyaBishaChildren?.length;
export function bishaProjectileContact(e,a,b,w,body){
 if(!hasBishaContacts(e,a,w))return;
 for(const q of a.byakuyaBishaChildren){const hit=sampleByakuyaAirBishaChild(e.byakuyaAirBisha,q,b,body(b),w);
  if(hit)return {state:{},hit,facing:q.facing,symbol:640,gain:Math.min(300-a.qi,hit.ownerQiGain)};
 }
}
