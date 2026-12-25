// Original 招2 / #362. Timeout is an authored mobile, still attacking
// state; only doHit disables contact and motion. Source Bullet.as removes
// at F19 (total 20 minus one), never at the beginning of the fade.
import {isOriginalNarutoDownU} from "./original-naruto-down-u.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {isOwnedUryuuFirstArrow,hitUryuuFirstArrowByDownShot} from "./stock-uryuu-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const shots=new WeakMap(),spawned=new WeakSet(),clashes=new WeakMap(),f=Object.freeze;
const seal=(p,v)=>{v=f(v);shots.set(v,p);return v;};
export const isArcadeNarutoDownShot=s=>isOriginalNarutoDownU(shots.get(s));
export const isNarutoDownShotActive=s=>isArcadeNarutoDownShot(s)&&["flight","timeout"].includes(s.phase);
export function canEnterNarutoDownU(a,input,enabled){
 return !!(enabled&&a.alive&&a.grounded&&!a.inAir&&input.down&&input.skill&&!input.up&&!input.attack&&!input.jump&&!input.left&&!input.right&&!input.super&&!input.assist&&
   (a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||
    a.active==="naruto-u"&&a.frame>=411&&a.frame<420||
    a.active==="naruto-j-chain"&&a.actionLabel==="砍3"&&a.actionGrants?.zhao2==="招2"&&a.frame>=178&&a.frame<=184));
}
export function advanceNarutoDownU(pack,a,{enter=false,animation=false}={}){
 if(!isOriginalNarutoDownU(pack))throw Error("Signed Naruto S+U source required");
 let v={...a,downUCue:false,downUFire:false};
 if(enter)v={...v,active:"naruto-down-u",pose:"naruto-down-u",frame:430,actionState:11,actionLabel:"招2",actionGrants:f({}),vecX:0,vecY:0,dampingX:0,dampingY:0};
 if(!animation)return v;
 const frame=v.frame+1;
 if(frame===461)return {...v,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,dampingY:0};
 return {...v,frame,qi:Math.min(300,v.qi+(frame===431?10:0)),actionState:frame>=455?40:11,downUCue:frame===438,downUFire:frame===445};
}
export function spawnNarutoDownShot(pack,a,mission){
 if(!isOriginalNarutoDownU(pack)||!isArcadeNarutoPlayer(a,mission)||a.active!=="naruto-down-u"||a.frame!==445||!a.downUFire||spawned.has(a))return null;
 const pos=pack.spawn(a.x,a.y,a.facing);if(!pos)return null;
 spawned.add(a);return seal(pack,{...pos,facing:a.facing,frame:1,left:5,hold:45,hp:200,hpMax:200,vecX:10*a.facing,phase:"flight"});
}
export function advanceNarutoDownShot(pack,s,animation,stage,{speedPlus=.5}={}){
 if(!isOriginalNarutoDownU(pack)||shots.get(s)!==pack)return null;
 let {frame,x,hold,phase}=s;
 if(phase!=="hit"){
  x+=s.vecX*speedPlus;
  if(phase==="flight"&&--hold<=0){phase="timeout";frame=9;}
  if(x>stage.right+20||x<stage.left-20||s.y>stage.bottom+20)return null;
 }
 if(animation){frame++;if(frame===4)frame=1;if(frame===19)return null;}
 return seal(pack,{...s,frame,x,hold,phase});
}
export function sampleNarutoDownShot(pack,s,body){
 if(!isOriginalNarutoDownU(pack)||shots.get(s)!==pack||!isNarutoDownShotActive(s))return null;
 const contact=stockSecondJIntersection(pack.bulletArea(s.x,s.y,s.facing),body);if(!contact)return null;
 const left=s.left-1;
 return f({contact,updated:seal(pack,{...s,left,vecX:s.facing*5,phase:left?s.phase:"hit",frame:left?s.frame:10})});
}


// Source Bullet pair: both current HitVOs are sampled before either beHit;
// hit(Bullet) adjusts hitSpeed and returns without spending hits or owner Qi.
// F10/F5 fading bodies remain actual opposing targets until removal.
export function clashNarutoDownShotWithUryuuArrow(pack,shot,arrowPack,arrow){
 if(!isOriginalNarutoDownU(pack)||shots.get(shot)!==pack||!isOwnedUryuuFirstArrow(arrowPack,arrow))return null;
 const a=pack.bulletArea(shot.x,shot.y,shot.facing),b=arrowPack.bulletArea(arrow.x,arrow.y,arrow.facing);
 const contact=a&&b&&stockSecondJIntersection(a,{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});
 const downActive=isNarutoDownShotActive(shot),otherActive=arrow.phase==="flight";
 if(!contact||!downActive&&!otherActive)return null;
 const hp=shot.hp-(otherActive?arrow.hpMax:0),first=hp<=0&&downActive,updated=seal(pack,{...shot,hp,vecX:downActive?5*shot.facing:shot.vecX,...(first?{phase:"hit",frame:10}:{})});
 const nextArrow=downActive?hitUryuuFirstArrowByDownShot(arrowPack,arrow):arrow;
 if(!nextArrow)return null;const receipt=f({shot:updated,arrow:nextArrow,contact});clashes.set(receipt,{oldArrow:arrow,arrow:nextArrow});return receipt;
}
export function claimNarutoDownArrowClash(receipt,oldArrow,arrow){const v=clashes.get(receipt);if(!v||v.oldArrow!==oldArrow||v.arrow!==arrow)return false;clashes.delete(receipt);return true;}
