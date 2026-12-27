// Original transformed #952 招2. Native type-11 breakDef enters ordinary
// stopped hurt directly, without guard chip/stamina or a throw teleport.
import {isStockNarutoDownUHurt} from "./stock-rukia-down-u.mjs";
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {isStockRukiaMode40DownUPair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {isStockNarutoPracticeGuard} from "./stock-rukia-j1-guard.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection,readNarutoSecondJTargetBody,NARUTO_STOPPED_HURT_BODY} from "./stock-second-j.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
import {ownsStockRukiaShikaiGuardGrant} from "./stock-rukia-shikai-guard.mjs";
const f=Object.freeze,states=new WeakSet(),hits=new WeakMap();
const vo=f({id:"zh2",power:50,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true,checkDirect:true});
const attack=f({x:-115/20,y:-1092/20,width:1319*53092/65536/20,height:810*85536/65536/20});
const body=f({x:-227/20,y:-890/20,width:1319*21528/65536/20,height:810*72356/65536/20});
const effect=f({effectClass:"xg_catch_hit",symbolId:397,soundClass:"snd_hit_cache",soundId:25,blendMode:"normal",
 randomRotation:false,followFacing:false,freezeMs:400,defaultFreezeCounter:24});
const seal=s=>{states.add(s);return f(s);};
const emit=(type,frame,more={})=>f({type,frame,...more}),finish=(s,e)=>f({state:seal(s),receipt:f({sourceFrame:s.frame,events:f(e)})});
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export const isStockRukiaShikaiDownU=s=>states.has(s)&&s.phase==="shikai-down-u";
export const isStockRukiaShikaiDownUReturn=s=>states.has(s)&&s.phase==="return";
export function readStockRukiaShikaiDownUBody(s){
 if(!isStockRukiaShikaiDownU(s)||!s.bodyWarm)return null;
 const r=stockSecondJWorldRect(body,s);return f({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
}
export function pushStockRukiaShikaiDownU(s,push){
 if(!isStockRukiaShikaiDownU(s)||!isStockRukiaPushForOwner(push,s))return null;
 return seal({...s,x:push.xA});
}
function animate(s,e){
 ++s.frame;s.bodyWarm=true;
 if(s.frame===443)e.push(emit("shikai-down-u-qi",443,{gain:10}));
 if(s.frame===444||s.frame===461)e.push(emit("shikai-down-u-swing",s.frame,{soundId:s.frame===444?633:229}));
 if(s.frame===451){s.vecX=13.5*s.facing;s.dampingX=0;e.push(emit("shikai-down-u-shadow-start",451));}
 if(s.frame===457){s.dampingX=1.8;e.push(emit("shikai-down-u-shadow-end",457));}
 if(s.frame===459)e.push(emit("shikai-down-u-shine",459,{color:0xffffff,alpha:.3}));
 if(s.frame===464)s.actionState=40;
 if(s.frame===479){Object.assign(s,{frame:479,phase:"return",pose:"idle",actionLabel:"站立",actionState:0,bodyWarm:false,vecX:0,dampingX:0});e.push(emit("shikai-down-u-end",479));}
}
export function pollStockRukiaShikaiDownU(a,held={},opts={}){
 const {enabled=true,animation=false,constrainedX,speedPlus=.5,qi=300}=opts;
 const fromGuard=ownsStockRukiaShikaiGuardGrant(a);
 // A live defense slot is polled before ungranted upper or later jump inputs.
 if(!fromGuard&&(!isStockRukiaShikaiHost(a)||a.phase!=="idle")||a.casterOnly||a.y!==stage.playerBottom||!enabled||held.down!==true||held.skill!==true||
  (fromGuard?held.assist||held.attack||held.super&&qi===300:["left","right","up","jump","attack","dash","super","assist"].some(k=>held[k]))||!Number.isFinite(constrainedX??a.x)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const s={...a,x:(constrainedX??a.x)+(a.vecX+a.vec2X)*speedPlus,vec2X:decay(a.vec2X,.9*speedPlus/.5),vecX:0,vecY:0,dampingX:0,
  defenseActive:false,defenseHiting:false,isDefensing:false,phase:"shikai-down-u",pose:"shikai-down-u",frame:442,actionLabel:"招2",actionState:11,bodyWarm:false,idleChildFrame:null};
 const e=[emit("shikai-down-u-request",442,fromGuard?{from:"shikai-guard",grantFrame:a.frame}:{})];if(animation)animate(s,e);return finish(s,e);
}
export function stepStockRukiaShikaiDownU(a,{animation=false,constrainedX,speedPlus=.5,worldRan=true}={}){
 if(!isStockRukiaShikaiDownU(a))throw TypeError("Expected original transformed down U");
 if(!worldRan)return f({state:a,receipt:null});
 const s={...a,x:(constrainedX??a.x)+(a.vecX+a.vec2X)*speedPlus,vecX:decay(a.vecX,a.dampingX*speedPlus/.5),vec2X:decay(a.vec2X,.9*speedPlus/.5)};
 const e=[];if(animation)animate(s,e);return finish(s,e);
}
export const isStockRukiaShikaiDownUContact=(c,v)=>hits.has(c)&&(v===undefined||hits.get(c)===v);
export function resolveStockRukiaShikaiDownUContact({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 if(!isStockRukiaShikaiDownU(a)||![462,463].includes(a.frame)||animationTick!==true||opposingPair!==true||counterContact!==false||
  v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true||v.grounded!==true||v.inAir===true||v.y!==stage.playerBottom||
  v.cachedBodyFrame!==v.frame||v.canBeHit!==true||v.hitGap!==0||v.allowLoseHP!==true||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||
  v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||(v.hp<=50&&!isStockRukiaMode40DownUPair(a,v)))return null;
 const guard=isStockNarutoPracticeGuard(v)&&v.actionState===20;
 const local=guard?readStockGuardBody(v.frame):isStockNarutoDownUHurt(v)&&v.actionState===21&&v.frame===1033?NARUTO_STOPPED_HURT_BODY:v.actionState===0&&v.frame===1||v.actionState===21&&v.frame>=1034&&v.frame<=1040?readNarutoSecondJTargetBody(v.frame):null;
 const attackRect=stockSecondJWorldRect(attack,a),bodyRect=stockSecondJWorldRect(local,v),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const c=f({kind:"hit",sourceFrame:a.frame,victimFrame:v.frame,hitVO:vo,hitType:11,rawDamage:50,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-50),hpLost:Math.min(50,v.hp),
  attackRect:f(attackRect),bodyRect:f(bodyRect),hitRect,hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
  effect,hurtVelocity:f({x:0,y:0}),ownerQiDelta:8.5,targetQiDelta:4,bypassedGuard:guard&&v.defenseActive===true});
 hits.set(c,v);return c;
}
