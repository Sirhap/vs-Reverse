// Bullet.as renders motion on world callbacks but advances #318 on animation callbacks.
import {isOriginalNarutoGroundU as live} from "./original-naruto-ground-u.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const shots=new WeakMap(),spawned=new WeakSet(),actions=new WeakMap(),f=Object.freeze;
export const isArcadeNarutoGroundShot=s=>shots.has(s)&&live(shots.get(s));
function shot(p,v){v=f(v);shots.set(v,p);return v;}
export function narutoUAction(pack,a,frame){
 if(!live(pack)||frame<401||frame>425||!Number.isInteger(frame))return null;
 const v=f({...a,active:"naruto-u",pose:"naruto-u",actionLabel:"招1",actionState:frame>=420?40:11,frame,vecX:0,vecY:0,cachedBodyFrame:frame,swingFrame:null,attackEvent:null});
 actions.set(v,pack);return v;
}
export function spawnNarutoGroundShot(pack,a){
 if(actions.get(a)!==pack||!live(pack)||a.frame!==408||spawned.has(a))return null;
 const pos=pack.spawn(a.x,a.y,a.facing);if(!pos)return null;spawned.add(a);
 return shot(pack,{...pos,facing:a.facing,vecX:a.facing*15,frame:1,left:3,hold:30,phase:"flight"});
}
export function advanceNarutoGroundShot(pack,s,animation,stage,{speedPlus=.5}={}){
 if(!live(pack)||shots.get(s)!==pack)return null;
 let {frame,x,hold}=s;
 if(s.phase==="flight"){
  x+=s.vecX*speedPlus;
  if(--hold<=0||x>stage.right+20||x<stage.left-20||s.y>stage.bottom+20)return null;
 }
 if(animation){frame++;if(frame===9)frame=3;if(frame===15)return null;}
 return shot(pack,{...s,frame,x,hold});
}
export function sampleNarutoGroundShot(pack,s,body){
 if(!live(pack)||shots.get(s)!==pack||s.phase!=="flight")return null;
 const contact=stockSecondJIntersection(pack.bulletArea(s.x,s.y,s.facing),body);if(!contact)return null;
 const left=s.left-1;
 return f({contact,updated:shot(pack,{...s,left,vecX:s.facing*3,frame:left?s.frame:10,phase:left?"flight":"hit"})});
}
