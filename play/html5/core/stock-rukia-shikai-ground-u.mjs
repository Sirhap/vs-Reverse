import {ownsStockRukiaShikaiUpJGrant} from "./stock-rukia-shikai-up-j.mjs";
// Original transformed #952 neutral 招1 and detached #586 projectile.
// The signed action's F407 receipt is the only projectile birth.
import {takeStockRukiaShikaiAirUBirth} from "./stock-rukia-shikai-jump.mjs";
import {isStockRukiaMode40ShikaiBulletPair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {ownsStockRukiaShikaiSwordGrant} from "./stock-rukia-shikai-j1.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
const f=Object.freeze,states=new WeakSet(),births=new WeakSet(),projectiles=new WeakSet(),hits=new WeakMap(),empty=f({});
const vo=f({id:"zh1",power:90,hitType:7,hitx:5,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
const airVO=f({...vo,id:"tz",power:80,hitx:8});
const hitbox=f({x:359/20,y:758/20,width:1319*38049/65536/20,height:810*92715/65536/20});
const rot=46340/65536,airBox=f({x:(hitbox.x-hitbox.y-hitbox.height)*rot,y:(hitbox.x+hitbox.y)*rot,width:(hitbox.width+hitbox.height)*rot,height:(hitbox.width+hitbox.height)*rot});
const body=f({x:-227/20,y:-890/20,width:1319*21528/65536/20,height:810*72356/65536/20});
const effect=f({effectClass:"XG_fire",symbolId:825,soundClass:"snd_hit_fire",soundId:15,blendMode:"add",specialEffectId:"fire_ing",freezeMs:400,defaultFreezeCounter:24,shine:f({color:0xffff67,alpha:.2}),shake:f({y:6})});
const emit=(type,frame,more={})=>f({type,frame,...more});
const seal=s=>{states.add(s);return f(s);};
const finish=(s,events)=>f({state:seal(s),receipt:f({sourceFrame:s.frame,events:f(events)})});
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export const isStockRukiaShikaiGroundU=s=>states.has(s)&&s.phase==="shikai-u";
export const isStockRukiaShikaiGroundUReturn=s=>states.has(s)&&s.phase==="return";
export function readStockRukiaShikaiGroundUBody(s){
 if(!isStockRukiaShikaiGroundU(s)||!s.bodyWarm)return null;
 const r=stockSecondJWorldRect(body,s);return f({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
}
export function pushStockRukiaShikaiGroundU(s,push){
 if(!isStockRukiaShikaiGroundU(s)||!isStockRukiaPushForOwner(push,s))return null;
 return seal({...s,x:push.xA});
}
function animate(s,events){
 ++s.frame;s.bodyWarm=true;
 if(s.frame===400)events.push(emit("shikai-u-qi",400,{gain:10}),emit("shikai-u-swing",400,{soundId:558}));
 if(s.frame===406)events.push(emit("shikai-u-swing",406,{soundId:563}));
 if(s.frame===407){
  const birth=emit("shikai-u-fire",407,{x:s.x-511/20*s.facing-11/20,y:s.y-2020/20,facing:s.facing,symbol:586});
  births.add(birth);events.push(birth);
 }
 if(s.frame===424){s.actionState=40;s.actionGrants=empty;}
 if(s.frame===428){Object.assign(s,{phase:"return",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false});events.push(emit("shikai-u-end",428));}
}
export function pollStockRukiaShikaiGroundU(a,held={},opts={}){
 const {enabled=true,animation=false,constrainedX,speedPlus=.5}=opts;
 const stand=isStockRukiaShikaiHost(a)&&["idle","walk"].includes(a.phase)&&!a.casterOnly;
 const chain=ownsStockRukiaShikaiSwordGrant(a,"zhao1"),fromUpJ=ownsStockRukiaShikaiUpJGrant(a,"groundU");
 if(!enabled||!stand&&!chain&&!fromUpJ||a.y!==stage.playerBottom||held.skill!==true||
  ["left","right","up","down","jump","attack","dash","super","assist"].some(k=>held[k])||
  !Number.isFinite(constrainedX??a.x)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const s={...a,x:(constrainedX??a.x)+(a.vecX+a.vec2X)*speedPlus,vec2X:decay(a.vec2X,.9*speedPlus/.5),
  vecX:0,vecY:0,dampingX:0,phase:"shikai-u",pose:"shikai-u",frame:399,actionLabel:"招1",actionState:11,bodyWarm:false,
  actionGrants:empty,idleChildFrame:null};
 const events=[emit("shikai-u-request",399,{grantFrame:a.frame,fromSwordGrant:chain,...(fromUpJ||chain?{from:fromUpJ?"shikai-up-j":"shikai-j1"}:{})})];if(animation)animate(s,events);return finish(s,events);
}
export function stepStockRukiaShikaiGroundU(a,{animation=false,constrainedX,speedPlus=.5,worldRan=true}={}){
 if(!isStockRukiaShikaiGroundU(a))throw TypeError("Expected signed #952 neutral U");
 if(!worldRan)return f({state:a,receipt:null});
 const s={...a,x:(constrainedX??a.x)+a.vec2X*speedPlus,vec2X:decay(a.vec2X,.9*speedPlus/.5)};
 const events=[];if(animation)animate(s,events);return finish(s,events);
}
function shot(s){projectiles.add(s);return f(s);}
export function spawnStockRukiaShikaiBullet(event,id){
 if(!Number.isInteger(id)||id<1||!births.delete(event)&&!takeStockRukiaShikaiAirUBirth(event))return null;
 return shot({id,x:event.x,y:event.y,facing:event.facing,frame:1,speed:10,hp:200,hittable:true,symbol:586,...(event.air?{air:true,speedY:10,holdFrame:3600}:{})});
}
export function stepStockRukiaShikaiBullet(b,{animation=false,speedPlus=.5}={}){
 if(!projectiles.has(b))throw TypeError("Expected detached original #586");
 let s={...b},event=null;
 if(s.hittable){
  s.x+=s.speed*s.facing*speedPlus;s.speed=Math.min(30,s.speed+2*speedPlus);
  if(s.air){s.y+=s.speedY*speedPlus;s.speedY=Math.min(30,s.speedY+2*speedPlus);if(--s.holdFrame<=0)return f({bullet:null,event:"timeout",x:s.x,y:s.y});}
  if(s.y>stage.playerBottom){s.frame=10;s.hittable=false;event="floor";}
  else if(s.x>stage.right+20||s.x<stage.left-20||s.y>stage.bottom+20)return f({bullet:null,event:"miss",x:s.x,y:s.y});
 }
 if(animation){++s.frame;if(s.frame===6)s.frame=1;else if(s.frame===13)return f({bullet:null,event:"retire",x:s.x,y:s.y});}
 return f({bullet:shot(s),event,x:s.x,y:s.y});
}
export const isStockRukiaShikaiBulletHit=(c,v)=>hits.has(c)&&(v===undefined||hits.get(c)===v);
export function resolveStockRukiaShikaiBullet(b,v,{animation=false}={}){
 if(!projectiles.has(b)||!b.hittable||!animation||v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true||
  v.grounded!==true||v.inAir||v.y!==stage.playerBottom||v.cachedBodyFrame!==v.frame||v.canBeHit!==true||v.hitGap!==0||v.defending!==false||v.steel!==false||v.hurtOverride!==false||
  v.allowLoseHP!==true||v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||(v.hp<=(b.air?80:90)&&!isStockRukiaMode40ShikaiBulletPair(b,v)))return null;
 const warm=v.frame===1&&v.actionState===0||v.frame>=1034&&v.frame<=1040&&v.actionState===21;
 if(!warm)return null;
 const hitVO=b.air?airVO:vo,attackRect=stockSecondJWorldRect(b.air?airBox:hitbox,b),bodyRect=stockSecondJWorldRect(readNarutoSecondJTargetBody(v.frame),v),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const contact=f({kind:"hit",sourceFrame:b.frame,projectileId:b.id,projectileSymbol:586,...(b.air?{airProjectile:true}:{}),hitVO,hitType:7,rawDamage:hitVO.power,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-hitVO.power),hpLost:Math.min(hitVO.power,v.hp),
  attackRect:f(attackRect),bodyRect:f(bodyRect),hitRect,hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
  hurtVelocity:f({x:hitVO.hitx*b.facing,y:0}),ownerQiDelta:hitVO.power*.1,targetQiDelta:hitVO.power*.08,effect});
 hits.set(contact,v);
 return f({contact,bullet:shot({...b,frame:10,hittable:false})});
}
