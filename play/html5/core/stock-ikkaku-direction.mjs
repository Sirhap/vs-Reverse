import {hasIkkakuGuardGrant} from "./stock-ikkaku-defense.mjs";
// Original Ikkaku F2/#437 direction labels; keep jump-then-floor WJ distinct from WJ22.
import {isOriginalIkkakuDirectionJ,isOriginalIkkakuDirectionU} from "./original-stock-ikkaku.mjs";
import {hasIkkakuChainGrant} from "./stock-ikkaku-first-j.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,alive=new WeakMap(),own=(p,s)=>(alive.set(s,p),F(s));
const paths=F({"up-j":[235,263,268,"砍技2"],"up-j-22":[272,287,292,"砍技22"],"down-j":[302,353,362,"砍技1"],u:[366,376,390,"招1"],"down-u":[408,427,438,"招2"],"up-u":[478,497,498,"招3"]});
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType,breakDef=false)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef:breakDef});
const attacks={kj2:vo("kj2",80,6,3,0,500,0),kj22:vo("kj22",80,6,-2,-7,500,0),kj1:vo("kj1",15,1,0,0,500,0),kj12:vo("kj12",15,1,5,0,500,0),zh1:vo("zh1",120,5,10,0,0,1),zh2:vo("zh2",140,3,10,-5,0,1,true),zh31:vo("zh31",100,6,1,-2,500,0),zh3:vo("zh3",100,6,-10,-10,0,1)};
const hitFrame=f=>f>=250&&f<=252?"kj2":f>=273&&f<=275?"kj22":f>=305&&f<=334?"kj1":f>=338&&f<=339?"kj12":f>=372&&f<=374?"zh1":f>=420&&f<=425?"zh2":f>=482&&f<=484?"zh31":f>=485&&f<=489?"zh3":null;
export const ikkakuDirectionPack=(e,g)=>g?.endsWith("-j")||g==="up-j-22"?e.ikkakuDirectionJ:e.ikkakuDirectionU;
export const isIkkakuDirection=(e,q)=>!!q&&alive.get(q)===ikkakuDirectionPack(e,q.group)&&paths[q.group]!==undefined;
function accepts(e,a,i){
 const q=a.ikkakuDirection,clock=isIkkakuDirection(e,q)&&a.active==="ikkaku-direction"&&a.frame===q.frame,standing=a.active==="move"&&a.actionState===0&&a.pose==="idle",walking=a.active==="move"&&a.actionState===0&&a.pose==="walk";
 const allowed=g=>hasIkkakuGuardGrant(a)&&["down-j","down-u"].includes(g)||standing&&g!=="up-j-22"||walking&&["u","up-u","up-j"].includes(g)||a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasIkkakuChainGrant(a.candidateJ,g)||clock&&(
 q.group==="up-j"&&q.frame>=257&&q.frame<263&&["up-j-22","up-u","u"].includes(g)||q.group==="up-j-22"&&q.frame>=282&&q.frame<287&&g==="up-u"||q.group==="down-j"&&q.frame>=347&&q.frame<353&&g==="u");
 if(i.jump||i.super||i.dash||i.assist)return null;
 for(const [g,yes] of [["up-j-22",(i.attack&&!i.down&&(i.up||clock&&q.group==="up-j"))],["up-j",i.attack&&i.up],["down-j",i.attack&&i.down],["up-u",i.skill&&i.up],["down-u",i.skill&&i.down],["u",i.skill&&!i.up&&!i.down]])if(yes&&allowed(g))return g;
 return null;
}
function sourceFrame(p,n){
 const f=n.frame;
 if(f===235)Object.assign(n,{vecX:11*n.facing,vecY:-11,dampingY:2.2,shadow:true});
 if(f===236||f===273||f===303||f===367||f===409)n.qiDelta=10;
 if(f===479)n.qiDelta=5;
 if(f===239)n.floorGrant=true;
 // FighterMcCtrler.touchFloor calls doAction: stop shadows and clear the primary velocity.
 if(f===248)Object.assign(n,{shadow:false,vecX:0,vecY:0,dampingY:0,dampingX:1.1,floorGrant:false,actionLabel:"砍技21"});
 if(f===253)n.steelBody=false;
 if(f===272)Object.assign(n,{vecX:11*n.facing,vecY:0,dampingX:1.1});
 if(f===366)Object.assign(n,{vecX:11*n.facing,vecY:0,dampingX:.55,steelBody:true});
 if(f===372)Object.assign(n,{steelBody:false,shine:16776960});
 if(f===417||f===481)n.shadow=true;
 if(f===418)n.vecX=22*n.facing;
 if(f===426)n.dampingX=2.2;
 if(f===429)n.shadow=false;
 if(f===482)n.vecX=10*n.facing;
 if(f===485)Object.assign(n,{vecX:10*n.facing,vecY:-15});
 if(f===487)n.shine=0xffffff;
 if(f===490)Object.assign(n,{dampingX:1,dampingY:2});
 if(n.group!=="up-u"&&f===paths[n.group][1])n.actionState=40;
 n.bodyWarm=!!p.bodyArea(f,n.x,n.y,n.facing);n.soundFrame=p.sound(f)?f:null;return n;
}
export function tickIkkakuDirection(e,a,input,c){
 if(!isOriginalIkkakuDirectionJ(e.ikkakuDirectionJ)||!isOriginalIkkakuDirectionU(e.ikkakuDirectionU)||a.id!=="ikkaku"||a.slot!=="p2"||a.actorSymbol!==437||!a.alive)return null;
 let q=a.active==="ikkaku-direction"&&isIkkakuDirection(e,a.ikkakuDirection)?a.ikkakuDirection:null;
 const route=c.actionEnabled!==false&&a.grounded&&!a.inAir?accepts(e,a,input):null,sc=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 if(route){const p=ikkakuDirectionPack(e,route),r=paths[route],n=createStockJump("ikkaku",{x:a.x+(a.vecX??0)*(c.speedPlus??.5),y:a.y,facing:a.facing,frame:r[0],group:route,phase:"acting",pose:"attack",actionLabel:r[3],actionState:11,isApplyG:true,inAir:false,platformContact:a.platformContact??a.move?.jumpState?.platformContact??null,shadow:false,qiDelta:0,shine:null,steelBody:false,bodyWarm:false,soundFrame:null});return own(p,sourceFrame(p,n));}
 if(!q)return null;
 const p=ikkakuDirectionPack(e,q.group),n={...stepStockJumpPhysics({...q,x:a.x,y:a.y,vec2X:a.vec2X??0,damping2X:a.damping2X??0},{stage:c.stage,camera:sc,speedPlus:c.speedPlus??.5}),qiDelta:0,shine:null,soundFrame:null,floorCue:false};
 if(q.floorGrant&&q.inAir&&!n.inAir){Object.assign(n,{frame:248,floorCue:true});return own(p,sourceFrame(p,n));}
 if(!c.animation||q.group==="up-j"&&q.frame===242)return own(p,n);
 if(++n.frame===paths[n.group][2])return own(p,{...n,pose:n.inAir?"jump":"idle",phase:n.inAir?"fall":"idle",frame:n.inAir?65:1,actionLabel:n.inAir?"落":"站立",actionState:0,vecX:0,shadow:false,steelBody:false,bodyWarm:false});
 return own(p,sourceFrame(p,n));
}
export function sampleIkkakuDirection(e,s,a,target,{animation}={}){
 if(!animation||!isIkkakuDirection(e,s)||a.frame!==s.frame||a.cachedBodyFrame!==a.frame||!target)return null;
 const p=ikkakuDirectionPack(e,s.group),hit=attacks[hitFrame(s.frame)],r=p.attackArea(s.frame,a.x,a.y,a.facing),box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height}),rect=r&&stockSecondJIntersection(box(r),box(target));
 return hit&&rect?F({hitVO:hit,rect}):null;
}
export const isIkkakuFloorReceipt=q=>alive.has(q)&&q.floorCue===true&&q.frame===248;
