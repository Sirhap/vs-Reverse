// Original Karin #425 S+I with two source detached attackers; F873 checks
// current hurtHit.id cbs1, never a guarded or absent first contact.
import {isOriginalKarinSuperBisha} from "./original-stock-karin.mjs";
import {hasKarinDefenseGrant} from "./stock-karin-defense.mjs";
import {hasKarinChainGrant} from "./stock-karin-first-j.mjs";
import {hasKarinUpperFreeGrant} from "./stock-karin-upper-bisha.mjs";
import {isKarinGroundDashReceipt} from "./stock-ground-dash.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,clocks=new WeakMap(),children=new WeakMap(),issued1=new WeakSet(),issued2=new WeakSet(),samples=new WeakMap(),confirmed=new WeakMap(),own=(m,p,s)=>(m.set(s,p),F(s));
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef=false)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef,isBisha:true});
const first=vo("cbs1",50,5,0,0,2000,0),middle=vo("cbs2",50,6,0,0,2000,0),last=vo("cbs",350,7,20,-10,0,1,true);
export const isKarinSuperBishaClock=(p,s)=>isOriginalKarinSuperBisha(p)&&clocks.get(s)===p;
export function enterKarinSuperBisha(p,a,i,{enabled=true,entry,speedPlus=.5}={}){
 if(!enabled||!isOriginalKarinSuperBisha(p)||a?.id!=="karin"||a.actorSymbol!==425||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<300||![1,-1].includes(a.facing)||i?.super!==true||i.down!==true||i.up)return null;
 const ordinary=a.active==="move"&&a.actionState===0&&a.pose==="idle",chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasKarinChainGrant(a.candidateJ,"super-bisha"),dash=a.active==="dash"&&isKarinGroundDashReceipt(a.karinDash)&&a.frame>=25&&a.frame<32,
  heal=a.active==="karin-upper-bisha"&&a.karinUpperBisha?.frame===a.frame&&hasKarinUpperFreeGrant(entry?.karinUpperBisha,a.karinUpperBisha);
 if(!ordinary&&!chain&&!dash&&!heal&&!hasKarinDefenseGrant(a))return null;
 return own(clocks,p,{id:"karin",actorSymbol:425,x:a.x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,qi:a.qi-300,frame:804,pose:"bisha",phase:"cast",actionLabel:"超必杀",actionState:13,vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,bodyWarm:!!p.bodyArea(804,a.x,a.y,a.facing),fire:0,cues:F([]),shine:null,followed:false,castId:F({})});
}
export function confirmKarinSuperHit(p,s,h,actual){
 if(!isKarinSuperBishaClock(p,s)||s.phase!=="cast"||!h||samples.get(h)?.p!==p||samples.get(h)?.castId!==s.castId||h.hitVO!==first||actual?.kind!=="hit"||actual.id!=="cbs1"||actual.target!=="p1"||actual.detachedSymbol!==309)return null;
 const token=F({id:"cbs1",target:"p1"});confirmed.set(token,{p,castId:s.castId});return token;
}
export function stepKarinSuperBisha(p,s,{animation=false,worldRan=true,paused=false,x=s?.x,y=s?.y,confirmation=null,targetHurtId=null}={}){
 if(!isKarinSuperBishaClock(p,s)||s.phase!=="cast")throw TypeError("Original Karin super clock");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,x,y,cues:F([]),shine:null,fire:0};
 if(animation){
  ++n.frame;if(n.frame===806)n.casterOnly=true;if(n.frame===864)n.casterOnly=false;
  if(n.frame===814||n.frame===866)n.cues=F([n.frame]);
  if(n.frame===866)Object.assign(n,{shine:16777215,fire:1});
  if(n.frame===873&&confirmed.get(confirmation)?.p===p&&confirmed.get(confirmation)?.castId===s.castId&&targetHurtId==="cbs1")Object.assign(n,{frame:884,actionLabel:"超必杀2",followed:true});
  if(n.frame===897){n.fire=2;n.cues=F([897,8971]);}
  if(n.frame===882||n.frame===949)Object.assign(n,{frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立"});
  n.bodyWarm=n.frame===1||!!p.bodyArea(n.frame,x,y,n.facing);
 }
 return own(clocks,p,n);
}
export function spawnKarinSuperAttacker(p,s,a,target,tick){
 if(!isKarinSuperBishaClock(p,s)||!s.fire||a?.slot!=="p2"||a.actorSymbol!==425||a.frame!==s.frame||!target?.alive||![target.x,a.x,a.y,tick].every(Number.isFinite))return null;
 const issued=s.fire===1?issued1:issued2;if(issued.has(s))return null;
 const place=s.fire===1?p.attackerPlacement(s.frame):p.attacker2Placement(s.frame);if(!place||place[0]!== (s.fire===1?309:377))return null;issued.add(s);
 const mat=place[1],x=s.fire===1?target.x:a.x+mat[4]/20*s.facing-.85,y=a.y+mat[5]/20-22.2;
 return own(children,p,{id:"karin-super-"+s.fire+"-"+tick,symbol:place[0],sourceFrame:s.frame,owner:"p2",facing:s.facing,x,y,frame:1,childTick:0,vecX:0,checking:false,stopped:false,applyG:false,cue:null,castId:s.castId});
}
export function advanceKarinSuperAttacker(p,s,{worldRan=true,animation=false,target,body,speedPlus=.5}={}){
 if(!isOriginalKarinSuperBisha(p)||children.get(s)!==p)return null;if(!worldRan)return s;
 if(s.symbol===309){if(!animation)return s;return s.frame+1===6?null:own(children,p,{...s,frame:s.frame+1});}
 const n={...s,x:s.x+s.vecX*speedPlus,cue:null};
 // renderCheckTargetHit can take the real target checker before advancing animation.
 if(n.checking&&n.frame>=2&&n.frame<=4&&target&&body){
  const box=p.attacker2Area(n.frame,"hitmc",n.x,n.y,n.facing);
  if(box&&intersectStockBodies(box,body)){Object.assign(n,{frame:5,vecX:0,x:target.x,checking:false,stopped:false});return own(children,p,n);}
 }
 if(animation){
  n.childTick++;
  if(!n.stopped){++n.frame;if(n.frame===2){n.vecX=25*n.facing;n.checking=true;}if(n.frame===4)n.stopped=true;if(n.frame===24)n.cue=37724;if(n.frame===50)return null;}
 }
 return own(children,p,n);
}
export function sampleKarinSuperAttacker(p,s,target,body,{animation=false}={}){
 if(!isOriginalKarinSuperBisha(p)||children.get(s)!==p||!animation||!target?.alive||target.slot!=="p1"||target.id!=="ichigo"||target.cachedBodyFrame!==target.frame||target.hitGap>0||target.canBeHit===false||target.isAllowBeHit===false)return null;
 const hitVO=s.symbol===309?first:s.frame>=5&&s.frame<=6?middle:s.frame>=25&&s.frame<=27?last:null;
 const area=hitVO&&(s.symbol===309?p.attackerArea(s.frame,s.x,s.y,s.facing):p.attacker2Area(s.frame,hitVO===middle?"cbs2atm":"cbsatm",s.x,s.y,s.facing)),rect=area&&intersectStockBodies(area,body);
 if(!rect)return null;const h=F({hitVO,rect,sourceFrame:s.sourceFrame,detachedSymbol:s.symbol,karinAttacker:s});samples.set(h,{p,castId:s.castId});return h;
}
