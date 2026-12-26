import {isOriginalWhite2Assist} from "./original-stock-white2-assist.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit,applyStockGuardContact,stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,owned=new WeakMap(),used=new WeakSet();
export const WHITE2_ASSIST_HITS=F({
 atm1:F({id:"atm1",power:30,hitType:1,hitx:10,hity:-10,hurtTime:500,hurtType:0,isBreakDef:false}),
 atm2:F({id:"atm2",power:10,hitType:1,hitx:5,hity:-5,hurtTime:500,hurtType:0,isBreakDef:false}),
 atm3:F({id:"atm3",power:50,hitType:5,hitx:10,hity:10,hurtTime:0,hurtType:1,isBreakDef:true}),
});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="hurt"||v.active==="white2-assist-hurt"||v.active==="white2-guard-break")return readNarutoSecondJTargetBody(v.frame);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 return null;
}
// The second strike follows a victim launched by this actual source's first strike.
function sourceTarget(v,pack,y){
 return v.grounded&&v.y===y||v.active==="white2-assist-hurt"&&owned.get(v.white2Contact)?.pack===pack&&v.white2Contact.hitVO===WHITE2_ASSIST_HITS.atm1;
}
export function sampleTrainingWhite2Contact(pack,a,v,{animation,stage}={}){
 if(!isOriginalWhite2Assist(pack)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="white2-assist"||a.cinematic||!a.isAttacking||
  ![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||
  !sourceTarget(v,pack,stage.playerBottom)||!Number.isFinite(v.hp)||v.hp<=0)return null;
 const mark=pack.marker(a.frame),h=WHITE2_ASSIST_HITS[mark?.id];if(!h||v.hp<=h.power)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(mark,{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));if(!rect)return null;
 const heavy=[3,5,6].includes(h.hitType),down=h.hurtType===1,cost=h.isBreakDef?90:Math.min(50,Math.trunc(h.power/5)),chip=h.power*.05,extra=h.power*.1,base={attacker:"white2-assist",target:"p2",id:h.id,hitVO:h,hitType:h.hitType,sourceFrame:a.frame,hpBefore:v.hp,hitRect:F(rect),
  hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),facing:a.direct,ownerQiDelta:h.power*.15,targetQiDelta:h.power*.08};
 let c;
 if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct})){
  if(!Number.isFinite(v.energy)||v.energy<0)return null;
  const broken=v.energy<cost,vectorX=(broken?Math.min(10,Math.max(5,h.hitx)):h.hitx)*a.direct;
  c=F({...base,kind:broken?"break":"block",hpAfter:v.hp-chip-(broken?extra:0),chip,extraChip:broken?extra:0,
   energyBefore:v.energy,energyAfter:Math.max(0,v.energy-cost),energyCost:cost,victimQiGain:h.power*.08,hitGap:broken?(down?10:4):(down?8:4),
   holdAnimation:broken?42:down?10:Math.min(10,Math.max(5,h.hurtTime/1000*60/5)),vectorX,dampingX:broken?.1:1,hurtVelocity:F({x:vectorX,y:0}),freeze:broken?30:heavy?24:3});
 }else c=F({...base,kind:"hit",hpAfter:v.hp-h.power,rawDamage:h.power,hurtVelocity:F({x:h.hitx*a.direct,y:h.hity<0?h.hity-6:h.hity}),freeze:heavy?24:3});
 owned.set(c,{pack,v});return c;
}
const valid=(c,v)=>owned.get(c)?.v===v&&isOriginalWhite2Assist(owned.get(c)?.pack);
export const isTrainingWhite2HeavyDownHit=(c,v)=>c?.kind==="hit"&&c.hitVO===WHITE2_ASSIST_HITS.atm3&&valid(c,v);
export function applyTrainingWhite2Guard(v,c){
 if(!valid(c,v)||used.has(c)||!["block","break"].includes(c.kind))return null;used.add(c);
 if(c.kind==="block")return applyStockGuardContact(v,c);
 return {...beginStockAssistOrdinaryVictim(v,c,{active:"white2-guard-break",hold:42,holdKey:"white2HurtHold"}),energy:c.energyAfter,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,v.qi+c.targetQiDelta),dampingY:0,defenseHit:c.hitVO,hitGap:c.hitGap};
}
export function stepWhite2GuardBreak(v,args){
 const n=stepStockAssistOrdinaryVictim(v,args,{holdKey:"white2HurtHold",resumeKey:"white2Resume"});
 if(!args.animation)return n;
 const e=stepStockGuardEnergyAnimation({...n,actionState:v.actionState});return {...n,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
}
