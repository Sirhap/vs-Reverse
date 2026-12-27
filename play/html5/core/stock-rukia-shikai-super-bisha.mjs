import {ownsStockRukiaShikaiSwordGrant} from "./stock-rukia-shikai-j1.mjs";
import {ownsStockRukiaShikaiUpJGrant} from "./stock-rukia-shikai-up-j.mjs";
import {ownsStockRukiaShikaiGuardGrant} from "./stock-rukia-shikai-guard.mjs";
import {ownsStockRukiaShikaiDashBisha} from "./stock-rukia-dash.mjs";
// #952 original S+I. The first ICE, moving magic column, and final magic fly
// have separate source markers and signed reaction ownership.
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {ownsShikaiIncomingContact,isStockRukiaMode40ShikaiSuperBishaPair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
import {admitsStockRukiaJumpFloor} from "./stock-rukia-jump.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {makeStockNarutoLaunchedHurt} from "./stock-rukia-ground-launcher-hit.mjs";
const f=Object.freeze,states=new WeakSet(),hits=new WeakMap(),walls=new WeakMap();
const body=(x,y)=>f({x:(x-11)/20,y:(y-474)/20,width:1319*21528/65536/20,height:810*72356/65536/20});
const early=body(-216,-416),late=body(-66,-416);
const box=(b,c,x,y)=>f({x:(x-11)/20,y:(y-474+1319*b/65536)/20,width:810*c/65536/20,height:-1319*b/65536/20});
const first=box(-94935,241608,534,507),middle=[box(-134784,527538,-151,451),box(-109092,593408,301,453),box(-109092,684934,292,453),box(-134784,966726,318,451),box(-98896,1056849,372,436)],last=box(-98896,1114694,372,436);
const ice=f({effectClass:"XG_ice",symbolId:765,soundClass:"snd_hit_ice",soundId:13,blendMode:"add",specialEffectId:"ice_ing",freezeMs:400,defaultFreezeCounter:24,shine:f({color:0xa3e5f5,alpha:.2}),shake:f({y:6})});
const magic=f({effectClass:"XG_mfdj",symbolId:690,soundClass:"snd_hit2",soundId:3,blendMode:"add",randRotate:true,followFacing:false,freezeMs:50,defaultFreezeCounter:3});
const vo=(id,power,hitType,hurtTime,hurtType)=>f({id,power,hitType,hitx:10,hity:0,hurtTime,hurtType,isBreakDef:false});
const profiles=f({1:f({hitVO:vo("cbs1",150,8,1000,0),effect:ice}),2:f({hitVO:vo("cbs",100,4,1000,0),effect:magic}),3:f({hitVO:vo("cbs2",100,4,0,1),effect:magic})});
const seal=s=>{states.add(s);return f(s);},ev=(type,frame,more={})=>f({type,frame,...more}),finish=(s,e)=>f({state:seal(s),receipt:f({sourceFrame:s.frame,events:f(e)})});
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export const isStockRukiaShikaiSuperBisha=s=>states.has(s)&&s.phase==="shikai-super-bisha";
export const isStockRukiaShikaiSuperBishaReturn=s=>states.has(s)&&s.phase==="return";
export function readStockRukiaShikaiSuperBishaBody(s){
 if(!isStockRukiaShikaiSuperBisha(s)||!s.bodyWarm)return null;
 const r=stockSecondJWorldRect(s.frame<800?early:late,s);return f({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
}
export function pushStockRukiaShikaiSuperBisha(s,push){return isStockRukiaShikaiSuperBisha(s)&&isStockRukiaPushForOwner(push,s)?seal({...s,x:push.xA}):null;}
function animate(s,e){
 if(s.hitGap>0){s.hitGap--;s.allowBeHit=s.canBeHit=s.hitGap===0;}
 ++s.frame;s.bodyWarm=s.frame<800||s.frame>=869;
 if(s.frame===801){s.casterOnly=true;e.push(ev("super-bisha-start",801,{face:"bsface2",focusOne:true,effect:841,sound:4}));}
 if(s.frame===868){s.casterOnly=false;s.steel=true;e.push(ev("super-bisha-end",868),ev("steel",868,{on:true,super:false,color:0xffffff}));}
 if(s.frame===870)e.push(ev("shikai-super-swing",870,{soundId:851}),ev("super-swing",870,{sound:330}));
 if(s.frame===876)e.push(ev("super-shine",876,{color:7393520,alpha:.2}));
 if(s.frame===877)e.push(ev("super-shine",877,{color:0xffffff,alpha:.3}));
 if(s.frame===895){s.steel=false;s.actionState=40;e.push(ev("steel",895,{on:false}));}
 if(s.frame===911){Object.assign(s,{phase:"return",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false,vecX:0});e.push(ev("shikai-super-bisha-end",911));}
}
export function pollStockRukiaShikaiSuperBisha(a,held={},opts={}){
 const {enabled=true,animation=false,constrainedX,speedPlus=.5,qi}=opts;
 const fromDash=ownsStockRukiaShikaiDashBisha(a),fromGuard=ownsStockRukiaShikaiGuardGrant(a),fromUpJ=ownsStockRukiaShikaiUpJGrant(a,"superBisha"),fromSword=ownsStockRukiaShikaiSwordGrant(a,"bishaSUPER");
 // A signed stationary guard on an authored platform is grounded too.
 // This source S+I is stationary; moving platform departures remain separate.
 const floor=a?.y===stage.playerBottom||fromGuard&&a.vecX===0&&a.vec2X===0&&admitsStockRukiaJumpFloor(a.x,a.y,true);
 if(!fromDash&&!fromGuard&&!fromUpJ&&!fromSword&&(!isStockRukiaShikaiHost(a)||a.phase!=="idle")||a.casterOnly||!floor||!enabled||held.super!==true||held.down!==true||held.assist||qi!==300||!Number.isFinite(constrainedX??a.x)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const s={...a,x:(constrainedX??a.x)+(a.vecX+a.vec2X)*speedPlus,vec2X:decay(a.vec2X,.9*speedPlus/.5),vecX:0,vecY:0,
  cross:false,hitGap:0,allowBeHit:true,canBeHit:true,isApplyG:true,childFrame:null,defenseActive:false,defenseHiting:false,isDefensing:false,phase:"shikai-super-bisha",pose:"shikai-super-bisha",frame:798,actionLabel:"超必杀",actionState:13,bodyWarm:false,idleChildFrame:null,steel:false,superSteel:false,qi:0};
 const e=[ev("shikai-super-bisha-request",798,{qiBefore:qi,qiAfter:0,...(fromDash||fromGuard||fromUpJ||fromSword?{from:fromDash?"shikai-dash":fromGuard?"shikai-guard":fromUpJ?"shikai-up-j":"shikai-j1",grantFrame:a.frame}:{})}),ev("super-swing",798,{sound:330})];if(animation)animate(s,e);return finish(s,e);
}
export function stepStockRukiaShikaiSuperBisha(a,{animation=false,constrainedX,speedPlus=.5,worldRan=true}={}){
 if(!isStockRukiaShikaiSuperBisha(a))throw TypeError("Expected signed transformed S+I");
 if(!worldRan&&!a.casterOnly)return f({state:a,receipt:null});
 const s=a.casterOnly?{...a}:{...a,x:(constrainedX??a.x)+a.vec2X*speedPlus,vec2X:decay(a.vec2X,(a.damping2X??.9)*speedPlus/.5)};
 const e=[];if(animation)animate(s,e);return finish(s,e);
}
export function applyStockRukiaShikaiSuperSteelHit(a,c){
 if(!isStockRukiaShikaiSuperBisha(a)||!a.steel||!ownsShikaiIncomingContact(c,a)||c.kind!=="steel")throw TypeError("Signed Rukia steel contact required");
 return seal({...a,hitGap:4,allowBeHit:false,canBeHit:false,vec2X:c.hurtVelocity.x,damping2X:.6});
}
export const isStockRukiaShikaiSuperBishaHit=(c,v)=>hits.has(c)&&(v===undefined||hits.get(c)===v);
const iceHurt=makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.superCel===1&&isStockRukiaShikaiSuperBishaHit(c,v),hurtTime:1000,heavy:true});
const magicHurt=makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.superCel===2&&isStockRukiaShikaiSuperBishaHit(c,v),hurtTime:1000,heavy:false});
export const stockShikaiSuperBishaNarutoHurt=f({1:iceHurt,2:magicHurt});
export const readStockShikaiSuperBishaHurtOwner=v=>iceHurt.ownsVictim(v)?iceHurt:magicHurt.ownsVictim(v)?magicHurt:null;
export function applyStockRukiaShikaiSuperBishaRecoil(a,c){if(walls.get(c)!==a)return a;walls.delete(c);return seal({...a,vec2X:-14*a.facing,damping2X:.9});}
export function resolveStockRukiaShikaiSuperBishaHit({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 const i=isStockRukiaShikaiSuperBisha(a)&&!a.casterOnly&&(a.frame>=876&&a.frame<=877?1:a.frame>=878&&a.frame<=887?2:a.frame>=888&&a.frame<=891?3:0),p=profiles[i];
 if(!p||animationTick!==true||opposingPair!==true||counterContact!==false||v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true||v.cachedBodyFrame!==v.frame||v.hitGap!==0||v.canBeHit!==true||v.allowLoseHP!==true||
  v.defending!==false||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||(v.hp<=p.hitVO.power&&!isStockRukiaMode40ShikaiSuperBishaPair(a,v))||v.inAir||v.grounded!==true||v.y!==stage.playerBottom)return null;
 const standing=v.frame===1&&v.actionState===0&&v.actionLabel==="站立",hurt=!!readStockShikaiSuperBishaHurtOwner(v)&&v.phase==="hurt"&&v.actionState===21&&v.frame>=1034&&v.frame<=1040;
 if(!(standing||hurt&&i>1))return null;
 const marker=i===1?first:i===2?middle[Math.floor((a.frame-878)/2)]:last;
 const attackRect=f(stockSecondJWorldRect(marker,a)),bodyRect=f(stockSecondJWorldRect(readNarutoSecondJTargetBody(v.frame),v)),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const {hitVO,effect}=p,c=f({kind:"hit",superCel:i,sourceFrame:a.frame,victimFrame:v.frame,hitVO,hitType:hitVO.hitType,rawDamage:hitVO.power,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-hitVO.power),hpLost:Math.min(v.hp,hitVO.power),attackRect,bodyRect,hitRect,
  hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),effect,hurtVelocity:f({x:10*a.facing,y:0}),ownerQiDelta:0,targetQiDelta:hitVO.power*.08});
 hits.set(c,v);if(v.isTouchSide===true&&Math.abs(a.x-v.x)<100)walls.set(c,a);return c;
}
