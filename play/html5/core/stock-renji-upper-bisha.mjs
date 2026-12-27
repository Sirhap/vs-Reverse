// F603 #696 upper bisha. Only the detached #359 owns sbs1/sbs;
// its collision anchors track target position, while its visual position
// follows BaseGameSprite.render's pre-update display write.
import {hasRenjiDashBishaGrant} from "./stock-renji-air-dash.mjs";
import {isOriginalRenjiUpperBisha} from "./original-stock-renji.mjs";
import {hasRenjiDirectionUpperBishaGrant} from "./stock-renji-direction-j.mjs";
import {hasRenjiDownUUpperBishaGrant} from "./stock-renji-down-u.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakSet(),shots=new WeakSet(),own=(bank,s)=>{bank.add(s);return F(s);},none=F([]);
const first=F({id:"sbs1",power:30,hitType:1,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true});
const second=F({id:"sbs",power:100,hitType:6,hitx:3,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
export function enterRenjiUpperBisha(pack,a,input,{enabled=true,constrainedX=a?.x,animation=false}={}){
 if(!isOriginalRenjiUpperBisha(pack)||!enabled||a?.id!=="renji"||a.actorSymbol!=null&&a.actorSymbol!==696||a.alive!==true||
  a.grounded!==true||a.inAir===true||a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,a.qi,constrainedX].every(Number.isFinite)||
  a.qi<100||a.qi>300||input?.super!==true||!input.up||input.down)return null;
 const stand=a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.vecX===0;
 const walk=a.active==="move"&&a.pose==="walk"&&a.frame>=10&&a.frame<27&&a.vecX===8*a.facing;
 const j=a.active==="renji-direction-j"&&hasRenjiDirectionUpperBishaGrant(a.renjiDirectionJ)&&a.frame===a.renjiDirectionJ.frame&&a.facing===a.renjiDirectionJ.facing;
 const u=a.active==="renji-down-u"&&hasRenjiDownUUpperBishaGrant(a.renjiDownU)&&a.frame===a.renjiDownU.frame&&a.facing===a.renjiDownU.facing;
 const dash=hasRenjiDashBishaGrant(a);if(!dash&&!stand&&!walk&&!j&&!u)return null;
 return own(live,{id:"renji",actorSymbol:696,phase:"bisha",pose:"attack",actionState:12,actionLabel:"上必杀",
  x:constrainedX+a.vecX/2,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,frame:603+Number(animation),
  qiDelta:-100,from:dash?"dash":j?"up-j":u?"down-u":walk?"walk":"stand",casterOnly:false,cueFrame:null,cutInStart:false,cutInEnd:false,spawn:false,shine:null});
}
export function stepRenjiUpperBisha(pack,s,{worldRan=true,animation=false,constrainedX=s.x,paused=false}={}){
 if(!isOriginalRenjiUpperBisha(pack)||!live.has(s)||!Number.isFinite(constrainedX))throw TypeError("Expected live Renji upper bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const frame=s.frame+Number(animation);
 if(frame===692)return F({...s,x:constrainedX,phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,qiDelta:0,cueFrame:null,cutInStart:false,cutInEnd:false,casterOnly:false,spawn:false,shine:null});
 return own(live,{...s,x:s.casterOnly?s.x:constrainedX,frame,actionState:frame>=665?40:12,casterOnly:frame>=607&&frame<636,qiDelta:0,
  cueFrame:animation&&frame===613?613:null,cutInStart:animation&&frame===607,cutInEnd:animation&&frame===636,spawn:animation&&frame===637,
  shine:animation&&frame===638?16298224:null});
}
export function stepRenjiUpperBishaAttackers(pack,prior,actor,target,{animation=false,outerTick,worldRan=true}={}){
 if(!isOriginalRenjiUpperBisha(pack)||!Number.isInteger(outerTick))return none;
 const bank=(prior.renjiUpperBishaShots??[]).filter(s=>shots.has(s));
 if(!worldRan)return F(bank);
 if(animation&&live.has(actor.renjiBisha)&&actor.renjiBisha.spawn&&actor.frame===637&&prior.frame!==637&&target?.alive===true)
  // Original local mc y -20.8 and FighterMC y -23.45; StartY changes
  // follow target's Y, not the first owner's displayed Y in init().
  bank.push(own(shots,{symbol:359,frame:1,x:actor.x-.5,y:actor.y-44.25,facing:actor.facing,applyG:false,born:F({})}));
 return F(bank.map(s=>{
  const frame=s.frame+Number(animation),born={...s.born};
  for(const d of pack.bladeDepths(frame))if(born[d]===undefined)born[d]=outerTick;
  return own(shots,{...s,frame,renderX:s.x,renderY:s.y,x:target.alive?target.x:s.x,y:target.alive?target.y-30:s.y,born:F(born)});
 }).filter(s=>s.frame<40));
}
export const readRenjiUpperBladeTicks=(s,outerTick)=>shots.has(s)&&Number.isInteger(outerTick)?Object.fromEntries(Object.entries(s.born).map(([depth,t])=>[depth,Math.max(0,outerTick-t)])):null;
const rect=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleRenjiUpperBishaAttacker(pack,s,target,body,{animation}={}){
 if(!animation||!isOriginalRenjiUpperBisha(pack)||!shots.has(s)||target?.id!=="ichigo"||!target.alive||target.canBeHit===false||target.isAllowBeHit===false||(target.hitGap??0)!==0||!body)return null;
 const b=pack.detachedAttackArea(s.frame,s.x,s.y,s.facing),overlap=b&&stockSecondJIntersection(rect(b),rect(body));
 return overlap?F({hitVO:s.frame>=38?second:first,rect:overlap,sourceFrame:s.frame,detachedSymbol:359}):null;
}
