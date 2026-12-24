import {ownsStockRukiaShikaiUpJGrant} from "./stock-rukia-shikai-up-j.mjs";
import {ownsStockRukiaShikaiDownJGrant} from "./stock-rukia-shikai-down-j.mjs";
import {ownsStockRukiaShikaiDashBisha} from "./stock-rukia-dash.mjs";
// #952 original W+I (上必杀), distinct from ground and super bisha.
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {ownsShikaiIncomingContact,isStockRukiaMode40ShikaiUpperBishaPair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";

const f=Object.freeze,states=new WeakSet(),hits=new WeakMap(),used=new WeakSet();
const marker=(sx,sy,x,y)=>f({x:(x-11)/20,y:(y-474)/20,width:1319*sx/65536/20,height:810*sy/65536/20});
const body=marker(21528,72356,-56,-416);
const attack=f({x:(-1122-11+810*(-2)/65536)/20,y:(-5522-474)/20,width:(1319*113620+810*2)/65536/20,height:810*497124/65536/20});
const hitVO=f({id:"sbs",power:300,hitType:8,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false});
const effect=f({effectClass:"XG_ice",symbolId:765,soundClass:"snd_hit_ice",soundId:13,blendMode:"add",specialEffectId:"ice_ing",freezeMs:400,defaultFreezeCounter:24,shine:f({color:0xa3e5f5,alpha:.2}),shake:f({y:6})});
const seal=s=>{states.add(s);return f(s);},ev=(type,frame,more={})=>f({type,frame,...more}),finish=(s,e)=>f({state:seal(s),receipt:f({sourceFrame:s.frame,events:f(e)})});
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export const isStockRukiaShikaiUpperBisha=s=>states.has(s)&&s.phase==="shikai-upper-bisha";
export const isStockRukiaShikaiUpperBishaReturn=s=>states.has(s)&&s.phase==="return";
export function readStockRukiaShikaiUpperBishaBody(s){
 if(!isStockRukiaShikaiUpperBisha(s)||!s.bodyWarm)return null;
 const r=stockSecondJWorldRect(body,s);return f({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
}
export function pushStockRukiaShikaiUpperBisha(s,push){return isStockRukiaShikaiUpperBisha(s)&&isStockRukiaPushForOwner(push,s)?seal({...s,x:push.xA}):null;}
function animate(s,e){
 if(s.hitGap>0){s.hitGap--;s.allowBeHit=s.canBeHit=s.hitGap===0;}
 ++s.frame;s.bodyWarm=s.frame>=731;
 if(s.frame===684){s.casterOnly=true;e.push(ev("upper-bisha-voice",684,{soundId:330,segment:726}),ev("bisha-start",684,{sound:8,face:"bsface2",focusOne:false}));}
 if(s.frame===731){s.casterOnly=false;s.steel=s.superSteel=true;e.push(ev("bisha-end",731),ev("steel",731,{on:true,super:true,color:0xffff00}));}
 if(s.frame===739)e.push(ev("upper-bisha-voice",739,{soundId:330,segment:785}),ev("shine",739,{color:2679032}));
 if(s.frame===756){s.steel=s.superSteel=false;s.actionState=40;e.push(ev("steel",756,{on:false}));}
 if(s.frame===772){Object.assign(s,{phase:"return",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false,vecX:0,dampingX:0});e.push(ev("shikai-upper-bisha-end",772));}
}
export function pollStockRukiaShikaiUpperBisha(a,held={},opts={}){
 const {enabled=true,animation=false,constrainedX,speedPlus=.5,qi}=opts;
 const fromDash=ownsStockRukiaShikaiDashBisha(a),fromDownJ=ownsStockRukiaShikaiDownJGrant(a,"upperBisha"),fromUpJ=ownsStockRukiaShikaiUpJGrant(a,"upperBisha");
 if(!fromDash&&!fromDownJ&&!fromUpJ&&(!isStockRukiaShikaiHost(a)||!["idle","walk"].includes(a.phase))||a.casterOnly||a.y!==stage.playerBottom||!enabled||held.super!==true||held.up!==true||
  ["down","jump","attack","skill","dash","assist"].some(k=>held[k])||!Number.isFinite(qi)||qi<100||qi>300||!Number.isFinite(constrainedX??a.x)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const s={...a,x:(constrainedX??a.x)+(a.vecX+a.vec2X)*speedPlus,vec2X:decay(a.vec2X,.9*speedPlus/.5),vecX:0,vecY:0,dampingX:0,
  cross:false,hitGap:0,allowBeHit:true,canBeHit:true,isApplyG:true,childFrame:null,phase:"shikai-upper-bisha",pose:"shikai-upper-bisha",frame:682,actionLabel:"上必杀",actionState:12,bodyWarm:false,idleChildFrame:null,steel:false,superSteel:false,qi:qi-100};
 const e=[ev("shikai-upper-bisha-request",682,{qiBefore:qi,qiAfter:s.qi,...(fromDash||fromDownJ||fromUpJ?{from:fromDash?"shikai-dash":fromDownJ?"shikai-down-j":"shikai-up-j",grantFrame:a.frame}:{})})];if(animation)animate(s,e);return finish(s,e);
}
export function stepStockRukiaShikaiUpperBisha(a,{animation=false,constrainedX,speedPlus=.5,worldRan=true}={}){
 if(!isStockRukiaShikaiUpperBisha(a))throw TypeError("Expected signed transformed upper I");
 if(!worldRan&&!a.casterOnly)return f({state:a,receipt:null});
 const s=a.casterOnly?{...a}:{...a,x:(constrainedX??a.x)+(a.vecX+a.vec2X)*speedPlus,vecX:decay(a.vecX,a.dampingX*speedPlus/.5),vec2X:decay(a.vec2X,(a.damping2X??.9)*speedPlus/.5)};
 const e=[];if(animation)animate(s,e);return finish(s,e);
}
export function applyStockRukiaShikaiUpperSteelHit(a,c){
 if(!isStockRukiaShikaiUpperBisha(a)||!a.steel||!ownsShikaiIncomingContact(c,a)||c.kind!=="steel")throw TypeError("Signed Rukia steel contact required");
 return seal({...a,hitGap:4,allowBeHit:false,canBeHit:false});
}
export const isStockRukiaShikaiUpperBishaHit=(c,v)=>hits.has(c)&&(v===undefined||hits.get(c)?.v===v);
export function applyStockRukiaShikaiUpperBishaRecoil(a,c){
 const h=hits.get(c);if(h?.a!==a||used.has(c)||!h.wall)return a;
 used.add(c);return seal({...a,vec2X:-14*a.facing,damping2X:.9});
}
export function resolveStockRukiaShikaiUpperBishaHit({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 const p=isStockRukiaShikaiUpperBisha(a)&&!a.casterOnly&&a.frame>=739&&a.frame<=741?attack:null;
 if(!p||animationTick!==true||opposingPair!==true||counterContact!==false||v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true||v.cachedBodyFrame!==v.frame||v.hitGap!==0||v.canBeHit!==true||v.allowLoseHP!==true||
  v.defending!==false||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||(v.hp<=300&&!isStockRukiaMode40ShikaiUpperBishaPair(a,v))||
  v.inAir||v.grounded!==true||v.y!==stage.playerBottom||!(v.frame===1&&v.actionState===0&&v.actionLabel==="站立"))return null;
 const attackRect=f(stockSecondJWorldRect(p,a)),bodyRect=f(stockSecondJWorldRect(readNarutoSecondJTargetBody(v.frame),v)),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const c=f({kind:"hit",sourceFrame:a.frame,victimFrame:v.frame,hitVO,hitType:8,rawDamage:300,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-300),hpLost:Math.min(v.hp,300),attackRect,bodyRect,hitRect,
  hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),effect,hurtVelocity:f({x:10*a.facing,y:-16}),ownerQiDelta:0,targetQiDelta:20});
 hits.set(c,{a,v,wall:v.isTouchSide===true&&Math.abs(a.x-v.x)<100});return c;
}
