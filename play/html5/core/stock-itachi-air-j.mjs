// #566 F80 air J has no root attack marker. Only the two source fire()
// callbacks detach #61. A later air-skill consumer owns the F91 grant.
import {isOriginalItachiAirJ} from "./original-stock-itachi.mjs";
import {hasItachiAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockGroundProjectile,advanceStockGroundProjectile,resolveStockGroundProjectileContact} from "./stock-ichigo-ground-u.mjs";
const F=Object.freeze,states=new WeakMap(),shots=new WeakMap(),issued=new WeakSet();
const vo=id=>F({id,power:30,hitType:1,hitx:3,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const attacks=F({84:vo("tk"),87:vo("tk2")});
const own=(map,p,s)=>(map.set(s,p),F(s));
const live=(map,p,s)=>isOriginalItachiAirJ(p)&&map.get(s)===p;
export const isItachiAirJClock=(p,s)=>live(states,p,s);
export const hasItachiAirJSkillGrant=(p,s)=>live(states,p,s)&&s.skillGrant===true&&s.frame>=91&&s.frame<=93;
const physics=(k,a,c)=>stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage:c.stage,
 camera:c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera,speedPlus:c.speedPlus??.5});
function advance(p,s,c){
 const frame=s.frame+Number(c.animation===true),n={...s,frame,soundFrame:null,fireFrame:null};
 if(c.animation){
  if(frame===83)Object.assign(n,{vecX:-n.facing,vecY:-3,dampingX:.2,dampingY:.2});
  if(attacks[frame])n.fireFrame=frame;
  if([84,88,91].includes(frame))n.soundFrame=frame;
  if(frame===91)n.skillGrant=true;
  if(frame===94){
   const {baseMove,...physicsState}=n;
   return F({phase:"return",move:resumeJumpFromAction(baseMove,physicsState,c.tick,{fromFrame:94,jumpTimes:0,deferLanding:true})});
  }
 }
 return own(states,p,n);
}
export function enterItachiAirJ(p,a,input,c){
 if(!isOriginalItachiAirJ(p)||c?.worldRan===false||c?.actionEnabled===false||!input?.attack||a?.id!=="itachi"||a.actorSymbol!==566||
    a.slot!=="p2"||!a.alive||a.active!=="move"||!hasItachiAirStrikeGrant(a.move)||a.frame!==a.move.jumpState.frame)return null;
 const k=physics(a.move.jumpState,a,c);
 if(!k.inAir)return null;
 return advance(p,{...k,baseMove:a.move,phase:"air-j",pose:"attack",frame:80,actionLabel:"跳砍",actionState:10,
  jumpTimes:0,airHitTimes:k.airHitTimes-1,horizontalAirGrant:false,controllerOnFloor:false,falling:false,jumping:false,
  isApplyG:false,gravity:0,vecX:0,vecY:0,dampingX:0,dampingY:0,skillGrant:false},c);
}
export function stepItachiAirJ(p,s,c){
 if(!live(states,p,s))return null;if(c.worldRan===false)return s;
 const k=physics(s,{x:c.x??s.x,y:c.y??s.y,facing:s.facing},c);
 return advance(p,k,c);
}
export function advanceItachiAirShots(p,list,s,c){
 if(!isOriginalItachiAirJ(p)||!list.every(q=>live(shots,p,q)))return null;
 if(c.worldRan===false)return list;
 const next=[...list];
 if(live(states,p,s)&&s.fireFrame===s.frame&&attacks[s.frame]&&!issued.has(s)){
  issued.add(s);
  const profile=F({...p.fireMarker(1,s.frame),start:1,add:.5,max:20,startY:1,addY:.5,maxY:10,loopAt:7,hitAt:8,removeAt:13,
   holdSeconds:5,hits:1,hitVO:attacks[s.frame]});
  next.push(createStockGroundProjectile(profile,{slot:"p2",x:s.x,y:s.y,facing:s.facing},"p2-"+attacks[s.frame].id+"-"+c.tick));
 }
 return F(next.flatMap(q=>{const n=advanceStockGroundProjectile(q,c);return n?[own(shots,p,n)]:[];}));
}
export function collideItachiAirShot(p,q,target,c){
 if(!live(shots,p,q)||c.worldRan===false)return null;
 const {contact,projectile}=resolveStockGroundProjectileContact(q,target,c);
 return contact?{shot:own(shots,p,projectile),gain:contact.ownerQiDelta,hit:{hitVO:contact.hitVO,rect:contact.hitRect,sourceFrame:q.frame,detachedSymbol:61}}:null;
}
