// Ordinary #505, attached role only. The public lane keeps aim, collision,
// freeze and HP. Its accepted receipt, not a drawn box, authorizes tu's branch.
import {enterJuggoDownU,stepJuggoDownU,isJuggoDownU,spawnJuggoAttacker,advanceJuggoAttacker,sampleJuggoAttacker,recordJuggoTuHurt,isJuggoTuFollow,bowJuggoAttacker,forceJuggoTuFollow} from "./stock-juggo-down-u.mjs";
import {isOriginalJuggoDownU} from "./original-stock-juggo.mjs";
import {beginSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {beginNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";
const F=Object.freeze,issued=new WeakMap();
const live=(p,a)=>a.active==="juggo-down-u"&&a.frame===a.juggoDownU?.frame&&isJuggoDownU(p,a.juggoDownU);
function mounted(a,s,c){
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 return {...a,...s,juggoDownU:s,juggoDirectionJ:null,juggoUpU:null,juggoU:null,candidateJ:null,
  active:"juggo-down-u",actorSymbol:505,qi:Math.min(300,a.qi+s.qiDelta),hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap,cachedBodyFrame:c.animation?s.frame:null};
}
export function downCast(e,a,i,c,x,clear){
 const p=e.juggoDownU;if(c.mode!==40||a.id!=="juggo"||a.slot!=="p2"||!isOriginalJuggoDownU(p))return;
 const prior=live(p,a)?a.juggoDownU:null,s=prior??enterJuggoDownU(p,{...a,actorSymbol:505},i,{enabled:c.actionEnabled!==false,x,speedPlus:c.speedPlus??.5});
 if(!s)return;
 const n=stepJuggoDownU(p,s,{...c,x:prior?x:s.x,vec2X:prior?a.vec2X??0:s.vec2X,damping2X:prior?a.damping2X??0:s.damping2X});
 const v=mounted(a,n,c);return n.pose==="idle"?clear({...v,juggoDownU:null}):v;
}
export function advanceAttackers(e,a,n,c,t,bodyOf){
 const p=e.juggoDownU;if(c.mode!==40||a.slot!=="p2"||!isOriginalJuggoDownU(p))return n;
 const src=n.juggoDownU,spawn=live(p,n)?spawnJuggoAttacker(p,src,n,t,c.tick):null;
 const old=[...(a.juggoAttackers??[]),...(spawn?[spawn]:[])],body=t?.alive&&t.cachedBodyFrame===t.frame?bodyOf(t):null;
 const options={...c,targetBody:body,ownerAvailable:n.id==="juggo"&&n.slot==="p2",targetHurt:t?.juggoTuHurt??null},list=[];
 for(const q of old){
  const next=advanceJuggoAttacker(p,q,options);if(!next)continue;list.push(next);
  if(next.symbol===213&&isJuggoTuFollow(p,next.rename)&&n.alive){
   const follow=forceJuggoTuFollow(p,next.rename,n);
   if(follow)n={...n,...follow,active:"juggo-down-u",juggoDownU:follow,candidateJ:null,juggoUpU:null,juggoDirectionJ:null,juggoU:null,cachedBodyFrame:null};
  }
  if(next.symbol===220&&next.rename==="bow"){
   // Newly added kuwu follows prior tu in the live native list. Do not
   // apply a second physical callback to a tu that has already advanced.
   const ix=list.findIndex(k=>k.symbol===213);
   if(ix>=0)list[ix]=bowJuggoAttacker(p,list[ix],next);
  }
 }
 return {...n,juggoAttackers:F(list)};
}
export function downProjectile(e,owner,t,world,bodyOf){
 const p=e.juggoDownU;if(world.mode!==40||!world.animation||!isOriginalJuggoDownU(p)||!owner.juggoAttackers?.length)return;
 for(const q of owner.juggoAttackers){
  const s=sampleJuggoAttacker(p,q,t,bodyOf(t),world);if(!s)continue;
  issued.set(world,s);return {hit:s,gain:s.hitVO.power*.13,state:{},symbol:505,facing:q.facing};
 }
}
export function downVictim(e,a,h,world){
 const s=issued.get(world),p=e.juggoDownU;if(!s||h.hitVO!==s.hitVO||s.detachedSymbol!==h.detachedSymbol||h.target!=="p1"||h.attacker!=="p2"||h.kind!=="hit")return;
 issued.delete(world);
 const v=h.hitVO.hurtType===1?beginNarutoZhao3Victim({...a,xzAirHurt:false},h):beginSasukeXzJ4Hurt(a,h);
 return {...v,juggoTuHurt:recordJuggoTuHurt(p,s,h),isAllowBeHit:false,qi:Math.min(300,a.qi+Math.min(20,h.hitVO.power*.08))};
}
export function clearDownHurt(pair){
 const t=pair.p1;if(t.juggoTuHurt==null)return pair;
 const receipt=[...(pair.contacts??[])].reverse().find(h=>h.target==="p1"&&["hit","steel"].includes(h.kind));
 if(t.active==="move"||receipt&&!(receipt.id==="zh2"&&receipt.detachedSymbol===213))return {...pair,p1:{...t,juggoTuHurt:null}};
 return pair;
}
