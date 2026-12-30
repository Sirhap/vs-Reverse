// #729 I / W+I: original cut-in and two stationary, independently owned attackers.
import {isOriginalIchigoNeixuBisha} from "./original-stock-ichigo-neixu.mjs";
import {hasIchigoNeixuGroundGrant} from "./stock-ichigo-neixu-first-j.mjs";
import {hasNeixuDirectionGrant} from "./stock-ichigo-neixu-direction-j.mjs";
import {hasNeixuDownUGrant} from "./stock-ichigo-neixu-down-u.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,states=new WeakMap(),children=new WeakMap(),issued=new WeakSet(),own=(w,p,s)=>(w.set(s,p),F(s));
const def=F({neutral:F({start:695,cut:697,back:717,fire:721,end:746,idle:754,symbol:496,terminal:25,voice:713,energy:716}),upper:F({start:777,cut:779,back:797,fire:799,end:820,idle:825,symbol:518,terminal:13,voice:796,energy:799})});
const vo=(id,x,y)=>F({id,power:270,hitType:5,hitx:x,hity:y,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
const hit=F({496:vo("bs",15,-5),518:vo("sbs",2,-10)});
export const ownsNeixuBisha=(p,s)=>isOriginalIchigoNeixuBisha(p)&&states.get(s)===p;
export function enterNeixuBisha(e,a,input,c){
 const p=e?.neixuBisha;if(!isOriginalIchigoNeixuBisha(p)||c.mode!==40||c.actionEnabled===false||a.slot!=="p2"||a.actorSymbol!==729||!a.alive||!a.grounded||a.inAir||!input.super||input.down||a.qi<100)return null;
 const kind=input.up?"upper":"neutral",d=def[kind],label=kind==="upper"?"上必杀":"必杀",j=a.active==="zero-neixu-j"?a.zeroNeixuJ:a.candidateJ;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),chain=["zero-neixu-j","candidate-j"].includes(a.active)&&j?.frame===a.frame&&hasIchigoNeixuGroundGrant(j,label),
 direction=a.active==="neixu-direction-j"&&a.frame===a.neixuDirectionJ?.frame&&hasNeixuDirectionGrant(e.neixuDirectionJ,a.neixuDirectionJ,label),
 down=a.active==="neixu-down-u"&&a.frame===a.neixuDownU?.frame&&hasNeixuDownUGrant(e.neixuDownU,a.neixuDownU,label);
 if(!free&&!chain&&!direction&&!down)return null;
 return own(states,p,{id:a.id,actorSymbol:729,kind,phase:"cast",pose:"bisha",actionLabel:label,frame:d.start,actionState:12,x:a.x+(a.vecX??0)*(c.speedPlus??.5),y:a.y,facing:a.facing,qi:a.qi-100,vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,bodyWarm:true,cues:[],fire:false,shine:0});
}
export function stepNeixuBisha(p,s,animation){
 if(!ownsNeixuBisha(p,s)||s.phase!=="cast")return null;const d=def[s.kind],f=s.frame+Number(animation);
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
