// Role adapter. Source clocks own the actor/attacker, the shared host owns
// physics cadence, contact resolution, shared damage, freezes and rendering.
import {isOriginalByakuyaAir} from "./original-stock-byakuya.mjs";
import {isByakuyaAir,enterByakuyaAir,stepByakuyaAir,fireByakuyaAirAttacker,stepByakuyaAirAttacker,sampleByakuyaAirAttacker} from "./stock-byakuya-air.mjs";
export const ownsAir=(e,a)=>a?.active==="byakuya-air"&&isByakuyaAir(e.byakuyaAir,a.byakuyaAir);
export function advanceByakuyaAirActor(e,a,input,c){
 if(c.mode!==40||!isOriginalByakuyaAir(e.byakuyaAir)||a.id!=="byakuya"||a.slot!=="p2")return;
 const p=e.byakuyaAir,ctx={...c,groundUPack:e.byakuyaGroundU,x:a.x,y:a.y};
 const s=ownsAir(e,a)?stepByakuyaAir(p,a.byakuyaAir,input,ctx):enterByakuyaAir(p,{...a,actorSymbol:640},input,ctx);
 if(!s)return;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),common={...a,byakuyaGroundU:null,byakuyaDirectionJ:null,candidateJ:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 if(s.phase==="return"){const m=s.move;return {...common,...m.jumpState,...m.actor,move:m,active:"move",actionLabel:"落",byakuyaAir:null,grounded:!m.jumpState.inAir,cachedBodyFrame:null};}
 return {...common,...s,active:"byakuya-air",byakuyaAir:s,grounded:!s.inAir,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame};
}
export function advanceShots(e,old,n,c,target){
 if(c.mode!==40||old.slot!=="p2"||!isOriginalByakuyaAir(e.byakuyaAir))return n;
 const p=e.byakuyaAir,list=[...(old.byakuyaAttackers??[])],birth=fireByakuyaAirAttacker(p,n.byakuyaAir,{...n,actorSymbol:640},target);
 if(birth)list.push(birth);
 // Original GameState may splice a finished object from the live vector.
 for(let i=0;i<list.length;i++){const q=stepByakuyaAirAttacker(p,list[i],c);if(q)list[i]=q;else list.splice(i,1);}
 return {...n,byakuyaAttackers:Object.freeze(list)};
}
export const hasDetachedContacts=(e,a,w)=>w.mode===40&&isOriginalByakuyaAir(e.byakuyaAir)&&!!a.byakuyaAttackers?.length;
export function projectileContact(e,owner,target,w,body){
 if(!hasDetachedContacts(e,owner,w))return;
 for(const q of owner.byakuyaAttackers){const hit=sampleByakuyaAirAttacker(e.byakuyaAir,q,target,body(target),w);
  if(hit)return {state:{},hit,facing:q.facing,symbol:640,gain:Math.min(300-owner.qi,hit.ownerQiGain)};
 }
}
export function drawByakuyaAirChildren(p,ctx,list){
 for(const q of list){ctx.save();try{ctx.translate(q.x,q.y);ctx.scale(1,q.scaleY);p.drawChildLocal(ctx,q.symbol,q.frame,0,0,q.facing);}finally{ctx.restore();}}
}
