// Original ordinary #612: native air J / air U, the attached tk contact, and
// three independently owned #101 bullets. These clocks do not settle HP.
import {isOriginalToushirouAir} from "./original-stock-toushirou.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,states=new WeakMap(),shots=new WeakMap(),contacts=new WeakMap(),issued=new WeakSet();
const own=(map,pack,state)=>(map.set(state,pack),F(state));
const tk=F({id:"tk",power:40,hitType:1,hitx:5,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const ice=(id,hurtTime)=>F({id,power:100,hitType:8,hitx:5,hity:5,hurtTime,hurtType:1,isBreakDef:false});
const hitVO=F({116:ice("tz",500),118:ice("tz1",500),120:ice("tz2",0)});
const sourceCamera=c=>c?.targetRect?{zoom:c.zoom,autoZoomMin:1,screenRect:c.targetRect}:c;
export const isToushirouAirClock=(p,s)=>isOriginalToushirouAir(p)&&states.get(s)===p;
export const isToushirouShot=(p,s)=>isOriginalToushirouAir(p)&&shots.get(s)===p;

function enter(p,s,skill){
 return own(states,p,{...s,phase:skill?"air-u":"air-j",pose:"attack",frame:skill?103:87,
  actionLabel:skill?"跳招":"跳砍",actionState:skill?11:10,vecX:0,vecY:skill?-1:0,dampingX:0,dampingY:0,
  controllerOnFloor:false,jumping:false,falling:false,jumpTimes:0,airHitTimes:skill?0:Math.max(0,(s.airHitTimes??1)-1),
  isApplyG:true,skillGrant:false,bodyWarm:false,soundFrame:null,fireFrame:null,shine:null,qiDelta:0});
}
function advance(p,s,animation){
 if(!animation)return own(states,p,s);
 const frame=s.frame+1,n={...s,frame,bodyWarm:true};
 if([89,104,106].includes(frame))n.soundFrame=frame;
 if(frame===89)Object.assign(n,{vecX:12*s.facing,vecY:0,dampingX:1.2,dampingY:0});
 if(frame===94)n.skillGrant=true;
 if(frame===104)n.qiDelta=5;
 if(frame===109)Object.assign(n,{vecX:-s.facing,vecY:-1,dampingX:0,dampingY:0});
 if(frame===116)n.shine=4312815;
 if(hitVO[frame])n.fireFrame=frame;
 if(frame===127)Object.assign(n,{dampingX:.1,dampingY:.1});
 if(frame===98||frame===142)return own(states,p,{...n,phase:"fall",frame:68,fromFrame:frame,pose:"jump",
  actionState:0,actionLabel:"落",vecX:0,skillGrant:false,bodyWarm:false,falling:true,controllerOnFloor:false});
 return own(states,p,n);
}
export function enterToushirouAir(p,a,input,{enabled=true,worldRan=true,animation=false,stage,camera,speedPlus=.5}={}){
 const k=a?.move?.jumpState;
 if(!enabled||!worldRan||!isOriginalToushirouAir(p)||a?.id!=="toushirou"||a.actorSymbol!==612||a.slot!=="p2"||
    !a.alive||a.active!=="move"||k?.fighter!=="toushirou"||a.frame!==k.frame||!((k.airHitTimes??1)>0)||!["rise","midair","descent","fall"].includes(k.phase)||
    ![1,-1].includes(a.facing)||(!input?.attack&&!input?.skill))return null;
 const phys=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera:sourceCamera(camera),speedPlus});
 return phys.inAir?advance(p,enter(p,phys,!input.attack),animation):null;
}
export function stepToushirouAir(p,s,input,{enabled=true,worldRan=true,animation=false,stage,camera,speedPlus=.5,x=s?.x,y=s?.y}={}){
 if(!isToushirouAirClock(p,s)||!["air-j","air-u"].includes(s.phase))throw TypeError("Expected original Toushirou air state");
 if(!worldRan)return s;
 const phys={...stepStockJumpPhysics({...s,x,y},{stage,camera:sourceCamera(camera),speedPlus}),soundFrame:null,fireFrame:null,shine:null,qiDelta:0};
 // renderFloorAction also polls a granted air skill while attacking. The
 // F94 in-action grant is not dependent on a new jump quota or floor status.
 if(enabled&&s.phase==="air-j"&&s.skillGrant&&input?.skill)return advance(p,enter(p,phys,true),animation);
 return advance(p,phys,animation);
}
export function readToushirouAirHitVO(p,s){
 return isToushirouAirClock(p,s)&&s.bodyWarm&&p.attackArea(s.frame,0,0,1)?tk:null;
}
export function sampleToushirouAirContact(p,s,owner,targetBody){
 const vo=readToushirouAirHitVO(p,s);
 if(!vo||owner?.id!=="toushirou"||owner.actorSymbol!==612||owner.slot!=="p2"||owner.frame!==s.frame||owner.facing!==s.facing||!targetBody)return null;
 const r=p.attackArea(s.frame,owner.x,owner.y,owner.facing),rect=r&&intersectStockBodies(r,targetBody);
 return rect?F({hitVO:vo,rect,sourceFrame:s.frame}):null;
}
export function fireToushirouShot(p,s,owner,tick){
 if(!isToushirouAirClock(p,s)||s.phase!=="air-u"||s.fireFrame!==s.frame||!hitVO[s.frame]||issued.has(s)||
    owner?.id!=="toushirou"||owner.actorSymbol!==612||owner.slot!=="p2"||owner.frame!==s.frame||owner.facing!==s.facing||![owner.x,owner.y].every(Number.isFinite)||!Number.isInteger(tick))return null;
 const m=p.shotSpec(s.frame);if(!m)return null;
 issued.add(s);
 // Bullet.direct mirrors the placement x, then adds the owner's x/y and
 // the original FighterMC origin (-10,-469 twips), not a raster anchor.
 return own(shots,p,{id:"toushirou-air-"+s.frame+"-"+tick,sourceFrame:s.frame,symbol:m.symbol,owner:"p2",
  facing:s.facing,x:owner.x+m.matrix[4]/20*s.facing-.5,y:owner.y+m.matrix[5]/20-23.45,
  vx:m.velocity[0]*s.facing,vy:m.velocity[1],ttl:m.hold*60,hitsLeft:m.hits,phase:"flight",frame:1,floorEvent:null});
}
export function stepToushirouShot(p,s,{animation=false,worldRan=true,stage,speedPlus=.5,tick}={}){
 if(!isToushirouShot(p,s)||!stage)return null;if(!worldRan)return s;
 const m=p.shotSpec(s.sourceFrame),n={...s,y:Math.min(s.y,stage.bottom),floorEvent:null};
 if(n.phase==="flight"){
  n.x+=n.vx*speedPlus;n.y+=n.vy*speedPlus;
  if(--n.ttl<=0)return null; // no source timeout label
  if(n.y>stage.playerBottom){
   n.hitsLeft--;n.phase="hit";n.frame=m.hit;n.floorEvent=tick??true;
  }else if(n.x<stage.left-20||n.x>stage.right+20||n.y>stage.bottom+20)return null;
 }
 if(animation){
  n.frame++;
  if(n.phase==="flight"&&n.frame===m.loopAt)n.frame=m.loopStart;
  else if(n.frame===m.count-1)return null;
 }
 return own(shots,p,n);
}
// GameState returns its live vector: fire appends before the sprite render
// loop reaches the bullets. Splicing a removed bullet advances the index and
// leaves the immediately following original bullet unstepped this callback.
export function advanceToushirouShots(p,old,spawn,clock){
 if(!isOriginalToushirouAir(p))return F([]);
 if(clock.worldRan===false)return old;
 const list=[...old,...(spawn?[spawn]:[])];
 for(let i=0;i<list.length;i++){
  const n=stepToushirouShot(p,list[i],clock);
  if(n)list[i]=n;else list.splice(i,1);
 }
 return F(list);
}
export function sampleToushirouShot(p,s,target,targetBody,{animation=false}={}){
 if(!isToushirouShot(p,s)||s.phase!=="flight"||!animation||target?.id!=="ichigo"||target.slot!=="p1"||
    !target.alive||target.canBeHit===false||target.isAllowBeHit===false||target.hitGap||target.cachedBodyFrame!==target.frame||!targetBody)return null;
 const area=p.shotArea(s.sourceFrame,s.x,s.y,s.facing),rect=area&&intersectStockBodies(area,targetBody);
 if(!rect)return null;
 const h=F({hitVO:hitVO[s.sourceFrame],rect,sourceFrame:s.sourceFrame,detachedSymbol:101,ownerQiGain:10});
 contacts.set(h,{shot:s,side:target.isTouchSide===true});return h;
}
export function hitToushirouShot(p,s,h){
 const c=contacts.get(h);
 if(!isToushirouShot(p,s)||s.phase!=="flight"||c?.shot!==s)return null;
 contacts.delete(h);
 const n={...s,hitsLeft:0,phase:"hit",frame:p.shotSpec(s.sourceFrame).hit,floorEvent:null};
 if(c.side){n.vx=Math.abs(n.vx)<1?0:n.vx*.5;n.vy=Math.abs(n.vy)<1?0:n.vy*.5;}
 return own(shots,p,n);
}
