import {ownsStockRukiaShikaiSwordGrant} from "./stock-rukia-shikai-j1.mjs";
import {ownsStockRukiaShikaiUpJGrant} from "./stock-rukia-shikai-up-j.mjs";
// Outer F3 #952 砍技1. The F296–307 marker is a persistent type-4
// attack; successive contacts require original target gap recovery.
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {isStockRukiaMode40ShikaiDownJPair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {makeStockNarutoLaunchedHurt} from "./stock-rukia-ground-launcher-hit.mjs";
import {ownsStockRukiaShikaiGuardGrant} from "./stock-rukia-shikai-guard.mjs";
const f=Object.freeze,states=new WeakSet(),hits=new WeakMap(),walls=new WeakMap();
const marker=(sx,sy,x,y)=>f({x:(x-11)/20,y:(y-474)/20,width:1319*sx/65536/20,height:810*sy/65536/20});
const body=marker(21528,72356,-216,-416);
const magic=f({effectClass:"XG_mfdj",symbolId:690,soundClass:"snd_hit2",soundId:3,blendMode:"add",randRotate:true,followFacing:false,freezeMs:50,defaultFreezeCounter:3});
const ice=f({effectClass:"XG_ice",symbolId:765,soundClass:"snd_hit_ice",soundId:13,blendMode:"add",specialEffectId:"ice_ing",freezeMs:400,defaultFreezeCounter:24,shine:f({color:0xa3e5f5,alpha:.2}),shake:f({y:6})});
const profiles=f({
 1:f({attack:marker(66984,63732,-519,-335),hitVO:f({id:"kj11",power:15,hitType:4,hitx:10,hity:0,hurtTime:400,hurtType:0,isBreakDef:false}),effect:magic}),
 2:f({attack:marker(44643,214395,153,-2144),hitVO:f({id:"kj1",power:70,hitType:8,hitx:0,hity:-5,hurtTime:600,hurtType:0,isBreakDef:false}),effect:ice}),
});
const seal=s=>{states.add(s);return f(s);},emit=(type,frame,more={})=>f({type,frame,...more}),finish=(s,e)=>f({state:seal(s),receipt:f({sourceFrame:s.frame,events:f(e)})});
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export const isStockRukiaShikaiDownJ=s=>states.has(s)&&s.phase==="shikai-down-j";
// F317 sets BishaUP/Zhao3; endAct F324 clears those before granting L.
export function ownsStockRukiaShikaiDownJGrant(s,grant){
 if(!isStockRukiaShikaiDownJ(s))return false;
 return grant==="dash"?s.frame>=324&&s.frame<335:["upperBisha","upU"].includes(grant)&&s.frame>=317&&s.frame<324;
}
export const isStockRukiaShikaiDownJReturn=s=>states.has(s)&&s.phase==="return";
export function readStockRukiaShikaiDownJBody(s){
 if(!isStockRukiaShikaiDownJ(s)||!s.bodyWarm)return null;
 const r=stockSecondJWorldRect(body,s);return f({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
}
export function pushStockRukiaShikaiDownJ(s,push){if(!isStockRukiaShikaiDownJ(s)||!isStockRukiaPushForOwner(push,s))return null;return seal({...s,x:push.xA});}
function animate(s,e){
 ++s.frame;s.bodyWarm=true;
 if(s.frame===293)e.push(emit("shikai-down-j-qi",293,{gain:10}),emit("shikai-down-j-swing",293,{soundId:633}));
 if(s.frame===296){s.vecX=11.7*s.facing;s.dampingX=0;e.push(emit("shikai-down-j-light-start",296,{symbol:650,child:2}));}
 if(s.frame===297)e.push(emit("shikai-down-j-swing",297,{soundId:651}));
 if(s.frame===308){s.dampingX=.9;e.push(emit("shikai-down-j-light-end",308));}
 if(s.frame===324)s.actionState=40;
 if(s.frame===335){Object.assign(s,{phase:"return",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false,vecX:0,dampingX:0});e.push(emit("shikai-down-j-end",335));}
}
export function pollStockRukiaShikaiDownJ(a,held={},opts={}){
 const {enabled=true,animation=false,constrainedX,speedPlus=.5,qi=300}=opts;
 const fromGuard=ownsStockRukiaShikaiGuardGrant(a),fromUpJ=ownsStockRukiaShikaiUpJGrant(a,"downJ"),fromSword=ownsStockRukiaShikaiSwordGrant(a,"skill1");
 // A live defense slot is polled before ungranted upper or later jump inputs.
 if(!fromGuard&&!fromUpJ&&!fromSword&&(!isStockRukiaShikaiHost(a)||a.phase!=="idle")||a.casterOnly||a.y!==stage.playerBottom||!enabled||held.down!==true||held.attack!==true||
  (fromGuard?held.assist||held.super&&qi===300:["left","right","up","jump","dash","skill","super","assist"].some(k=>held[k]))||!Number.isFinite(constrainedX??a.x)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const s={...a,x:(constrainedX??a.x)+(a.vecX+a.vec2X)*speedPlus,vec2X:decay(a.vec2X,.9*speedPlus/.5),vecX:0,vecY:0,dampingX:0,
  defenseActive:false,defenseHiting:false,isDefensing:false,phase:"shikai-down-j",pose:"shikai-down-j",frame:292,actionLabel:"砍技1",actionState:11,bodyWarm:false,idleChildFrame:null};
 const e=[emit("shikai-down-j-request",292,fromGuard||fromUpJ||fromSword?{from:fromGuard?"shikai-guard":fromSword?"shikai-j1":"shikai-up-j",grantFrame:a.frame}:{})];if(animation)animate(s,e);return finish(s,e);
}
export function stepStockRukiaShikaiDownJ(a,{animation=false,constrainedX,speedPlus=.5,worldRan=true}={}){
 if(!isStockRukiaShikaiDownJ(a))throw TypeError("Expected owned original transformed down J");
 if(!worldRan)return f({state:a,receipt:null});
 const s={...a,x:(constrainedX??a.x)+(a.vecX+a.vec2X)*speedPlus,vecX:decay(a.vecX,a.dampingX*speedPlus/.5),vec2X:decay(a.vec2X,.9*speedPlus/.5)};
 const e=[];if(animation)animate(s,e);return finish(s,e);
}
export const isStockRukiaShikaiDownJContact=(c,v)=>hits.has(c)&&(v===undefined||hits.get(c)===v);
const magicHurt=makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.downJCel===1&&isStockRukiaShikaiDownJContact(c,v),hurtTime:400,heavy:false});
const iceHurt=makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.downJCel===2&&isStockRukiaShikaiDownJContact(c,v),hurtTime:600,heavy:true});
export const stockShikaiDownJNarutoHurt=f({1:magicHurt,2:iceHurt});
export const readStockShikaiDownJHurtOwner=v=>magicHurt.ownsVictim(v)?magicHurt:iceHurt.ownsVictim(v)?iceHurt:null;
export function applyStockRukiaShikaiDownJRecoil(a,c){if(walls.get(c)!==a)return a;walls.delete(c);return seal({...a,vec2X:-c.hitVO.hitx*a.facing*1.4,damping2X:.9});}
export function resolveStockRukiaShikaiDownJContact({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 const i=isStockRukiaShikaiDownJ(a)&&(a.frame>=296&&a.frame<=307?1:a.frame===314||a.frame===315?2:0),p=profiles[i];
 if(!p||animationTick!==true||opposingPair!==true||counterContact!==false||
  v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true||v.cachedBodyFrame!==v.frame||v.hitGap!==0||v.canBeHit!==true||v.allowLoseHP!==true||
  v.defending!==false||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||
  (v.hp<=p.hitVO.power&&!isStockRukiaMode40ShikaiDownJPair(a,v)))return null;
 const standing=v.frame===1&&v.actionState===0&&v.actionLabel==="站立";
 const hurt=magicHurt.ownsVictim(v)&&v.phase==="hurt"&&v.actionState===21&&v.frame>=1034&&v.frame<=1040;
 if(!(standing||hurt)||v.inAir||v.grounded!==true||v.y!==stage.playerBottom)return null;
 const attackRect=stockSecondJWorldRect(p.attack,a),bodyRect=stockSecondJWorldRect(readNarutoSecondJTargetBody(v.frame),v),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const {hitVO,effect}=p,c=f({kind:"hit",downJCel:i,sourceFrame:a.frame,victimFrame:v.frame,hitVO,hitType:hitVO.hitType,rawDamage:hitVO.power,hpBefore:v.hp,
  hpAfter:Math.max(0,v.hp-hitVO.power),hpLost:Math.min(v.hp,hitVO.power),attackRect:f(attackRect),bodyRect:f(bodyRect),hitRect,
  hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),effect,
  hurtVelocity:f({x:hitVO.hitx*a.facing,y:hitVO.hity-(hitVO.hity<0?6:0)}),ownerQiDelta:hitVO.power*.17,targetQiDelta:hitVO.power*.08});
 hits.set(c,v);if(v.isTouchSide===true&&Math.abs(a.x-v.x)<100)walls.set(c,a);return c;
}
