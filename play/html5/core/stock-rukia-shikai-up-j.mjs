import {ownsStockRukiaShikaiSwordGrant} from "./stock-rukia-shikai-j1.mjs";
// Outer F3 #952 砍技2. Original teleport crosses the target; the body and
// sometimes all art disappear before a two-phase slash and ICE.
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {isStockRukiaMode40ShikaiUpJPair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {makeStockNarutoLaunchedHurt} from "./stock-rukia-ground-launcher-hit.mjs";
const f=Object.freeze,states=new WeakSet(),hits=new WeakMap(),walls=new WeakMap();
const marker=(sx,sy,x,y)=>f({x:(x-11)/20,y:(y-474)/20,width:1319*sx/65536/20,height:810*sy/65536/20});
const body=marker(21528,72356,-216,-416);
const kan=f({effectClass:"XG_kan2",symbolId:519,soundClass:"snd_kan1",soundId:27,blendMode:"add",randRotate:true,followFacing:false,freezeMs:50,defaultFreezeCounter:3});
const ice=f({effectClass:"XG_ice",symbolId:765,soundClass:"snd_hit_ice",soundId:13,blendMode:"add",specialEffectId:"ice_ing",freezeMs:400,defaultFreezeCounter:24,shine:f({color:0xa3e5f5,alpha:.2}),shake:f({y:6})});
const profiles=f({
 1:f({attack:marker(70308,139183,-242,-1252),hitVO:f({id:"kj2",power:20,hitType:1,hitx:0,hity:0,hurtTime:500,hurtType:0,isBreakDef:false}),effect:kan}),
 2:f({attack:marker(102182,106871,-116,-1479),hitVO:f({id:"kj21",power:60,hitType:8,hitx:1,hity:-4,hurtTime:500,hurtType:0,isBreakDef:false}),effect:ice}),
});
const seal=s=>{states.add(s);return f(s);},emit=(type,frame,more={})=>f({type,frame,...more}),finish=(s,e)=>f({state:seal(s),receipt:f({sourceFrame:s.frame,events:f(e)})});
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export const isStockRukiaShikaiUpJ=s=>states.has(s)&&s.phase==="shikai-up-j";
// F375 grants five actions; endAct F383 revokes them simultaneously.
export function ownsStockRukiaShikaiUpJGrant(s,grant){
 return isStockRukiaShikaiUpJ(s)&&s.frame>=375&&s.frame<383&&["superBisha","upperBisha","upU","groundU","downJ"].includes(grant);
}
export const isStockRukiaShikaiUpJReturn=s=>states.has(s)&&s.phase==="return";
export function readStockRukiaShikaiUpJBody(s){
 if(!isStockRukiaShikaiUpJ(s)||!s.bodyWarm)return null;
 const r=stockSecondJWorldRect(body,s);return f({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
}
export function pushStockRukiaShikaiUpJ(s,push){if(!isStockRukiaShikaiUpJ(s)||!isStockRukiaPushForOwner(push,s))return null;return seal({...s,x:push.xA});}
function animate(s,e,target){
 ++s.frame;s.bodyWarm=s.frame<356||s.frame>=365;
 if(s.frame===354)e.push(emit("shikai-up-j-qi",354,{gain:10}));
 if(s.frame===356)e.push(emit("shikai-up-j-dash",356,{effect:386,sound:18,x:s.x,y:s.y,facing:s.facing}));
 if(s.frame===357)e.push(emit("shikai-up-j-swing",357,{soundId:670}));
 if(s.frame===361){
  const from=s.x,oldFacing=s.facing;
  s.x=target.x+(target.x<50?50:target.x>stage.right-50?-50:50*oldFacing);
  s.y=target.y;s.facing=s.x<target.x?1:-1;
  e.push(emit("shikai-up-j-teleport",361,{from,x:s.x,y:s.y,targetX:target.x,oldFacing,facing:s.facing}),emit("shikai-up-j-slow",361,{ratio:1.5,durationMs:300}));
 }
 if(s.frame===366)e.push(emit("shikai-up-j-swing",366,{soundId:142}),emit("shikai-up-j-swing",366,{soundId:143}));
 if(s.frame===383)s.actionState=40;
 if(s.frame===390){Object.assign(s,{phase:"return",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false,vecX:0,dampingX:0});e.push(emit("shikai-up-j-end",390));}
}
export function pollStockRukiaShikaiUpJ(a,held={},opts={}){
 const {enabled=true,animation=false,constrainedX,speedPlus=.5,target}=opts;
 const fromSword=ownsStockRukiaShikaiSwordGrant(a,"skill2");
 if(!fromSword&&(!isStockRukiaShikaiHost(a)||!["idle","walk"].includes(a.phase))||a.casterOnly||a.y!==stage.playerBottom||!enabled||held.up!==true||held.attack!==true||
  ["left","right","down","jump","dash","skill","super","assist"].some(k=>held[k])||!target||target.y!==stage.playerBottom||!Number.isFinite(target.x)||!Number.isFinite(constrainedX??a.x)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const s={...a,x:(constrainedX??a.x)+(a.vecX+a.vec2X)*speedPlus,vec2X:decay(a.vec2X,.9*speedPlus/.5),vecX:0,vecY:0,dampingX:0,
  phase:"shikai-up-j",pose:"shikai-up-j",frame:353,actionLabel:"砍技2",actionState:11,bodyWarm:false,idleChildFrame:null};
 const e=[emit("shikai-up-j-request",353,fromSword?{from:"shikai-j1",grantFrame:a.frame}:{})];if(animation)animate(s,e,target);return finish(s,e);
}
export function stepStockRukiaShikaiUpJ(a,{animation=false,constrainedX,speedPlus=.5,worldRan=true,target}={}){
 if(!isStockRukiaShikaiUpJ(a))throw TypeError("Expected owned original transformed up J");
 if(!worldRan)return f({state:a,receipt:null});
 const s={...a,x:(constrainedX??a.x)+(a.vecX+a.vec2X)*speedPlus,vecX:decay(a.vecX,a.dampingX*speedPlus/.5),vec2X:decay(a.vec2X,.9*speedPlus/.5)};
 const e=[];if(animation)animate(s,e,target);return finish(s,e);
}
export const isStockRukiaShikaiUpJContact=(c,v)=>hits.has(c)&&(v===undefined||hits.get(c)===v);
const kanHurt=makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.upJCel===1&&isStockRukiaShikaiUpJContact(c,v),hurtTime:500,heavy:false});
const iceHurt=makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.upJCel===2&&isStockRukiaShikaiUpJContact(c,v),hurtTime:500,heavy:true});
export const stockShikaiUpJNarutoHurt=f({1:kanHurt,2:iceHurt});
export const readStockShikaiUpJHurtOwner=v=>kanHurt.ownsVictim(v)?kanHurt:iceHurt.ownsVictim(v)?iceHurt:null;
export function applyStockRukiaShikaiUpJRecoil(a,c){if(walls.get(c)!==a)return a;walls.delete(c);return seal({...a,vec2X:-c.hitVO.hitx*a.facing*1.4,damping2X:.9});}
export function resolveStockRukiaShikaiUpJContact({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 const i=isStockRukiaShikaiUpJ(a)&&(a.frame>=366&&a.frame<=367?1:a.frame===373||a.frame===374?2:0),p=profiles[i];
 if(!p||animationTick!==true||opposingPair!==true||counterContact!==false||
  v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true||v.cachedBodyFrame!==v.frame||v.hitGap!==0||v.canBeHit!==true||v.allowLoseHP!==true||
  v.defending!==false||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||
  (v.hp<=p.hitVO.power&&!isStockRukiaMode40ShikaiUpJPair(a,v)))return null;
 const standing=v.frame===1&&v.actionState===0&&v.actionLabel==="站立";
 const hurt=i===2&&kanHurt.ownsVictim(v)&&v.phase==="hurt"&&v.actionState===21&&v.frame>=1034&&v.frame<=1040;
 if(!(standing||hurt)||v.inAir||v.grounded!==true||v.y!==stage.playerBottom)return null;
 const attackRect=stockSecondJWorldRect(p.attack,a),bodyRect=stockSecondJWorldRect(readNarutoSecondJTargetBody(v.frame),v),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const {hitVO,effect}=p,c=f({kind:"hit",upJCel:i,sourceFrame:a.frame,victimFrame:v.frame,hitVO,hitType:hitVO.hitType,rawDamage:hitVO.power,hpBefore:v.hp,
  hpAfter:Math.max(0,v.hp-hitVO.power),hpLost:Math.min(v.hp,hitVO.power),attackRect:f(attackRect),bodyRect:f(bodyRect),hitRect,
  hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),effect,
  hurtVelocity:f({x:hitVO.hitx*a.facing,y:hitVO.hity-(hitVO.hity<0?6:0)}),ownerQiDelta:hitVO.power*.17,targetQiDelta:hitVO.power*.08});
 hits.set(c,v);if(v.isTouchSide===true&&Math.abs(a.x-v.x)<100)walls.set(c,a);return c;
}
