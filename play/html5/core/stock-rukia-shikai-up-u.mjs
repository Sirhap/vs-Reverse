import {ownsStockRukiaShikaiSwordGrant} from "./stock-rukia-shikai-j1.mjs";
import {ownsStockRukiaShikaiUpJGrant} from "./stock-rukia-shikai-up-j.mjs";
import {ownsStockRukiaShikaiDownJGrant} from "./stock-rukia-shikai-down-j.mjs";
// Original #952 招3. Its F499–509 has NO body marker; the two attack markers
// remain autonomous source geometry, then F510 restores a different #510 body.
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {isStockRukiaMode40ShikaiUpUPair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {makeStockNarutoLaunchedHurt} from "./stock-rukia-ground-launcher-hit.mjs";
const f=Object.freeze,states=new WeakSet(),returns=new WeakSet(),hits=new WeakMap(),walls=new WeakMap();
const marker=(sx,sy,x,y)=>f({x:(x-11)/20,y:(y-474)/20,width:1319*sx/65536/20,height:810*sy/65536/20});
const poses=f({early:marker(21528,72356,-216,-416),late:marker(21528,72356,-316,-616)});
const kan=f({effectClass:"XG_kan2",symbolId:519,soundClass:"snd_kan1",soundId:27,blendMode:"add",randRotate:true,followFacing:false,freezeMs:50,defaultFreezeCounter:3});
const ice=f({effectClass:"XG_ice",symbolId:765,soundClass:"snd_hit_ice",soundId:13,blendMode:"add",specialEffectId:"ice_ing",freezeMs:400,defaultFreezeCounter:24,shine:f({color:0xa3e5f5,alpha:.2}),shake:f({y:6})});
const profiles=f({
 1:f({attack:marker(54828,224411,-63,-756),hitVO:f({id:"zh3",power:40,hitType:1,hitx:10,hity:-12,hurtTime:600,hurtType:0,isBreakDef:false}),effect:kan}),
 2:f({attack:marker(91176,153774,-1353,-587),hitVO:f({id:"zh31",power:90,hitType:8,hitx:-10,hity:15,hurtTime:0,hurtType:1,isBreakDef:false}),effect:ice}),
});
const emit=(type,frame,more={})=>f({type,frame,...more}),seal=s=>{states.add(s);return f(s);};
const finish=(s,e)=>f({state:seal(s),receipt:f({sourceFrame:s.frame,events:f(e)})});
export const isStockRukiaShikaiUpU=s=>states.has(s)&&s.phase==="shikai-up-u";
export const takeStockRukiaShikaiUpUReturn=s=>returns.delete(s);
export const isStockRukiaShikaiUpUReturn=s=>returns.has(s);
export function readStockRukiaShikaiUpUBody(s){
 if(!isStockRukiaShikaiUpU(s)||!s.bodyWarm)return null;
 const r=stockSecondJWorldRect(s.frame<499?poses.early:poses.late,s);return f({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
}
export function pushStockRukiaShikaiUpU(s,push){
 if(!isStockRukiaShikaiUpU(s)||!isStockRukiaPushForOwner(push,s))return null;
 return seal({...s,x:push.xA});
}
function animate(s,e){
 ++s.frame;s.bodyWarm=s.frame<499||s.frame>=510;
 if(s.frame===493)e.push(emit("shikai-up-u-qi",493,{gain:10}));
 if(s.frame===497)e.push(emit("shikai-up-u-swing",497,{soundId:729}),emit("shikai-up-u-swing",497,{soundId:651}));
 if(s.frame===499){Object.assign(s,{vecX:20*s.facing,vecY:-20,dampingX:0,dampingY:0});e.push(emit("shikai-up-u-launch",499));}
 if(s.frame===504)Object.assign(s,{dampingX:2,dampingY:2});
 if(s.frame===510)s.actionState=40;
 if(s.frame===525){
  Object.assign(s,{phase:"return",pose:"jump",actionLabel:"落",actionState:0,bodyWarm:false,vecX:0,dampingX:0});
  returns.add(s);e.push(emit("shikai-up-u-fall",525));
 }
}
export function pollStockRukiaShikaiUpU(a,held={},opts={}){
 const {enabled=true,animation=false,camera,speedPlus=.5}=opts;
 const fromDownJ=ownsStockRukiaShikaiDownJGrant(a,"upU"),fromUpJ=ownsStockRukiaShikaiUpJGrant(a,"upU"),fromSword=ownsStockRukiaShikaiSwordGrant(a,"zhao3");
 if(!fromDownJ&&!fromUpJ&&!fromSword&&(!isStockRukiaShikaiHost(a)||!["idle","walk"].includes(a.phase))||a.casterOnly||a.y!==stage.playerBottom||!enabled||held.up!==true||held.skill!==true||
  ["left","right","down","jump","attack","dash","super","assist"].some(k=>held[k])||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const physics=stepStockJumpPhysics(createStockJump("rukia_shikai",{...a,damping2X:.9,gravity:4}),{camera,speedPlus});
 if(physics.inAir)return null;
 const s={...physics,phase:"shikai-up-u",pose:"shikai-up-u",frame:492,actionLabel:"招3",actionState:11,bodyWarm:false,
  vecX:0,vecY:0,dampingX:0,dampingY:0,idleChildFrame:null};
 const e=[emit("shikai-up-u-request",492,fromDownJ||fromUpJ||fromSword?{from:fromDownJ?"shikai-down-j":fromUpJ?"shikai-up-j":"shikai-j1",grantFrame:a.frame}:{})];if(animation)animate(s,e);return finish(s,e);
}
export function stepStockRukiaShikaiUpU(a,{animation=false,camera,speedPlus=.5,worldRan=true}={}){
 if(!isStockRukiaShikaiUpU(a))throw TypeError("Expected owned #952 up U");
 if(!worldRan)return f({state:a,receipt:null});
 const s=stepStockJumpPhysics(a,{camera,speedPlus}),e=[];if(animation)animate(s,e);return finish(s,e);
}
export const isStockRukiaShikaiUpUContact=(c,v)=>hits.has(c)&&(v===undefined||hits.get(c)===v);
export const stockShikaiUpUNarutoHurt=makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.upUCel===1&&isStockRukiaShikaiUpUContact(c,v),hurtTime:600,heavy:false});
export function applyStockRukiaShikaiUpURecoil(a,c){
 if(walls.get(c)!==a)return a;walls.delete(c);return seal({...a,vec2X:-c.hitVO.hitx*a.facing*1.4,damping2X:.9});
}
export function resolveStockRukiaShikaiUpUContact({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 const i=isStockRukiaShikaiUpU(a)&&(a.frame>=500&&a.frame<=502?1:a.frame>=508&&a.frame<=509?2:0),p=profiles[i];
 if(!p||animationTick!==true||opposingPair!==true||counterContact!==false||
  v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true||v.cachedBodyFrame!==v.frame||v.hitGap!==0||v.canBeHit!==true||v.allowLoseHP!==true||
  v.defending!==false||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||
  (v.hp<=p.hitVO.power&&!isStockRukiaMode40ShikaiUpUPair(a,v)))return null;
 const standing=v.frame===1&&v.actionState===0&&v.actionLabel==="站立"&&!v.inAir&&v.grounded===true&&v.y===stage.playerBottom;
 const launched=stockShikaiUpUNarutoHurt.ownsVictim(v)&&v.phase==="hurt"&&v.actionState===21&&v.inAir===true&&v.frame>=1034&&v.frame<=1040;
 if(!(standing||launched&&i===2))return null;
 const attackRect=stockSecondJWorldRect(p.attack,a),bodyRect=stockSecondJWorldRect(readNarutoSecondJTargetBody(v.frame),v),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const {hitVO,effect}=p,c=f({kind:"hit",upUCel:i,sourceFrame:a.frame,victimFrame:v.frame,hitVO,hitType:hitVO.hitType,rawDamage:hitVO.power,hpBefore:v.hp,
  hpAfter:Math.max(0,v.hp-hitVO.power),hpLost:Math.min(v.hp,hitVO.power),attackRect:f(attackRect),bodyRect:f(bodyRect),hitRect,
  hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),effect,
  hurtVelocity:f({x:hitVO.hitx*a.facing,y:hitVO.hity-(v.inAir&&hitVO.hity<=0?3:!v.inAir&&hitVO.hity<0?6:0)}),
  ownerQiDelta:Math.min(15,hitVO.power*.17),targetQiDelta:hitVO.power*.08});
 hits.set(c,v);if(v.isTouchSide===true&&Math.abs(a.x-v.x)<100)walls.set(c,a);return c;
}
