import {hasSasukeGroundDashBishaGrant} from "./stock-ground-dash.mjs";
// #548: the non-damaging detector runs on the world clock, after old motion
// and before the root animation callback. Only its destination has a HitVO.
import {isOriginalSasukeGroundBisha} from "./original-stock-sasuke-ground-bisha.mjs";
import {readSasukeFirstJGeometry} from "./stock-sasuke-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owner=new WeakMap(),own=(p,s)=>{owner.set(s,p);return F(s);},corners=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export const isSasukeGroundBishaClock=(p,s)=>isOriginalSasukeGroundBisha(p)&&owner.get(s)===p;
const bs=F({id:"bs",power:300,hitType:9,hitx:15,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
export function enterSasukeGroundBisha(pack,a,input,{enabled=true,chain}={}){
 if(!enabled||!isOriginalSasukeGroundBisha(pack)||a?.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||
  !a.alive||!a.grounded||a.inAir||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<100||![1,-1].includes(a.facing)||
  !input?.super||input.up||input.down)return null;
 const ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
 const grant=a.active==="candidate-j"&&a.frame===chain?.frame&&a.actionState===10&&readSasukeFirstJGeometry(chain)&&
  (chain.actionLabel==="砍1"&&a.frame>=169&&a.frame<175||chain.actionLabel==="砍3"&&a.frame>=233&&a.frame<240);
 if(!ordinary&&!grant&&!hasSasukeGroundDashBishaGrant(a))return null;
 return own(pack,{x:a.x,y:a.y,facing:a.facing,qi:a.qi-100,pose:"bisha",actionState:12,actionLabel:"必杀",frame:538,
  casterOnly:false,checker:false,steel:false,shadow:false,vecX:0,dampingX:0,bodyWarm:false,cues:F([]),branch:false,shine:null});
}
export function stepSasukeGroundBisha(pack,s,{animation=false,worldRan=true,paused=false,x=s?.x,speedPlus=.5,targetBody=null}={}){
 if(!isOriginalSasukeGroundBisha(pack)||owner.get(s)!==pack||s.pose!=="bisha")throw TypeError("Expected live Sasuke ground I");
 if(paused||!worldRan&&!s.casterOnly)return s;
 if(!Number.isFinite(x)||!Number.isFinite(speedPlus)||speedPlus<=0)throw TypeError("Invalid native motion");
 const sound=[],n={...s,cues:sound,shine:null,branch:false};
 if(!s.casterOnly){
  n.x=x+s.vecX*speedPlus;n.vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5);
  if(s.checker&&stockSecondJIntersection(corners(pack.area(s.frame,n.x,n.y,n.facing,"bs10atm")),corners(targetBody))){
   Object.assign(n,{frame:575,actionLabel:"必杀2",vecX:0,dampingX:2.4,checker:false,shadow:false,branch:true,bodyWarm:false});sound.push(285);
  }
 }
 if(animation){
  const f=++n.frame;n.bodyWarm=f<=540||f>=559;
  if(f===541){n.casterOnly=true;sound.push(8);}
  if(f===558)Object.assign(n,{casterOnly:false,checker:true,steel:true,shadow:true,vecX:24*n.facing,dampingX:0});
  if(f===571)n.steel=false;
  if(f===577)Object.assign(n,{steel:false,shadow:false,shine:648163});
  if(f===578)sound.push(288);
  if(f===589)n.actionState=40;
  if(f===574||f===600)Object.assign(n,{frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,checker:false,steel:false,shadow:false,bodyWarm:false});
 }
 n.cues=F(sound);return own(pack,n);
}
export function sampleSasukeGroundBishaHit(pack,s,targetBody){
 if(!isOriginalSasukeGroundBisha(pack)||owner.get(s)!==pack||s.actionLabel!=="必杀2"||s.casterOnly||!s.bodyWarm)return null;
 const rect=stockSecondJIntersection(corners(pack.area(s.frame,s.x,s.y,s.facing,"bsatm")),corners(targetBody));
 return rect?F({hitVO:bs,sourceFrame:s.frame,rect}):null;
}
