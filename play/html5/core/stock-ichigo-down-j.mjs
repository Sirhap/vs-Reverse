// Original normal #642 S+J (砍技1): two independent marker windows, source steel and EndAct.
import {narutoTrainingThrow1Body} from "./stock-naruto-training-throw1.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockGuardBody,stockGuardRearHit,hasFirstIchigoGuardGrant,clearFirstIchigoGuard} from "./stock-guard.mjs";
const downJTag=Symbol("Original #642 S+J");
const F=Object.freeze,none=F({}),vo=F({id:"kj1",power:80,hitType:3,hitx:8,hity:0,hurtTime:0,hurtType:1,isBreakDef:true,checkDirect:true});
const r=(a,d,x,y)=>F({x:(20+x)/20,y:(-479+y)/20,width:1319*a/65536/20,height:810*d/65536/20});
const small=r(40652,119532,-417,-936),wide=r(177990,119532,-1743,-936),markers=F({197:small,198:small,201:wide,202:wide});
const body=readStockFirstJFrame("ichigo",1).body;
export const readIchigoDownJAttack=f=>markers[f]??null;
export const readIchigoDownJBody=f=>Number.isInteger(f)&&f>=186&&f<=226?body:null;
// The original Type3 HitVO has hurtType1, never an ordinary lift or Type5.
export const readIchigoDownJHitVO=f=>Number.isInteger(f)&&readIchigoDownJAttack(f)?vo:null;
export const ownsIchigoDownJState=a=>a?.[downJTag]===true&&a.id==="ichigo"&&a.actorSymbol===642&&a.slot==="p1"&&a.alive===true&&a.grounded===true&&!a.inAir&&
 a.active==="ichigo-down-j"&&a.pose==="attack"&&a.actionLabel==="砍技1"&&Number.isInteger(a.frame)&&a.frame>=186&&a.frame<=226&&a.actionState===(a.frame<212?11:40);
export function readIchigoDownJSourceMarker(a){
 if(!ownsIchigoDownJState(a)||a.cachedBodyFrame!==a.frame)return null;
 const hitVO=readIchigoDownJHitVO(a.frame);return hitVO?F({attack:readIchigoDownJAttack(a.frame),hitVO}):null;
}

