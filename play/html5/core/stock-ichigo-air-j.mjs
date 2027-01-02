// Original #642 ordinary air attack: F87/94/98 grants, no ground J substitute.
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpAfterDash} from "./jump-preview-state.mjs";
import {readStockGuardBody,stockGuardRearHit,STOCK_NARUTO_LIGHT_GUARD_FX} from "./stock-guard.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
const F=Object.freeze,body=readStockFirstJFrame("ichigo",1).body,
 marker=F({x:21/20,y:-798/20,width:48976*1319/65536/20,height:80168*810/65536/20}),
 vo=F({id:"tk",power:30,hitType:1,hitx:2,hity:6,hurtTime:350,hurtType:0,isBreakDef:false,checkDirect:true});
export const readIchigoAirJHitVO=()=>vo;
export const readIchigoAirJBody=f=>Number.isInteger(f)&&f>=87&&f<=98?body:null;
export const readIchigoAirJAttack=f=>f===91||f===92?marker:null;
const options=c=>({stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5});
const physics=(s,c)=>stepStockJumpPhysics(s,options(c));
function horizontal(s,inp,c){const x=Number(Boolean(inp.right))-Number(Boolean(inp.left));return {...s,x:s.x+x*6*(c.speedPlus??.5)};}
export function enterIchigoAirJ(a,input,c){
 if(c.mode!==40||c.ichigoAirJ!==true)return null;
 return enterIchigoAirJMotion(a,input,c);
}
export function enterIchigoAirJMotion(a,input,c){
 if(c.actionEnabled===false||a.id!=="ichigo"||a.slot!=="p1"||!a.alive||a.active!=="move"||!a.inAir||a.airJSpent||!a.move?.jumpState||!["rise","midair","descent","fall"].includes(a.move.jumpState.phase)||!input.attack)return null;
 const n=physics({...a.move.jumpState,x:a.x,y:a.y},c);if(!n.inAir)return null;
 // AirAttack clears velocity AND damping via doAction.setVelocity(0,0).
 let next={...a,...n,active:"ichigo-air-j",pose:"jump",actionState:10,actionLabel:"跳砍",frame:87,grounded:false,airJSpent:true,airJCue:null,airJSkill:false,attackEvent:87,vecX:0,vecY:0,dampingX:0,dampingY:0,gravity:n.gravity,jumpTimes:0,airHitTimes:0,isApplyG:true,isFighter:true,isAlive:true};
 next=horizontal(next,input,c);
 return stepIchigoAirJ(next,input,c,true);
}
export function stepIchigoAirJ(a,input,c,entered=false){
 let n=entered?{...a}:horizontal(physics(a,c),input,c);
 const f=a.frame+Number(c.animation);n={...n,frame:f,grounded:!n.inAir,cachedBodyFrame:c.animation?f:a.cachedBodyFrame,airJCue:c.animation&&f===89?73:null,airJSkill:f>=94,attackEvent:entered?87:null};
 if(f<98)return n;
 return resumeIchigoAirAction(n,c);
}
export function resumeIchigoAirAction(n,c){
 // At an original idle() endpoint clears doingAirAction and re-enters original falling/landing controller.
 const prior=createJumpPreviewState(createStockWalk("ichigo",n)), jump=createStockJump("ichigo",{x:n.x,y:n.y,facing:n.facing,inAir:n.inAir,controllerOnFloor:false,platformContact:n.platformContact,isTouchBottom:n.isTouchBottom,isTouchSide:n.isTouchSide});
 let move=resumeJumpAfterDash(prior,jump,c.tick);
 const v={gravity:n.gravity,vecY:n.vecY,dampingY:n.dampingY};
 move={...move,actor:{...move.actor,...v},jumpState:{...move.jumpState,...v},evidence:{...move.evidence,event:n.inAir?null:"land"}};
 return {...n,...move.actor,move,active:"move",grounded:!n.inAir,actionState:0,actionLabel:n.inAir?"落":"跳",cachedBodyFrame:null,airJSkill:false,airJCue:null,airUCue:null,airUFire:false,justDefenseFrames:6};
}
const contacts=new WeakSet();
export function resolveIchigoAirJHit(a,b){
 if(a?.fighterId!=="ichigo"||a.actorSymbol!==642||a.active!=="ichigo-air-j"||a.actionState!==10||!a.alive||a.cachedBodyFrame!==a.frame||a.powerRate!==1||b?.fighterId!=="naruto"||b.actorSymbol!==737||!b.alive||(!b.grounded&&!b.inAir)||b.steel||b.hurtOverride||!b.canBeHit||b.hitGap!==0||b.cachedBodyFrame!==b.frame||b.defenseRate!==1||b.flatDefense!==0||b.hp<0||b.hp>1000||!Number.isFinite(b.hp)||b.hpMax!==1000)return null;
 const guarding=b.grounded&&b.active==="guard"&&b.actionState===20&&b.defenseType===1;
 let local;if(guarding)local=readStockGuardBody(b.frame);
 if(b.active==="move"&&(b.grounded&&["idle","walk"].includes(b.pose)||b.inAir&&b.pose==="jump"&&b.frame>=54&&b.frame<=78))local=readStockFirstJFrame("naruto",1).body;
 if(b.actionState===21&&b.actionLabel==="被打")local=readNarutoSecondJTargetBody(b.frame);
 const box=stockSecondJIntersection(stockSecondJWorldRect(readIchigoAirJAttack(a.frame),a),stockSecondJWorldRect(local,b));if(!box)return null;
 const base={id:"tk",hitVO:vo,hitType:1,attacker:"p1",target:"p2",rawDamage:30,sourceFrame:a.frame,hitRect:box,hitCenter:F({x:box.x+box.width/2,y:box.y+box.height/2}),hpBefore:b.hp,hurtVelocity:F({x:2*a.facing,y:6}),targetAirborne:b.inAir===true,targetPlatform:b.grounded===true&&b.platformContact?.y===b.y,wallRecoil:b.isTouchSide===true&&Math.abs(b.x-a.x)<100?F({x:-2*a.facing*1.4,y:0,dampingX:.9}):null};
 let hit;if(guarding&&b.defenseActive===true&&!stockGuardRearHit(b,a)){
  if(!Number.isFinite(b.energy)||b.energy<0)return null;
  const energyCost=6,breakGuard=b.energy<energyCost,chip=1.5,extraChip=breakGuard?3:0,hpAfter=Math.max(0,b.hp-chip-extraChip);
  hit=F({...base,kind:breakGuard?"break":"block",chip,extraChip,hpAfter,hpLost:b.hp-hpAfter,energyCost,energyBefore:b.energy,energyAfter:Math.max(0,b.energy-energyCost),hitGap:4,holdAnimation:breakGuard?42:5,vectorX:(breakGuard?5:2)*a.facing,dampingX:breakGuard?.1:1,guardFx:STOCK_NARUTO_LIGHT_GUARD_FX,effectFacing:a.facing,attackerQiGain:5.1,victimQiGain:2.4,breakFx:breakGuard?F({effectClass:"XG_mfdjx",symbolId:679,soundId:6,freezeMs:500,shakeX:6,shakeMs:400,facing:b.facing}):null});
 }else{
  const hpAfter=Math.max(0,b.hp-30);hit=F({...base,kind:"hit",hpAfter,hpLost:b.hp-hpAfter});
 }
 contacts.add(hit);return hit;
}
export function beginIchigoAirJHurt(v,h){
 if(!contacts.has(h)||h.kind!=="hit"||!(h.targetAirborne&&v.inAir||!h.targetAirborne&&v.grounded&&(!h.targetPlatform||v.platformContact?.y===v.y)))return null;
 return {...v,hp:h.hpAfter,active:"ichigo-air-j-hurt",pose:"hurt",actionState:21,actionLabel:"被打",frame:1033,cachedBodyFrame:null,hurtAge:0,hurtHold:Math.round(350/1000*30)+3,hitGap:4,canBeHit:false,isAllowBeHit:false,vecX:h.hurtVelocity.x,vecY:h.hurtVelocity.y,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:v.gravity??0,isApplyG:true,isFighter:true,isAlive:true,platformContact:v.platformContact??null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,justDefenseFrames:0};
}
