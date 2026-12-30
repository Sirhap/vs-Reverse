// Karin F2/#425 air J, its only native air cancel (F108 U), and detached F132 #68.
import {isOriginalKarinAir} from "./original-stock-karin.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,states=new WeakMap(),shots=new WeakMap(),contacts=new WeakMap(),issued=new WeakSet();
const own=(map,p,s)=>(map.set(s,p),F(s));
const jVO=F({id:"tk",power:20,hitType:2,hitx:1,hity:0,hurtTime:400,hurtType:0,isBreakDef:false}),uVO=F({id:"tz",power:120,hitType:6,hitx:5,hity:5,hurtTime:0,hurtType:1,isBreakDef:false});
const cues=new Set([92,96,100,104,129,130]);
export const isKarinAirClock=(p,s)=>isOriginalKarinAir(p)&&states.get(s)===p;
function enter(p,s,skill){return own(states,p,{...s,phase:skill?"air-u":"air-j",pose:"attack",frame:skill?124:90,actionLabel:skill?"跳招":"跳砍",actionState:skill?11:10,
 vecX:skill?0:7*s.facing,vecY:skill?-4:-1,dampingX:skill?0:.3,dampingY:skill?0:.05,isApplyG:true,jumping:false,falling:false,jumpTimes:0,airHitTimes:skill?0:Math.max(0,(s.airHitTimes??1)-1),bodyWarm:false,
 skillGrant:false,soundFrame:null,fire:false,event:null});}
