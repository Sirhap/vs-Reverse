// #282 zh2mc is a FighterAttacker, not the caster's root collision or a Bullet.
// F450 reparent at the target's current x; y stays relative to the caster.
import {isOriginalKonanDownU} from "./original-stock-konan.mjs";
import {readKonanDownUFire} from "./stock-konan-first-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,children=new WeakMap(),issued=new WeakSet(),receipts=new WeakMap(),consumed=new WeakSet();
const own=(p,s)=>(children.set(s,p),F(s));
const hitVO=F({id:"zh2",power:70,hitType:6,hitx:0,hity:-8,hurtTime:600,hurtType:0,isBreakDef:false});
export const ownsKonanDownUChild=(p,s)=>isOriginalKonanDownU(p)&&children.get(s)===p;
export function fireKonanDownU(p,s,a,target,tick){
 if(!readKonanDownUFire(p,s)||issued.has(s)||a?.id!=="konan"||a.actorSymbol!==561||a.slot!=="p2"||a.frame!==450||a.facing!==s.facing||!Number.isSafeInteger(tick)||!a.alive||target?.id!=="ichigo"||target.slot!=="p1"||!target.alive||![a.y,target.x].every(Number.isFinite))return null;
 const spec=p.attacker();if(!spec||spec.symbol!==282)return null;issued.add(s);
 return own(p,{id:"p2-konan-zh2-"+tick,symbol:282,birthTick:tick,frame:1,facing:s.facing,x:target.x,y:a.y+spec.yOffset,vecX:0,vecY:0,isApplyG:false,hit:false});
}
export function stepKonanDownUChild(p,s,{worldRan=true,animation=false}={}){
 if(!ownsKonanDownUChild(p,s))return null;if(!worldRan)return s;
 const frame=s.frame+Number(animation);if(frame>=p.attacker().removeFrame)return null;
 return frame===s.frame?s:own(p,{...s,frame});
}
export function sampleKonanDownUChild(p,s,target,body,{animation=false}={}){
 if(!ownsKonanDownUChild(p,s)||s.hit||!animation||target?.id!=="ichigo"||target.slot!=="p1"||!target.alive||target.canBeHit===false||target.isAllowBeHit===false||target.hitGap>0||target.cachedBodyFrame!==target.frame)return null;
 const area=p.attackerArea(s.frame,s.x,s.y,s.facing),rect=area&&intersectStockBodies(area,body);if(!rect)return null;
 return ownSample(s,{hitVO,rect,sourceFrame:s.frame,detachedSymbol:282,ownerQiGain:70*.13});
}
function ownSample(s,fields){const h=F(fields);receipts.set(h,s);return h;}
export function hitKonanDownUChild(p,s,h){
 if(!ownsKonanDownUChild(p,s)||receipts.get(h)!==s||consumed.has(h)||s.hit)return null;
 consumed.add(h);return own(p,{...s,hit:true});
}
