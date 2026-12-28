// Original #541 neutral I and independent #327 projectile. No generic projectile fallback.
import {isOriginalChadNeutralBisha} from "./original-stock-chad.mjs";
import {hasChadGroundChainGrant} from "./stock-chad-first-j.mjs";
import {hasChadDownJGrant} from "./stock-chad-down-j.mjs";
import {isChadDashReceipt} from "./stock-ground-dash.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,casts=new WeakMap(),shots=new WeakMap(),fired=new WeakSet(),contacts=new WeakMap(),spent=new WeakSet();
const own=(map,p,s)=>{map.set(s,p);return F(s);},rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const hit=F({id:"bs",power:290,hitType:5,hitx:10,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
export const isChadNeutralBishaClock=(p,s)=>isOriginalChadNeutralBisha(p)&&casts.get(s)===p;
export const isChadNeutralBishaShot=(p,s)=>isOriginalChadNeutralBisha(p)&&shots.get(s)===p;
export function enterChadNeutralBisha(pack,a,input,{enabled=true,entry}={}){
 if(!enabled||!isOriginalChadNeutralBisha(pack)||a?.id!=="chad"||a.actorSymbol!==541||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<100||![1,-1].includes(a.facing)||input?.super!==true||input.up||input.down)return null;
 const ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasChadGroundChainGrant(a.candidateJ,"neutral-bisha"),down=a.active==="chad-down-j"&&a.chadDownJ?.frame===a.frame&&hasChadDownJGrant(entry?.chadDownJ,a.chadDownJ,"neutral-bisha"),dash=a.active==="dash"&&isChadDashReceipt(a.chadDash)&&a.chadDash.frame===a.frame&&a.frame>=33&&a.frame<44;
 if(!ordinary&&!chain&&!down&&!dash)return null;
 return own(casts,pack,{id:"chad",actorSymbol:541,x:a.x+(dash||chain||down||a.pose==="walk"?(a.vecX??0)*.5:0),y:a.y,facing:a.facing,qi:a.qi-100,frame:559,pose:"bisha",actionLabel:"必杀",actionState:12,vecX:0,casterOnly:false,bodyWarm:true,cues:F([]),shine:null,spawn:false});
}
export function stepChadNeutralBisha(pack,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isChadNeutralBishaClock(pack,s)||s.pose!=="bisha")throw TypeError("Original Chad I clock");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,cues:[],shine:null,spawn:false};
 if(animation)switch(++n.frame){
  case 562:n.casterOnly=true;break;
  case 572:n.cues.push(572);break;
  case 575:n.casterOnly=false;break;
  case 578:n.cues.push(578);n.shine=F([1818876,0xffffff]);n.spawn=true;break;
  case 594:n.actionState=40;break;
  case 603:Object.assign(n,{frame:1,pose:"idle",actionState:0,actionLabel:"站立"});break;
 }
 n.cues=F(n.cues);return own(casts,pack,n);
}
export function spawnChadNeutralBisha(pack,s){
 if(!isChadNeutralBishaClock(pack,s)||s.frame!==578||!s.spawn||fired.has(s))return null;
 fired.add(s);return own(shots,pack,{frame:1,x:s.x+32.3*s.facing-.5,y:s.y-35.45,facing:s.facing,hp:500,hits:1,vx:30*s.facing,age:0,phase:"flight"});
}
export function stepChadNeutralProjectile(pack,s,{animation=false,worldRan=true,paused=false,speedPlus=.5}={}){
 if(!isChadNeutralBishaShot(pack,s))throw TypeError("Original Chad projectile");
 if(paused||!worldRan||s.phase==="done")return s;
 const n={...s,age:s.age+1};
 if(s.phase==="flight"){
  n.x+=s.vx*speedPlus;n.vx=Math.sign(s.vx)*Math.max(15,Math.abs(s.vx)-.3);
  if(animation)n.frame=s.frame===5?1:s.frame+1;
  if(n.age>=180)n.phase="done";
 }else if(animation){if(++n.frame>=13)n.phase="done";}
 return own(shots,pack,n);
}
export function sampleChadNeutralProjectile(pack,s,targetBody){
 if(!isChadNeutralBishaShot(pack,s)||s.phase!=="flight"||s.hits!==1||spent.has(s))return null;
 const r=stockSecondJIntersection(rect(pack.projectileArea(s.x,s.y,s.facing)),rect(targetBody));
 if(!r)return null;const c=F({frame:s.frame,rect:r,hitVO:hit});contacts.set(c,s);return c;
}
export function hitChadNeutralProjectile(pack,s,c){
 if(!isChadNeutralBishaShot(pack,s)||contacts.get(c)!==s||spent.has(s))return null;
 spent.add(s);return own(shots,pack,{...s,phase:"hit",frame:7,hits:0,vx:0,hp:0});
}
export function ownsChadNeutralProjectileContact(pack,s,c,targetBody){
 if(!isChadNeutralBishaShot(pack,s)||contacts.get(c)!==s||c.hitVO!==hit)return false;
 const r=stockSecondJIntersection(rect(pack.projectileArea(s.x,s.y,s.facing)),rect(targetBody));return !!r&&["x","y","width","height"].every(k=>Math.abs(c.rect[k]-r[k])<1e-8);
}