function advance(p,s,animation){
 if(!animation)return own(states,p,s);
 const frame=s.frame+1,n={...s,frame,bodyWarm:true};
 if(cues.has(frame))n.soundFrame=frame;
 if(frame===108)n.skillGrant=true;
 if(frame===130)Object.assign(n,{vecX:-10*n.facing,vecY:-10,dampingX:1,dampingY:1});
 if(frame===132)n.fire=true;
 // While doing an airborne action, touchFloor has no landing grant yet.
 if(frame===114||frame===151)return own(states,p,{...n,phase:"fall",pose:"jump",frame:64,actionState:0,actionLabel:"落",vecX:0,skillGrant:false,falling:true,event:"air-return",fromFrame:frame});
 return own(states,p,n);
}
export function enterKarinAir(p,a,i,{animation=false,enabled=true,stage,camera,speedPlus=.5}={}){
 const k=a?.move?.jumpState;if(!enabled||!isOriginalKarinAir(p)||a?.id!=="karin"||a.actorSymbol!==425||a.slot!=="p2"||!a.alive||a.active!=="move"||!k||a.karinAirSpent||!( (k.airHitTimes??1)>0)||!["rise","midair","descent","fall"].includes(k.phase)||(!i?.attack&&!i?.skill))return null;
 const phys=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});
 return phys.inAir?advance(p,enter(p,phys,!i.attack),animation):null;
}
export function stepKarinAir(p,s,i,{animation=false,enabled=true,worldRan=true,stage,camera,speedPlus=.5,x=s.x,y=s.y}={}){
 if(!isKarinAirClock(p,s)||["idle","fall"].includes(s.phase))throw TypeError("Expected original Karin air action");
 if(!worldRan)return s;
 const q={...stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus}),soundFrame:null,fire:false,event:null};
 if(enabled&&s.skillGrant&&i?.skill&&q.inAir)return advance(p,enter(p,q,true),animation);
 return advance(p,q,animation);
}
export function sampleKarinAirJ(p,s,a,target){
 if(!isKarinAirClock(p,s)||s.phase!=="air-j"||!s.bodyWarm||a.frame!==s.frame||p.attackLabel(s.frame)!=="tkatm")return null;
 const area=p.attackArea(s.frame,a.x,a.y,a.facing),rect=area&&target&&intersectStockBodies(area,target);
 return rect?F({hitVO:jVO,rect,sourceFrame:s.frame}):null;
}
const outer=[65536,-4,4,65536,-17,-444],pt=([a,b,c,d,tx,ty],[x,y])=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const spec=p=>{
 const [symbol,placement]=p.shotPlacement(132).tzatm,src=p.shotSource(symbol),dx=(placement[4]+outer[4])/20,dy=(placement[5]+outer[5])/20,pts=[];
 for(const [leaf,mat] of src.rows[1]){const [l,r,t,b]=p.shotBounds(leaf);for(const q of [[l,t],[r,t],[l,b],[r,b]])pts.push(pt(outer,pt(placement,pt(mat,q.map(i=>i/20)))));}
 const x=Math.min(...pts.map(q=>q[0]-dx)),y=Math.min(...pts.map(q=>q[1]-dy));
 return {symbol,src,x:dx,y:dy,bounds:{x,y,width:Math.max(...pts.map(q=>q[0]-dx))-x,height:Math.max(...pts.map(q=>q[1]-dy))-y}};
};
export function fireKarinAirU(p,s,a,tick){
 if(!isKarinAirClock(p,s)||s.phase!=="air-u"||s.frame!==132||!s.fire||issued.has(s)||a?.id!=="karin"||a.actorSymbol!==425||a.slot!=="p2"||a.frame!==132||!Number.isFinite(tick))return null;
 const d=spec(p);issued.add(s);return own(shots,p,{id:"karin-air-u-"+tick,sourceFrame:132,owner:"p2",facing:s.facing,symbol:d.symbol,x:a.x+d.x*s.facing,y:a.y+d.y,vx:12*s.facing,vy:12,ttl:180,frame:1,phase:"flight",hitsLeft:3,floorShake:false});
}
export function stepKarinAirU(p,s,{animation=false,worldRan=true,stage,speedPlus=.5}={}){
 if(!isOriginalKarinAir(p)||shots.get(s)!==p||!stage)return null;if(!worldRan)return s;
 const n={...s,floorShake:false},d=spec(p).src;
 if(n.phase==="flight"){
  n.x+=n.vx*speedPlus;n.y+=n.vy*speedPlus;if(--n.ttl<=0)return null;
  if(n.y>stage.playerBottom){n.floorShake=true;if(--n.hitsLeft<=0){n.phase="hit";n.frame=d.hit;return own(shots,p,n);}}
  else if(n.x<stage.left-20||n.x>stage.right+20||n.y>stage.bottom+20)return null;
 }
 if(animation){n.frame++;if(n.phase==="flight"&&n.frame===d.loop)n.frame=1;else if(n.frame>=d.count-1)return null;}
 return own(shots,p,n);
}
export function sampleKarinAirU(p,s,a,target,{animation=false}={}){
 if(!isOriginalKarinAir(p)||shots.get(s)!==p||s.phase!=="flight"||!animation||a?.slot!=="p1"||!a.alive||a.canBeHit===false||a.isAllowBeHit===false||a.hitGap>0||a.cachedBodyFrame!==a.frame||!target)return null;
 const r=spec(p).bounds,rect=intersectStockBodies({x:s.x+(s.facing===1?r.x:-r.x-r.width),y:s.y+r.y,width:r.width,height:r.height},target);
 if(!rect)return null;const h=F({hitVO:uVO,rect,sourceFrame:132,detachedSymbol:68});contacts.set(h,{shot:s,side:a.isTouchSide===true});return h;
}
export function hitKarinAirU(p,s,h){
 if(shots.get(s)!==p||contacts.get(h)?.shot!==s||s.phase!=="flight")return null;
 const n={...s,hitsLeft:s.hitsLeft-1,floorShake:false};
 if(contacts.get(h).side){n.vx=Math.abs(s.vx)<1?0:s.vx*.5;n.vy=Math.abs(s.vy)<1?0:s.vy*.5;}if(n.hitsLeft<=0){n.phase="hit";n.frame=spec(p).src.hit;}
 return own(shots,p,n);
}