export function enterIchigoDownJ(a,input,{enabled}={}){
 const guard=hasFirstIchigoGuardGrant(a);
 if(enabled!==true||a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||!a.grounded||a.inAir||![1,-1].includes(a.facing)||
   !input?.attack||!input.down||!guard&&(input.up||input.jump||input.super||input.assist)||!(guard||(a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose))||
     a.active==="attack"&&a.actionLabel==="砍3"&&a.frame>=173&&a.frame<=183&&a.actionGrants?.skill1==="砍技1"))return null;
 return {...a,[downJTag]:true,...(guard?clearFirstIchigoGuard():{}),active:"ichigo-down-j",pose:"attack",frame:186,actionLabel:"砍技1",actionState:11,actionGrants:none,vecX:0,vecY:0,dampingX:0,dampingY:0,steelBody:false,downJCue:null,downJShake:false,swingFrame:null,j3Active:false,j3Sound:null,attackEvent:186};
}
export function advanceIchigoDownJ(a,{animation=false,speedPlus=.5,entered=false}={}){
 const vec2=a.vec2X??0,hitGap=animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
 const s={...a,x:a.x+vec2*speedPlus,vec2X:Math.sign(vec2)*Math.max(0,Math.abs(vec2)-(a.damping2X??0)*speedPlus/.5),hitGap,canBeHit:hitGap===0,isAllowBeHit:hitGap===0,downJCue:null,downJShake:false};
 if(!animation)return s;
 const frame=a.frame+1;
 if(frame===227)return {...s,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",steelBody:false,vec2X:0,damping2X:0};
 return {...s,frame,cachedBodyFrame:frame,actionState:frame>=212?40:11,steelBody:frame>=190&&frame<=198,
   ...(frame===187?{qi:Math.min(300,(a.qi??0)+10)}:{}),downJCue:frame===195?84:frame===196?172:null,downJShake:frame===200,attackEvent:entered?186:null};
}
const hits=new WeakMap();export const isIchigoDownJHit=(h,v)=>hits.has(h)&&(v===undefined||hits.get(h)===v);
const signed=(h,v)=>{const n=F(h);hits.set(n,v);return n;};
function base(a,b,h,owner,target,marker,body){const overlap=stockSecondJIntersection(stockSecondJWorldRect(marker,a),stockSecondJWorldRect(body,b));if(!overlap)return null;
 return {id:h.id,hitVO:h,hitType:h.hitType,attacker:owner,target,sourceFrame:a.frame,rawDamage:h.power,hitRect:overlap,hitCenter:F({x:overlap.x+overlap.width/2,y:overlap.y+overlap.height/2}),hpBefore:b.hp,
  hurtVelocity:F({x:h.hitx*a.facing,y:h.hity}),ownerQiDelta:Math.min(15,h.power*.17),targetQiDelta:Math.min(20,h.power*.08)};}
const valid=(a,id,symbol)=>a?.fighterId===id&&a.actorSymbol===symbol&&a.alive&&a.grounded&&!a.inAir&&![a.x,a.y].some(v=>!Number.isFinite(v))&&[1,-1].includes(a.facing);
const victim=(b)=>b.cachedBodyFrame===b.frame&&b.canBeHit&&b.isAllowBeHit!==false&&b.hitGap===0&&b.allowLoseHP!==false&&b.defenseRate===1&&b.flatDefense===0&&b.hpMax===1000&&Number.isFinite(b.hp)&&b.hp>=0&&b.hp<=1000&&!b.hurtOverride;
export function resolveIchigoDownJHit(a,b){
 const marker=readIchigoDownJAttack(a?.frame);
 if(!marker||!valid(a,"ichigo",642)||a.active!=="ichigo-down-j"||a.actionState!==11||a.actionLabel!=="砍技1"||a.cachedBodyFrame!==a.frame||a.powerRate!==1||!valid(b,"naruto",737)||!victim(b)||b.steel||b.isTouchSide||a.isTouchSide)return null;
 const guarding=b.active==="guard"&&b.actionState===20&&b.defenseType===1;
 const throwing=narutoTrainingThrow1Body(b),bdy=guarding?readStockGuardBody(b.frame):throwing??readNarutoSecondJTargetBody(b.frame);
 if(!bdy)return null;
 const hit=base(a,b,readIchigoDownJHitVO(a.frame),"p1","p2",marker,bdy);if(!hit)return null;
 if(guarding&&b.defenseActive===true&&!stockGuardRearHit(b,a)){
   // Original isBreakDef selects the 90 stamina gate; rear guard falls through.
   const broke=b.energy<90,hpAfter=Math.max(0,b.hp-(broke?12:4));
   return signed({...hit,kind:broke?"break":"block",hpAfter,hpLost:b.hp-hpAfter,chip:4,extraChip:broke?8:0,energyCost:90,energyBefore:b.energy,energyAfter:Math.max(0,b.energy-90),hitGap:broke?10:8,holdAnimation:broke?42:10,vectorX:8*a.facing,dampingX:broke?.1:1,attackerQiGain:hit.ownerQiDelta,victimQiGain:hit.targetQiDelta,effectFacing:a.facing},b);
 }
 if(!guarding&&!throwing&&!((b.frame===1&&b.actionState===0&&b.actionLabel==="站立")||(b.actionState===21&&b.actionLabel==="被打")))return null;
 const hpAfter=Math.max(0,b.hp-80);return signed({...hit,kind:"hit",hpAfter,hpLost:b.hp-hpAfter},b);
}
export function resolveIchigoDownJCounter(a,b){
 if(!valid(a,"naruto",737)||a.actionLabel!=="砍1"||a.actionState!==10||a.powerRate!==1||![132,133].includes(a.frame)||!valid(b,"ichigo",642)||b.active!=="ichigo-down-j"||!victim(b)||!readIchigoDownJBody(b.frame))return null;
 const h=readStockFirstJHitVO("naruto"),attack=readStockFirstJFrame("naruto",a.frame)?.attack;
 if(!h||!attack)return null;const hit=base(a,b,h,"p2","p1",attack,body);if(!hit)return null;
 const steel=b.steelBody===true&&!b.energyOverLoad,hpAfter=Math.max(0,b.hp-(steel?h.power*.65:h.power));
 return F({...hit,kind:steel?"steel":"hit",hpAfter,hpLost:b.hp-hpAfter,energyAfter:steel?Math.max(0,b.energy-h.power*.4):b.energy,energyOverLoad:steel&&b.energy<h.power*.4});
}
