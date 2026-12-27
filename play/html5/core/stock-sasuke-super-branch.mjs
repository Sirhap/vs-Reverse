import {hasSasukeOwnGuardGrant} from "./stock-sasuke-own-guard.mjs";
import {hasSasukeGroundDashBishaGrant} from "./stock-ground-dash.mjs";
// #548 original S+I. A signed strike on this victim, and not a guarded
// overlap or a strike from another activation, is required by justHitToPlay.
import {isOriginalSasukeSuperEntry} from "./original-stock-sasuke-super-entry.mjs";
import {isOriginalSasukeSuperSuccess} from "./original-stock-sasuke-super-success.mjs";
import {isOriginalSasukeSuperHuo} from "./original-stock-sasuke-super-huo.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {hasSasukeJ2SuperGrant} from "./stock-sasuke-first-j.mjs";
const F=Object.freeze,clocks=new WeakMap(),shots=new WeakMap(),samples=new WeakMap(),credits=new WeakMap();
const spec=(id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef});
const vo={cbs1:spec("cbs1",100,9,10,-9,800,0,true),cbs2:spec("cbs2",30,1,1,-4,1000,0,false),cbs3:spec("cbs3",55,6,3,0,1000,0,false),cbs:spec("cbs",280,7,30,20,0,1,false)};
const valid=e=>isOriginalSasukeSuperEntry(e?.superEntry)&&isOriginalSasukeSuperSuccess(e?.superSuccess)&&isOriginalSasukeSuperHuo(e?.superHuo);
const put=(map,key,s)=>{map.set(s,key);return F(s);};
export const isSasukeSuperClock=(e,s)=>valid(e)&&clocks.get(s)?.entry===e;
export const isSasukeSuperFire=(e,s)=>valid(e)&&shots.get(s)?.entry===e;
export function enterSasukeSuper(e,a,input,enabled=true,{training=false}={}){
 if(!valid(e)||!enabled||a?.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||!a.alive||!a.grounded||a.inAir||
  ![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<300||![1,-1].includes(a.facing)||!input?.super||!input.down||input.up)return null;
 const idle=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),j=a.candidateJ;
 const grant=a.active==="candidate-j"&&a.actionState===10&&a.actionLabel==="砍2"&&hasSasukeJ2SuperGrant(j)&&a.frame===j.frame&&a.facing===j.facing;
 if(!idle&&!grant&&!hasSasukeGroundDashBishaGrant(a)&&!hasSasukeOwnGuardGrant(a))return null;
 return put(clocks,{entry:e,training:training===true},{frame:653,pose:"super",actionState:13,actionLabel:"超必杀",qi:a.qi-300,x:a.x,y:a.y,facing:a.facing,
  vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,gravityOn:true,superSteel:false,shadow:false,bodyWarm:false,shine:648163,fire:null,cues:F([])});
}
const decay=(v,d,rate)=>Math.sign(v)*Math.max(0,Math.abs(v)-d*rate/.5);
export function stepSasukeSuper(e,s,{animation=false,worldRan=true,paused=false,x=s?.x,y=s?.y,speedPlus=.5,target=null,hurtReceipt=null}={}){
 if(!isSasukeSuperClock(e,s)||s.pose!=="super")throw TypeError("Expected original #548 super clock");
 if(paused||!worldRan&&!s.casterOnly)return s;
 if(![x,y,speedPlus].every(Number.isFinite)||speedPlus<=0)throw TypeError("Invalid native motion");
 const key=clocks.get(s),n={...s,fire:null,cues:F([]),shine:null};
 if(!s.casterOnly){n.x=x+s.vecX*speedPlus;n.y=y+s.vecY*speedPlus;n.vecX=decay(s.vecX,s.dampingX,speedPlus);n.vecY=decay(s.vecY,s.dampingY,speedPlus);}
 if(animation){
  let f=++n.frame;
  if(f===654)n.casterOnly=true;
  if(f===666)Object.assign(n,{casterOnly:false,vecX:16*n.facing,vecY:0,dampingX:1.6,dampingY:0,superSteel:true});
  if(f===669||[691,700,709].includes(f))n.shine=648163;
  if(f===673)n.superSteel=false;
  if(f===676&&credits.get(hurtReceipt)?.key===key&&credits.get(hurtReceipt).slot===target?.slot&&target?.alive===true){f=n.frame=684;n.gravityOn=false;n.actionLabel="超必杀1";}
  if(f===688){
   if(!target||![target.x,target.y].every(Number.isFinite))throw TypeError("Current target required at F688");
   n.x=target.x-30*n.facing;n.y=target.y+30;n.facing=n.x<target.x?1:-1;
   Object.assign(n,{vecX:4*n.facing,vecY:-5.6,dampingX:.08,dampingY:.08,shadow:true});
  }
  if(f===732)n.shadow=false;
  if(f===739){
   Object.assign(n,{vecX:-16*n.facing,vecY:-20,dampingX:4,dampingY:4,shine:0xff0000});
   // FighterAttacker.init: mirror only _startX, then add unmirrored FighterMC.x/y.
   n.fire=put(shots,key,{frame:1,applyG:false,attacking:true,x:n.x-33/20*n.facing-11/20,y:n.y-238/20-454/20,facing:n.facing,removed:false});
  }
  n.cues=f<684?e.superEntry.soundsAt(f):e.superSuccess.soundsAt(f);
  n.bodyWarm=f>=667&&f<=683||f>=691&&f<=753;
  if(f===683||f===753)Object.assign(n,{frame:1,pose:"idle",actionState:0,actionLabel:"站立",casterOnly:false,gravityOn:true,superSteel:false,bodyWarm:false,shadow:false});
 }
 return put(clocks,key,n);
}
const edges=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function overlap(key,s,id,attack,target,slot){
 if(typeof slot!=="string")return null;const h=stockSecondJIntersection(edges(attack),edges(target));
 return h?put(samples,{key,slot},{sourceFrame:s.frame,hitVO:vo[id],rect:F(h)}):null;
}
export function sampleSasukeSuper(e,s,target,slot){
 if(!isSasukeSuperClock(e,s)||s.casterOnly)return null;
 const f=s.frame,id=f>=669&&f<=671?"cbs1":f>=725&&f<=726?"cbs3":"cbs2",src=f<684?e.superEntry:e.superSuccess;
 return overlap(clocks.get(s),s,id,src.area(f,s.x,s.y,s.facing,id+"atm"),target,slot);
}
export function acceptSasukeSuperHit(e,s,sample,live){
 const a=samples.get(sample);
 if(!isSasukeSuperClock(e,s)||!a||a.key!==clocks.get(s)||sample.hitVO!==vo.cbs1||s.frame!==sample.sourceFrame||live?.target!==a.slot||live.hitVO!==sample.hitVO||
  live.kind!=="hit"||live.sourceFrame!==s.frame||!Number.isFinite(live.hpBefore)||live.hpBefore<0||
  live.hpAfter!==Math.max(0,live.hpBefore-100)||(!a.key.training&&live.hpAfter<=0))return null;
 return put(credits,a,{id:"cbs1",frame:s.frame});
}
export function stepSasukeSuperFire(e,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isSasukeSuperFire(e,s)||s.removed)throw TypeError("Expected live original #401");
 if(paused||!worldRan||!animation)return s;
 const f=s.frame+1;return put(shots,shots.get(s),{...s,frame:f,attacking:f<14,removed:f>=34});
}
export function sampleSasukeSuperFire(e,s,target,slot){
 if(!isSasukeSuperFire(e,s)||s.removed||!s.attacking)return null;
 return overlap(shots.get(s),s,"cbs",e.superHuo.area(s.frame,s.x,s.y,s.facing),target,slot);
}
