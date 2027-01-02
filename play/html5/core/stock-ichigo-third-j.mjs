// Original J2 F152 grant to F164–183 砍3; source hit Type6, hurtType0.
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpAfterDash} from "./jump-preview-state.mjs";
const F=Object.freeze,HIT=F({id:"k3",power:70,hitType:6,hitx:7,hity:-7,hurtTime:600,hurtType:0,isBreakDef:false});
export const readIchigoThirdJHitVO=()=>HIT;
const thirdJTag=Symbol("Original #642 J3");
export const hasIchigoThirdJDashGrant=a=>a?.[thirdJTag]===true&&a.active==="attack"&&a.actionLabel==="砍3"&&a.actionState===10&&Number.isInteger(a.frame)&&a.frame>=173&&a.frame<=183&&a.actionGrants?.dash==="瞬步";
const none=F({}),grant=F({skill1:"砍技1",zhao3:"招3",zhao2:"招2",dash:"瞬步"});
const active=[167,168,169],body=readStockFirstJFrame("ichigo",1).body;
const make=([a,d,x,y])=>F({x:(20+x)/20,y:(-479+y)/20,width:a*1319/65536/20,height:d*810/65536/20});
const attacks=F({167:make([51508,104516,206,-958]),168:make([95928,156128,-921,-1434]),169:make([95928,156128,-921,-1434])});
export const readIchigoThirdJBody=frame=>Number.isInteger(frame)&&frame>=164&&frame<=183?body:null;
export const readIchigoThirdJAttack=frame=>Number.isInteger(frame)?attacks[frame]??null:null;
export function enterIchigoThirdJ(a,input,{enabled}={}){
 if(enabled!==true||a?.id!=="ichigo"||a.actionLabel!=="砍2"||a.actionState!==10||!Number.isInteger(a.frame)||a.frame<152||a.frame>=160||a.actionGrants?.attack!=="砍3"||!a.grounded||![1,-1].includes(a.facing)||
   input?.attack!==true||["up","down","jump"].some(k=>input[k]))return null;
 return {...a,[thirdJTag]:true,frame:164,actionLabel:"砍3",actionState:10,vecX:0,vecY:0,dampingX:0,dampingY:0,actionGrants:none,swingFrame:null,j2Active:false,j3Active:false,j3Sound:null};
}
export function stepIchigoThirdJ(a,{animation}={}){
 const frame=a.frame+Number(animation),vecX=Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-(a.dampingX??0));
 if(frame===184)return {...a,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,dampingY:0,j3Active:false,j3Sound:null,actionGrants:none};
 const launch=animation&&frame===166;
 return {...a,frame,vecX:launch?3*a.facing:vecX,dampingX:launch?.3:a.dampingX,actionGrants:frame>=173?grant:none,j3Active:active.includes(frame),j3Sound:launch?149:null};
}
const owned=new WeakSet();
export const isIchigoThirdJHit=h=>owned.has(h);
export function resolveIchigoThirdJHit(a,b){
 if(a?.fighterId!=="ichigo"||a.actorSymbol!==642||a.actionLabel!=="砍3"||a.actionState!==10||a.cachedBodyFrame!==a.frame||a.powerRate!==1||!a.grounded||!a.alive||
    b?.fighterId!=="naruto"||b.actorSymbol!==737||!b.alive||!b.grounded||b.defending||b.steel||b.hurtOverride||!b.canBeHit||b.isAllowBeHit===false||
    b.hitGap!==0||b.cachedBodyFrame!==b.frame||b.defenseRate!==1||b.flatDefense!==0||b.hp<0||b.hp>1000||!Number.isFinite(b.hp)||b.hpMax!==1000||
    b.frame===1&&(b.actionState!==0||b.actionLabel!=="站立")||b.frame!==1&&(b.actionState!==21||b.actionLabel!=="被打"))return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(readIchigoThirdJAttack(a.frame),a),stockSecondJWorldRect(readNarutoSecondJTargetBody(b.frame),b));
 if(!rect)return null;
 const after=Math.max(0,b.hp-70),hit=F({id:"k3",kind:"hit",hitVO:HIT,hitType:6,rawDamage:70,attacker:"p1",target:"p2",sourceFrame:a.frame,hitRect:rect,hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hpBefore:b.hp,hpAfter:after,hpLost:b.hp-after,hurtVelocity:F({x:7*a.facing,y:-13})});
 owned.add(hit);return hit;
}
export function beginIchigoThirdJHurt(v,h){
 if(!isIchigoThirdJHit(h))return null;
 return {...v,hp:h.hpAfter,active:"ichigo-j3-hurt",pose:"hurt",actionState:21,actionLabel:"被打",frame:1033,cachedBodyFrame:null,hurtAge:0,hurtHold:21,hitGap:4,canBeHit:false,isAllowBeHit:false,
   vecX:h.hurtVelocity.x,vecY:h.hurtVelocity.y,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:v.gravity??4,isApplyG:true,isFighter:true,isAlive:true,platformContact:v.platformContact??null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,justDefenseFrames:0};
}
// Original ordinary hurtType0 launch uses the same physical callback for J3 and W+J; hold is supplied by the signed hit-specific admission.
export function stepIchigoThirdJHurt(a,{camera,stage,animation,speedPlus=.5}){
 const n=stepStockJumpPhysics(a,{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect},speedPlus,actorSpeedPlus:speedPlus});
 n.grounded=!n.inAir;
 if(!animation)return n;
 const age=a.hurtAge+1,gap=Math.max(0,4-age);
 if(age<=a.hurtHold)return {...n,hurtAge:age,frame:1033+Math.min(age,7),cachedBodyFrame:1033+Math.min(age,7),hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
 const walk=createStockWalk("naruto",n);
 let move=createJumpPreviewState(walk);
 if(n.inAir){
   move=resumeJumpAfterDash(move,createStockJump("naruto",{x:n.x,y:n.y,facing:n.facing,inAir:true,controllerOnFloor:false}),age);
   const vertical={gravity:n.gravity,vecY:n.vecY,dampingY:n.dampingY};
   move={...move,actor:{...move.actor,...vertical},jumpState:{...move.jumpState,...vertical}};
 }
 return {...n,...move.actor,move,active:"move",frame:move.actor.frame,actionState:0,actionLabel:n.inAir?"落":"站立",hitGap:0,canBeHit:false,isAllowBeHit:false,j3HurtResume:true,cachedBodyFrame:null,grounded:!n.inAir,idleFrame:2,justDefenseFrames:6};
}
