import {hasNeixuDashBishaGrant} from "./stock-ichigo-neixu-dash.mjs";
import {hasNeixuGuardGrant} from "./stock-ichigo-neixu-guard.mjs";
// #729 I / W+I: original cut-in and two stationary, independently owned attackers.
import {isOriginalIchigoNeixuBisha,isOriginalIchigoNeixuSuperBisha} from "./original-stock-ichigo-neixu.mjs";
import {hasIchigoNeixuGroundGrant} from "./stock-ichigo-neixu-first-j.mjs";
import {hasNeixuDirectionGrant} from "./stock-ichigo-neixu-direction-j.mjs";
import {hasNeixuDownUGrant} from "./stock-ichigo-neixu-down-u.mjs";
import {hasNeixuGroundProjectileGrant} from "./stock-ichigo-neixu-ground-projectiles.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,states=new WeakMap(),children=new WeakMap(),issued=new WeakSet(),own=(w,p,s)=>(w.set(s,p),F(s));
const def=F({neutral:F({start:695,cut:697,back:717,fire:721,end:746,idle:754,symbol:496,terminal:25,voice:713,energy:716}),upper:F({start:777,cut:779,back:797,fire:799,end:820,idle:825,symbol:518,terminal:13,voice:796,energy:799}),super:F({start:838,cut:839,back:870,end:1007,idle:1007})});
const vo=(id,x,y)=>F({id,power:270,hitType:5,hitx:x,hity:y,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
const hit=F({496:vo("bs",15,-5),518:vo("sbs",2,-10)});
export const ownsNeixuBisha=(p,s)=>(isOriginalIchigoNeixuBisha(p)||isOriginalIchigoNeixuSuperBisha(p))&&states.get(s)===p;
export function enterNeixuBisha(e,a,input,c){
 const p=input.down?e?.neixuSuperBisha:e?.neixuBisha;if(!(input.down?isOriginalIchigoNeixuSuperBisha(p):isOriginalIchigoNeixuBisha(p))||c.mode!==40||c.actionEnabled===false||a.slot!=="p2"||a.actorSymbol!==729||!a.alive||!a.grounded||a.inAir||!input.super||input.down&&input.up||a.qi<(input.down?300:100))return null;
 const kind=input.down?"super":input.up?"upper":"neutral",d=def[kind],label=kind==="super"?"超必杀":kind==="upper"?"上必杀":"必杀",j=a.active==="zero-neixu-j"?a.zeroNeixuJ:a.candidateJ;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),chain=["zero-neixu-j","candidate-j"].includes(a.active)&&j?.frame===a.frame&&hasIchigoNeixuGroundGrant(j,label),
 direction=a.active==="neixu-direction-j"&&a.frame===a.neixuDirectionJ?.frame&&hasNeixuDirectionGrant(e.neixuDirectionJ,a.neixuDirectionJ,label),
 down=a.active==="neixu-down-u"&&a.frame===a.neixuDownU?.frame&&hasNeixuDownUGrant(e.neixuDownU,a.neixuDownU,label);
 const checker=a.active==="neixu-ground-projectile"&&a.frame===a.neixuGroundProjectile?.frame&&hasNeixuGroundProjectileGrant(e.neixuGroundProjectiles,a.neixuGroundProjectile,label);
 if(!free&&!chain&&!direction&&!down&&!checker&&!hasNeixuDashBishaGrant(a)&&!(kind==="super"&&hasNeixuGuardGrant(a)))return null;
 return own(states,p,{id:a.id,actorSymbol:729,kind,phase:"cast",pose:"bisha",actionLabel:label,frame:d.start,actionState:12,x:a.x+(a.vecX??0)*(c.speedPlus??.5),y:a.y,facing:a.facing,qi:a.qi-(kind==="super"?300:100),vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,bodyWarm:true,cues:[],fire:false,shine:0});
}
export function stepNeixuBisha(p,s,animation){
 if(!ownsNeixuBisha(p,s)||s.phase!=="cast")return null;const d=def[s.kind],f=s.frame+Number(animation);
 if(s.kind==="super"){
  const shot=f>=874&&f<=937&&(f-874)%7===0&&animation,fireKind=shot?((f-874)/7%2===0?"cbs1":"cbs2"):null;
  return own(states,p,{...s,frame:f===1007?1:f,phase:f===1007?"idle":"cast",pose:f===1007?"idle":"bisha",actionLabel:f===1007?"站立":s.actionLabel,actionState:f===1007?0:12,casterOnly:f>=839&&f<870||f>=943&&f<984,focusOne:f>=839&&f<870,bodyWarm:f===1007||!!p.bodyArea(f,s.x,s.y,s.facing),cues:animation?(f===985?[985,1985]:shot?[874]:[840,873,943].includes(f)?[f]:[]):[],fire:false,fireKind,shine:animation&&(shot||f===985)?0xff0000:0,vecX:f===985&&animation?45*s.facing:s.vecX,dampingX:f===996&&animation?9:s.dampingX,isCross:f>=985&&f<996});
 }

 return own(states,p,{...s,frame:f===d.idle?1:f,phase:f===d.idle?"idle":"cast",pose:f===d.idle?"idle":"bisha",actionLabel:f===d.idle?"站立":s.actionLabel,actionState:f===d.idle?0:f>=d.end?40:12,casterOnly:f>=d.cut&&f<d.back,bodyWarm:f<d.cut||f>=d.back,cues:animation&&[d.voice,d.energy].includes(f)?[f]:[],fire:animation&&f===d.fire,shine:animation&&f===d.fire?0xff0000:0});
}
export function fireNeixuBishaChild(p,s,a,tick){
 if(!ownsNeixuBisha(p,s)||!s.fire||issued.has(s)||a.actorSymbol!==729||a.frame!==s.frame||s.id!==a.id)return null;const d=def[s.kind],at=p.attackerPlacement(d.symbol);if(!at)return null;
 issued.add(s);return own(children,p,{symbol:d.symbol,id:s.kind+tick,frame:1,birthTick:tick,facing:s.facing,x:s.x+at.ownerOffset+at.x*s.facing,y:s.y+at.y,terminal:d.terminal});
}
export function stepNeixuBishaChild(p,s,{animation=false}={}){
 if(children.get(s)!==p)return null;const f=s.frame+Number(animation);return f>=s.terminal?null:own(children,p,{...s,frame:f});
}
export function sampleNeixuBishaChild(p,s,a,body,world){
 if(children.get(s)!==p||!world.animation||a.slot!=="p1"||a.id!=="ichigo"||!a.alive||a.canBeHit===false||a.isAllowBeHit===false||a.hitGap>0||a.cachedBodyFrame!==a.frame||!body)return null;
 const m=p.attackerArea(s.symbol,s.frame,s.x,s.y,s.facing),rect=m&&intersectStockBodies(m,body);return rect?F({hitVO:hit[s.symbol],sourceFrame:s.frame,detachedSymbol:s.symbol,rect,neixuBishaChild:true}):null;
}

export function moveNeixuBisha(p,s,a,{speedPlus=.5,constrainedX=a.x}={}){if(!ownsNeixuBisha(p,s))return null;return own(states,p,{...s,x:constrainedX+(s.vecX??0)*speedPlus,y:a.y,vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-(s.dampingX??0))});}
export function sampleNeixuSuperFinish(p,s,a,target){
 if(!ownsNeixuBisha(p,s)||s.kind!=="super"||a.frame!==s.frame||!target)return null;
 const m=p.attackArea(s.frame,a.x,a.y,a.facing),rect=m&&intersectStockBodies(m,target);return rect?F({hitVO:F({id:"cbs",power:100,hitType:5,hitx:5,hity:-10,hurtTime:0,hurtType:1,isBreakDef:true,isBisha:true}),rect,neixuBishaFinish:true}):null;
}
