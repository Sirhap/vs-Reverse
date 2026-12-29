import {isOriginalKarinProjectiles} from "./original-stock-karin.mjs";
import {isKarinGroundClock} from "./stock-karin-ground.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,shots=new WeakMap(),issued=new WeakSet(),contacts=new WeakMap(),own=(p,s)=>(shots.set(s,p),F(s));
const outer=[65536,-4,4,65536,-17,-444];
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef:false});
const hits={404:vo("zh1",50,4,8,0,500,0),407:vo("zh1",50,4,8,0,500,0),410:vo("zh11",50,7,8,0,500,1),499:vo("zh3",160,6,5,-5,0,1)};
const transform=([a,b,c,d,tx,ty],[x,y])=>[(a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20];
const corners=([l,r,t,b])=>[[l,t],[r,t],[l,b],[r,b]].map(([x,y])=>[x/20,y/20]);
export function readKarinProjectileSpec(p,f){
 if(!isOriginalKarinProjectiles(p)||!hits[f])return null;
 const [name,[symbol,placement]]=Object.entries(p.shotPlacement(f)??{})[0]??[];if(!name)return null;
 const src=p.shotSource(symbol),pts=[];
 for(const [leaf,mat] of src.rows[1])for(const point of corners(p.shotBounds(leaf)))pts.push(transform(outer,transform(placement,transform(mat,point))));
 // Bullet.setHitVO searches for child "main". #169 instead names its marker
 // "hitmc", so source caches the complete visible/marker bounds together.
 const marker=src.markers[1];if(marker)for(const point of corners(p.shotMarker().bounds))pts.push(transform(outer,transform(placement,transform(marker,point))));
 const dx=(placement[4]+outer[4])/20,dy=(placement[5]+outer[5])/20,xs=pts.map(a=>a[0]-dx),ys=pts.map(a=>a[1]-dy);
 const x=Math.min(...xs),y=Math.min(...ys),bounds=F({x,y,width:Math.max(...xs)-x,height:Math.max(...ys)-y});
 return F({symbol,name,x:placement[4]/20,y:placement[5]/20,bounds,hitVO:hits[f],loop:src.loop,hit:src.hit,total:src.count});
}
export function fireKarinProjectile(p,s,a,tick){
 if(!isKarinGroundClock(p,s)||!s.fire||issued.has(s)||a?.slot!=="p2"||a.actorSymbol!==425||a.frame!==s.frame||!Number.isFinite(tick))return null;
 const spec=readKarinProjectileSpec(p,s.frame);if(!spec)return null;issued.add(s);
 return own(p,{id:"karin-"+s.frame+"-"+tick,sourceFrame:s.frame,owner:"p2",symbol:spec.symbol,facing:s.facing,x:a.x+spec.x*s.facing+outer[4]/20,y:a.y+spec.y+outer[5]/20,vx:(spec.symbol===68?10:20)*s.facing,vy:0,ttl:120,frame:1,child:1,phase:"flight",hitsLeft:spec.symbol===68?3:1,soundFrame:null});
}
export function advanceKarinProjectile(p,s,{animation=false,worldRan=true,stage,speedPlus=.5}={}){
 if(!isOriginalKarinProjectiles(p)||shots.get(s)!==p||!stage)return null;if(!worldRan)return s;
 const spec=readKarinProjectileSpec(p,s.sourceFrame),n={...s,soundFrame:null};
 if(n.phase==="flight"){
  n.x+=n.vx*speedPlus;n.y+=n.vy*speedPlus;if(n.symbol===68)n.vy=Math.max(-12,n.vy-speedPlus);
  if(--n.ttl<=0||n.x<stage.left-20||n.x>stage.right+20||n.y>stage.bottom+20)return null;
  if(n.y>stage.playerBottom){if(--n.hitsLeft<=0){n.phase="hit";n.frame=spec.hit;n.child=1;n.soundFrame=n.symbol===169?16906:null;return own(p,n);}}
 }
 if(animation){n.frame++;if(n.phase==="flight"&&n.frame===spec.loop)n.frame=1;if(n.phase==="hit"){n.child++;if(n.frame>=spec.total-1)return null;}}
 return own(p,n);
}
export function sampleKarinProjectile(p,s,a,body,{animation=false}={}){
 if(!isOriginalKarinProjectiles(p)||shots.get(s)!==p||s.phase!=="flight"||!animation||a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||a.canBeHit===false||a.isAllowBeHit===false||a.hitGap>0||a.cachedBodyFrame!==a.frame)return null;
 const spec=readKarinProjectileSpec(p,s.sourceFrame),r=spec.bounds,rect=intersectStockBodies({x:s.x+(s.facing===1?r.x:-r.x-r.width),y:s.y+r.y,width:r.width,height:r.height},body);
 if(!rect)return null;const h=F({hitVO:spec.hitVO,rect,sourceFrame:s.sourceFrame,detachedSymbol:s.symbol,karinShot:s});contacts.set(h,s);return h;
}
export function hitKarinProjectile(p,s,h){
 if(shots.get(s)!==p||contacts.get(h)!==s||s.phase!=="flight")return null;
 const n={...s,hitsLeft:s.hitsLeft-1,soundFrame:null};
 if(n.hitsLeft<=0){const spec=readKarinProjectileSpec(p,s.sourceFrame);Object.assign(n,{phase:"hit",frame:spec.hit,child:1,soundFrame:s.symbol===169?16906:null});}
 return own(p,n);
}
