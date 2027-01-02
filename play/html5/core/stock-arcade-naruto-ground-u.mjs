// Bullet.as renders motion on world callbacks but advances #318 on animation callbacks.
import {isOriginalNarutoGroundU as live} from "./original-naruto-ground-u.mjs";
import {isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {STOCK_WALK_PROFILES,STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const shots=new WeakMap(),spawned=new WeakSet(),actions=new WeakMap(),f=Object.freeze;
const cpuRequests=new WeakMap(),cpuOwners=new WeakMap();
export const isStockArcadeCpuNarutoGroundUScope=(m,map,pack)=>isStockArcadeNarutoFirstStage(m)&&m.attackRate===1&&m.hpRate===1&&isVerifiedOriginalMode40MuyecunPack(map)&&live(pack);
// Original GameLogic.fixGameSpritePosition clamps the stage before the
// source's old motion is paid; renderX is captured before later body push.
// Restrict this slice to the signed ordinary Ichigo main-floor stage wall,
// not an arbitrary flagged actor or an unverified camera edge.
export function readNarutoGroundUStageWall(a,map){
 if(!isVerifiedOriginalMode40MuyecunPack(map)||a?.id!=="ichigo"||a.slot!=="p1"||(a.actorSymbol!=null&&a.actorSymbol!==642)||a.isTouchSide!==true||
   !a.alive||!a.grounded||a.inAir||a.y!==map.stage.playerBottom||![a.x,a.renderX].every(Number.isFinite))return 0;
 const reach=STOCK_WALK_PROFILES.ichigo.speed*STOCK_WALK_SPEED_PLUS+1e-7;
 if(Math.abs(a.renderX-(map.stage.left+10))<=reach)return -1;
 if(Math.abs(a.renderX-(map.stage.right-10))<=reach)return 1;
 return 0;
}
const warm=(a,id,slot,map,wallDirection=0)=>a?.id===id&&a.slot===slot&&(a.actorSymbol==null||a.actorSymbol===(id==="naruto"?737:642))&&a.alive===true&&a.grounded===true&&!a.inAir&&a.y===map.stage.playerBottom&&
 [a.x,a.y].every(Number.isFinite)&&[1,-1].includes(a.facing)&&a.cachedBodyFrame===a.frame&&(!a.isTouchSide||wallDirection!==0&&readNarutoGroundUStageWall(a,map)===wallDirection)&&a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)&&a.hp>0;
export function issueStockArcadeCpuNarutoGroundU(m,map,pack,a,target){
 if(!isStockArcadeCpuNarutoGroundUScope(m,map,pack)||!warm(a,"naruto","p2",map)||!warm(target,"ichigo","p1",map,a.facing)||a.hitGap>0||a.canBeHit===false)return null;
 const token=f({});cpuRequests.set(token,{m,map,pack,x:a.x,y:a.y,frame:a.frame,facing:a.facing});return token;
}
export function consumeStockArcadeCpuNarutoGroundU(m,map,pack,a,input){
 const r=cpuRequests.get(input?.narutoGroundURequest);
 if(!input?.zhao1||!r||r.m!==m||r.map!==map||r.pack!==pack||!warm(a,"naruto","p2",map)||a.x!==r.x||a.y!==r.y||a.facing!==r.facing||a.frame!==r.frame)return false;
 cpuRequests.delete(input.narutoGroundURequest);return true;
}
export function markStockArcadeCpuNarutoGroundU(m,map,pack,a){
 if(!isStockArcadeCpuNarutoGroundUScope(m,map,pack)||actions.get(a)!==pack)return null;
 const token=f({});cpuOwners.set(token,{m,map,pack,frame:a.frame});return token;
}
export function ownsStockArcadeCpuNarutoGroundU(a,m,map,pack){
 const r=cpuOwners.get(a?.arcadeCpuGroundU);return !!r&&r.m===m&&r.map===map&&r.pack===pack&&a.id==="naruto"&&a.slot==="p2"&&a.active==="naruto-u"&&a.frame===r.frame&&a.actionState===(a.frame>=420?40:11);
}
export const isArcadeNarutoGroundShot=s=>shots.has(s)&&live(shots.get(s));
function shot(p,v){v=f(v);shots.set(v,p);return v;}
export function narutoUAction(pack,a,frame){
 if(!live(pack)||frame<401||frame>425||!Number.isInteger(frame))return null;
 const v=f({...a,active:"naruto-u",pose:"naruto-u",actionLabel:"招1",actionState:frame>=420?40:11,frame,vecX:0,vecY:0,cachedBodyFrame:frame,swingFrame:null,attackEvent:null});
 actions.set(v,pack);return v;
}
export function spawnNarutoGroundShot(pack,a,{worldHold=30}={}){
 if(actions.get(a)!==pack||!live(pack)||a.frame!==408||spawned.has(a))return null;
 const pos=pack.spawn(a.x,a.y,a.facing,{sourceMirror:worldHold===60});if(!pos)return null;spawned.add(a);
 return shot(pack,{...pos,facing:a.facing,vecX:a.facing*15,hitSpeedX:a.facing*3,frame:1,left:3,hold:worldHold,phase:"flight"});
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
export function sampleNarutoGroundShot(pack,s,body,{wall=false}={}){
 if(!live(pack)||shots.get(s)!==pack||s.phase!=="flight")return null;
 const contact=stockSecondJIntersection(pack.bulletArea(s.x,s.y,s.facing),body);if(!contact)return null;
 const left=s.left-1;
 // Bullet.hit mutates the stored hitSpeed, not just this world velocity.
 // Each actual wall contact halves the previous value, or zeros it when
 // that old value's magnitude is below one. A later nonwall hit preserves it.
 const hitSpeedX=wall?(Math.abs(s.hitSpeedX)<1?0:s.hitSpeedX*.5):s.hitSpeedX;
 return f({contact,updated:shot(pack,{...s,left,hitSpeedX,vecX:hitSpeedX,frame:left?s.frame:10,phase:left?"flight":"hit"})});
}
