// Original #342 aabb: two distinct HitVO markers; both are independently
// available even when the previous marker misses. Render Y differs from hit Y.
import {isOriginalKonanUpU} from "./original-stock-konan.mjs";
import {readKonanUpUFire} from "./stock-konan-first-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,children=new WeakMap(),issued=new WeakSet(),receipts=new WeakMap(),consumed=new WeakSet();
const own=(p,s)=>(children.set(s,p),F(s));
const marks=F({
 zh31:F({id:"zh31",power:20,hitType:11,hitx:0,hity:0,hurtTime:400,hurtType:0,isBreakDef:true}),
 zh3:F({id:"zh3",power:80,hitType:7,hitx:10,hity:0,hurtTime:0,hurtType:1,isBreakDef:false}),
});
export const ownsKonanUpUChild=(p,s)=>isOriginalKonanUpU(p)&&children.get(s)===p;
export function fireKonanUpU(p,s,a,target,tick){
 if(!readKonanUpUFire(p,s)||issued.has(s)||a?.id!=="konan"||a.actorSymbol!==561||a.slot!=="p2"||a.frame!==501||a.facing!==s.facing||!Number.isSafeInteger(tick)||!a.alive||target?.id!=="ichigo"||target.slot!=="p1"||!target.alive||![target.y,target.x].every(Number.isFinite))return null;
 const spec=p.attacker();if(!spec||spec.symbol!==342)return null;issued.add(s);
 return own(p,{id:"p2-konan-aabb-"+tick,symbol:342,birthTick:tick,frame:1,facing:s.facing,x:target.x,y:target.y+spec.yOffset,vecX:0,vecY:0,isApplyG:false,hitIds:F([])});
}
export function stepKonanUpUChild(p,s,{worldRan=true,animation=false}={}){
 if(!ownsKonanUpUChild(p,s))return null;if(!worldRan)return s;
 const frame=s.frame+Number(animation);if(frame>=p.attacker().removeFrame)return null;
 return frame===s.frame?s:own(p,{...s,frame});
}
export function sampleKonanUpUChild(p,s,target,body,{animation=false}={}){
 if(!ownsKonanUpUChild(p,s)||!animation||target?.id!=="ichigo"||target.slot!=="p1"||!target.alive||target.canBeHit===false||target.isAllowBeHit===false||target.hitGap>0||target.cachedBodyFrame!==target.frame)return null;
 const id=p.attacker().rows[s.frame]?.hitId,hitVO=marks[id];if(!hitVO||s.hitIds.includes(id))return null;
 const area=p.attackerArea(s.frame,s.x,s.y,s.facing),rect=area&&intersectStockBodies(area,body);if(!rect)return null;
 const h=F({hitVO,rect,sourceFrame:s.frame,detachedSymbol:342,ownerQiGain:hitVO.power*.13});receipts.set(h,s);return h;
}
export function hitKonanUpUChild(p,s,h){
 if(!ownsKonanUpUChild(p,s)||receipts.get(h)!==s||consumed.has(h)||s.hitIds.includes(h.hitVO.id))return null;
 consumed.add(h);return own(p,{...s,hitIds:F([...s.hitIds,h.hitVO.id])});
}
