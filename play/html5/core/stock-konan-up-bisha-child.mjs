// #397 sbsmc is a separate FighterAttacker. Original followTargetX/Y
// tracks the current opponent on every world poll; its source markers are
// independent of the caster, and sbs remains available after each real gap.
import {isOriginalKonanUpperBisha} from "./original-stock-konan.mjs";
import {ownsKonanBisha} from "./stock-konan-bisha.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,owners=new WeakMap(),issued=new WeakSet(),receipts=new WeakMap(),consumed=new WeakSet();
const own=(p,s)=>(owners.set(s,p),F(s));
const marks=F({
 sbs:F({id:"sbs",power:10,hitType:2,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false}),
 sbs1:F({id:"sbs1",power:150,hitType:6,hitx:0,hity:0,hurtTime:0,hurtType:1,isBreakDef:false})
});
export const ownsKonanUpperBishaChild=(p,s)=>isOriginalKonanUpperBisha(p)&&owners.get(s)===p;
const targetOk=a=>a?.id==="ichigo"&&a.slot==="p1"&&a.alive&&[a.x,a.y].every(Number.isFinite);
export function fireKonanUpperBisha(e,a,b,c){
 const p=e.konanUpperBisha,s=a.konanBisha;
 if(!c.animation||!Number.isSafeInteger(c.tick)||!ownsKonanBisha(e,a)||s.kind!=="upper"||a.frame!==684||issued.has(s)||!targetOk(b)||p.attacker()?.symbol!==397)return null;
 issued.add(s);
 return own(p,{id:"p2-konan-sbsmc-"+c.tick,symbol:397,birthTick:c.tick,frame:1,facing:a.facing,x:b.x,y:b.y,vecX:0,vecY:0,isApplyG:false,finalHit:false});
}
export function stepKonanUpperBishaChild(p,s,b,{worldRan=true,animation=false}={}){
 if(!ownsKonanUpperBishaChild(p,s))return null;if(!worldRan)return s;
 const frame=s.frame+Number(animation);if(frame>=p.attacker().removeFrame){owners.delete(s);return null;}
 const next={...s,frame,...(targetOk(b)?{x:b.x,y:b.y}:{})};if(frame===s.frame&&next.x===s.x&&next.y===s.y)return s;
 owners.delete(s);return own(p,next);
}
export function followKonanUpperBishaChild(p,s,b){
 if(!ownsKonanUpperBishaChild(p,s)||!targetOk(b)||s.x===b.x&&s.y===b.y)return s;
 owners.delete(s);return own(p,{...s,x:b.x,y:b.y});
}
export function sampleKonanUpperBishaChild(p,s,b,body,{animation=false}={}){
 if(!ownsKonanUpperBishaChild(p,s)||!animation||!targetOk(b)||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||b.cachedBodyFrame!==b.frame)return null;
 const id=p.attacker().rows[s.frame]?.hitId,hitVO=marks[id];if(!hitVO||id==="sbs1"&&s.finalHit)return null;
 const area=p.attackerArea(s.frame,s.x,s.y,s.facing),rect=area&&intersectStockBodies(area,body);if(!rect||b.hp<=hitVO.power)return null;
 const h=F({hitVO,rect,sourceFrame:s.frame,detachedSymbol:397,ownerQiGain:hitVO.power*.13,konanUpperBisha:true});receipts.set(h,s);return h;
}
export function hitKonanUpperBishaChild(p,s,h){
 if(!ownsKonanUpperBishaChild(p,s)||receipts.get(h)!==s||consumed.has(h))return null;
 consumed.add(h);if(h.hitVO!==marks.sbs1)return s;owners.delete(s);return own(p,{...s,finalHit:true});
}
