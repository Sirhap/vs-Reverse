import {ownsStockSakuraJ1InterruptionState} from "./stock-sakura-j1.mjs";
import {readIchigoDownJHitVO} from "./stock-ichigo-down-j.mjs";
// Original living village/forest fighter reactions. FighterMC.renderHurtFly and each
// fighter's original authored F2 recovery callbacks. No Naruto substitute.
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {STOCK_ICHIGO_AIR_U_PROJECTILE} from "./stock-ichigo-air-u.mjs";
const defs=Object.freeze({
 uryuu:{beaten:985,fly:998,land:1003,bounce:1013,down:1022,getUp:1031,idle:1036,children:1},
 chad:{beaten:859,fly:872,land:877,bounce:887,down:896,getUp:905,idle:914,children:10},
 ichigo_zero:{beaten:604,fly:617,land:622,bounce:632,down:641,getUp:650,idle:658,children:1},
 temari:{beaten:978,fly:991,land:996,bounce:1006,down:1015,getUp:1024,idle:1029,children:10},
 killerbee:{beaten:1018,fly:1031,land:1036,bounce:1046,down:1055,getUp:1064,idle:1068,children:6,getUpChildren:6},
 gaara:{beaten:1005,fly:1018,land:1025,bounce:1034,down:1041,getUp:1049,idle:1055,children:1},
 lee:{beaten:987,fly:1000,land:1005,bounce:1015,down:1024,getUp:1033,idle:1038,children:1},
 sasuke:{beaten:798,fly:811,land:816,bounce:826,down:835,getUp:844,idle:850,children:8},
 sakura:{beaten:932,fly:945,land:952,bounce:961,down:968,getUp:976,idle:982,children:10},
 neji:{beaten:962,fly:975,land:980,bounce:990,down:999,getUp:1008,idle:1016,children:1},
 kakashi:{beaten:1164,fly:1177,land:1184,bounce:1193,down:1200,getUp:1208,idle:1215,children:10,step:1210,stop:1214,recoverySpeed:8},
});
export function startArcadeIchigoGroundBishaFly(v,h){
 const vo=h?.hitVO;if(v?.id!=="sakura"||vo?.id!=="bs"||vo.power!==240||vo.hitType!==5||vo.hurtType!==1||vo.hity!==0||
   !v.alive||!v.grounded||v.inAir||v.isTouchSide||v.hp<=240||![10,-10].includes(h.pushX))return null;
 return {...beginHorizontalFly(v,h,defs.sakura,false,"ground-u-fly"),qi:Math.min(300,v.qi+19.2),bishaHurt:null,hurtAge:0,hurtHold:null,retainedGrant:v.pose==="hurt"?v.retainedGrant:v.pose,retainedGrantFrame:v.pose==="hurt"?v.retainedGrantFrame:v.frame,hurt:null,strike:null};
}
export function startArcadeGroundUFly(v,hit){return start(v,hit,false);}
export function startArcadeGroundUDeathActor(v,hit){return start(v,hit,true);}
// #642 tz has positive +5, equal to (not above) the native heavy-down
// threshold. The signed host must first consume a real projectile contact.
export function startArcadeIchigoAirUFly(v,h){
 const vec=h?.hurtVelocity;
 if(v.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||v.active!=="move"||v.hitGap!==0||v.isAllowBeHit!==true||v.canBeHit===false||
    h?.sourceAction!=="ichigo-air-u"||h.attacker!=="p1"||h.target!=="p2"||h.hitVO!==STOCK_ICHIGO_AIR_U_PROJECTILE.hitVO||
    h.hpBefore!==v.hp||h.hpAfter!==v.hp-80||![5,-5].includes(vec?.x)||vec.y!==5)return null;
 const next=start(v,{power:80,hitType:5,facing:Math.sign(vec.x)},false);
 return next&&{...next,vecX:vec.x,vecY:vec.y};
}

// Source-only first-stage Sakura #629 reaction from original #642 砍技1.
// The Arcade host must claim its own exact contact before installation.
// Type3's different HitVO/velocity stay distinct; FighterMC's original
// hurtType1 fly/down/get-up clock is identical to the existing U route.
export function startStockArcadeIchigoDownJFly(v,hit,j1Interruption=null){
 if(v?.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||v.alive!==true||v.grounded!==true||v.inAir!==false||v.isTouchBottom!==true||v.isTouchSide!==false||
   v.active==="guard"||v.defending||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hitGap!==0||v.isAllowBeHit!==true||
   !Number.isFinite(v.hp)||v.hp<=80||hit?.sourceAction!=="ichigo-down-j"||hit.attacker!=="ichigo"||hit.target!==v.id||hit.wall!==false||hit.recoil!==null||
   hit.hpBefore!==v.hp||hit.hpAfter!==v.hp-80||hit.power!==80||![197,198,201,202].includes(hit.frame)||![8,-8].includes(hit.pushX)||hit.hitVO!==readIchigoDownJHitVO(hit.frame))return null;
 const interrupted=[197,198].includes(hit.frame)&&ownsStockSakuraJ1InterruptionState(j1Interruption,v);
 // Preserve the original neutral/hurt route; only the attested post-marker J1
 // can enter here during an attack. The controller retires it after claim.
 const fly=start(v,{power:80,hitType:3,facing:Math.sign(hit.pushX)},false,{hitType:3,hitx:8,interrupted});
 return interrupted&&fly?{...fly,strike:null,cancelOpen:false,actionGrants:Object.freeze({})}:fly;
}
function start(v,hit,fatal,{hitType=5,hitx=3,interrupted=false}={}){
 const p=defs[v.id],alreadyHurt=v.pose==="hurt"&&v.actionState===21&&v.hurt&&["idle","walk","j1","dash"].includes(v.retainedGrant);
 if(!p||hit?.power!==80||hit.hitType!==hitType||![1,-1].includes(hit.facing)||!["idle","walk"].includes(v.pose)&&!alreadyHurt&&!interrupted||
    v.alive!==true||v.inAir||v.isTouchSide||!Number.isFinite(v.hp)||(fatal?!(v.hp>0&&v.hp<=hit.power):v.hp<=hit.power)||v.vec2X)return null;
 return {...v,alive:!fatal,hp:Math.max(0,v.hp-hit.power),qi:Math.min(300,v.qi+hit.power*.08),facing:-hit.facing,pose:"ground-u-fly",active:"ground-u-fly",
   actionState:22,actionLabel:"被打",frame:p.beaten,child:0,flyPhase:"beaten",flyLeft:15,downLeft:0,flyAge:0,frameCallbacks:0,
   flyFloor:v.platformContact??null,retainedGrant:alreadyHurt?v.retainedGrant:v.pose,retainedGrantFrame:alreadyHurt?v.retainedGrantFrame:v.frame,hurt:null,cachedBodyFrame:null,hitGap:4,isAllowBeHit:false,yMin:v.y,
   vecX:hitx*hit.facing,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:.5,damping2X:0,damping2Y:0,gravity:4,isApplyG:true};
}
export function advanceArcadeGroundUFly(a,t,stage,emit){
 if(a.actionState===30)return a;
 const p=defs[a.id],camera={zoom:t.camera.zoom,autoZoomMin:1,screenRect:t.camera.targetRect};
 const s={...stepStockJumpPhysics(a,{camera,stage,speedPlus:t.speedPlus??.5}),flyAge:a.flyAge+1};s.grounded=!s.inAir;
 if(!t.animation)return s;
 if(s.hitGap>0&&--s.hitGap===0)s.isAllowBeHit=true;
 if(s.flyPhase==="beaten"||s.flyPhase==="fly"){
   s.yMin=Math.min(s.yMin,s.y);s.cachedBodyFrame=s.frame;
   if(--s.flyLeft<=0&&!s.inAir){
     Object.assign(s,{flyPhase:"land",frame:p.land,child:0,actionLabel:"击飞_落",frameCallbacks:1});
   }else if(s.flyPhase==="beaten"&&++s.frameCallbacks>=2){
     Object.assign(s,{flyPhase:"fly",frame:p.fly,child:p.children===1?1:2,actionLabel:"击飞",frameCallbacks:0});
   }else if(s.flyPhase==="fly")s.child=s.child%p.children+1;
 }else if(s.flyPhase==="land"){
   if(s.frameCallbacks<2){s.frame++;s.frameCallbacks++;}else{
     const bounce=Math.max(3,Math.min(8,(s.y-s.yMin)/25));
     Object.assign(s,{flyPhase:"bounce",frame:p.bounce,child:0,actionLabel:"击飞_弹",actionState:24,vecY:-bounce,frameCallbacks:1});
     emit(543,s,16);
   }
 }else if(s.flyPhase==="bounce"){
   if(s.frameCallbacks>=2&&!s.inAir){
     Object.assign(s,{flyPhase:"down",frame:p.down,actionState:23,actionLabel:"击飞_倒",dampingX:2,dampingY:0,downLeft:15});
     emit(261,s,22);
   }else s.frameCallbacks++;
 }else if(s.flyPhase==="down"&&!s.alive){
   Object.assign(s,{flyPhase:"dead",actionState:30});
 }else if(s.flyPhase==="down"&&--s.downLeft<=0){
   Object.assign(s,{flyPhase:"get-up",frame:p.getUp,actionLabel:"击飞_起",child:p.getUpChildren?2:0});
 }else if(s.flyPhase==="get-up"){
   ++s.frame;if(p.getUpChildren)s.child=s.child%p.getUpChildren+1;
   // Kakashi F1210 calls movePercent(.8,0); F1214 stopMove.
   if(s.frame===p.step)Object.assign(s,{vecX:p.recoverySpeed*s.facing,vecY:0,dampingX:0,dampingY:0});
   if(s.frame===p.stop)Object.assign(s,{vecX:0,vecY:0,dampingX:0,dampingY:0});
   if(s.frame===p.idle)Object.assign(s,{pose:"idle",active:"move",frame:1,actionLabel:"站立",actionState:0,flyPhase:null,
     vecX:0,vecY:0,dampingX:0,dampingY:0,idleFacingTicks:0,cachedBodyFrame:1,isAllowBeHit:true,child:3});
 }
 if(s.flyPhase&&s.flyPhase!=="beaten")s.cachedBodyFrame=null;
 return s;
}

// A bounce temporarily clears the cached FloorVO before reacquiring it.
// Only the signed platform originally supporting this hit may be resumed.
export function staysOnArcadeFlyFloor(a,v){
 const floor=a.flyFloor;
 return !!floor&&(v.platformContact===floor||v.inAir&&v.platformContact===null)&&
   v.x>floor.xFrom&&v.x<floor.xTo&&v.y<=floor.y+5;
}

// Different original HitVO, same FighterMC hurtFly world. The caller admits
// the live #737 kj1 marker and owns damage/attacker/victim Qi accounting.
export function startArcadeNarutoDownJFly(v,h,{fatal=false}={}){
 const p=defs[v.id];if(!["uryuu","chad","ichigo_zero"].includes(v.id)||h?.hitVO?.id!=="kj1"||h.hitVO.power!==100||h.hitVO.hitType!==5||h.hitVO.hurtType!==1||h.hitVO.hity!==-1||
    !v.alive||v.inAir||v.isTouchSide||!(fatal?v.hp>0&&v.hp<=100:v.hp>100)||![8,-8].includes(h.pushX))return null;
 return {...v,hp:Math.max(0,v.hp-100),alive:!fatal,isAlive:!fatal,facing:-Math.sign(h.pushX),pose:"down-j-fly",active:"down-j-fly",actionState:22,actionLabel:"被打",frame:p.beaten,child:0,
  flyPhase:"beaten",flyLeft:15,downLeft:0,flyAge:0,frameCallbacks:0,cachedBodyFrame:null,hitGap:4,isAllowBeHit:false,canBeHit:false,yMin:v.y,
  vecX:h.pushX,vecY:-7,vec2X:0,vec2Y:0,dampingX:0,dampingY:.5,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,candidateJ:null};
}

// #737 招3's second marker uses the same living hurt-fly clock, but its
// source zero vertical impulse becomes -3 only for an already airborne target.
export function startArcadeNarutoZhao3Fly(v,h,{fatal=false,locked=false}={}){
 const p=defs[v.id],vo=h?.hitVO;
 if(!["uryuu","chad","ichigo_zero"].includes(v.id)||vo?.id!=="zh32"||vo.power!==60||vo.hitType!==3||vo.hurtType!==1||vo.hity!==0||!(locked?fatal&&!v.alive&&v.hp===0:v.alive&&(fatal?v.hp>0&&v.hp<=60:v.hp>60))||v.isTouchSide||![8,-8].includes(h.pushX)||
    v.inAir&&!(v.zhao3FirstLaunch&&v.j4Launch))return null;
 return {...v,hp:Math.max(0,v.hp-60),alive:!fatal,isAlive:!fatal,facing:-Math.sign(h.pushX),pose:"zhao3-fly",active:"zhao3-fly",actionState:22,actionLabel:"被打",frame:p.beaten,child:0,
  flyPhase:"beaten",flyLeft:15,downLeft:0,flyAge:0,frameCallbacks:0,cachedBodyFrame:null,hitGap:4,isAllowBeHit:false,canBeHit:false,yMin:v.y,
  vecX:h.pushX,vecY:v.inAir?-3:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:.5,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,candidateJ:null,j4Launch:false,zhao3FirstLaunch:false};
}

// #737 摔2 final marker: pull ten units toward Naruto, hity0 means
// ordinary 15-animation fly hold, then normal bounce and floor recovery.
export function startArcadeNarutoThrow2Fly(v,h,{fatal=false,locked=false}={}){
 const p=defs[v.id],vo=h?.hitVO;
 if(!["uryuu","chad","ichigo_zero"].includes(v.id)||vo?.id!=="sh22"||vo.power!==20||vo.hitType!==4||vo.hurtType!==1||vo.hity!==0||!(locked?fatal&&!v.alive&&v.hp===0:v.alive&&(fatal?v.hp>0&&v.hp<=20:v.hp>20))||v.inAir||v.isTouchSide||![10,-10].includes(h.pushX))return null;
 return beginHorizontalFly(v,h,p,fatal,"throw2-fly");
}
export function startArcadeNarutoBishaFly(v,h,{fatal=false,locked=false}={}){
 const p=defs[v.id],vo=h?.hitVO;
 if(!["uryuu","chad","ichigo_zero"].includes(v.id)||vo?.id!=="bs"||vo.power!==100||vo.hitType!==5||vo.hurtType!==1||vo.hity!==0||!vo.isBreakDef||
   !(locked?fatal&&!v.alive&&v.hp===0:v.alive&&(fatal?v.hp>0&&v.hp<=100:v.hp>100))||v.inAir||v.isTouchSide||![10,-10].includes(h.pushX))return null;
 return beginHorizontalFly(v,h,p,fatal,"bisha-fly");
}
export function startArcadeNarutoUpperBishaFly(v,h,{fatal=false,locked=false}={}){
 const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="sbs2"||vo.power!==30||vo.hitType!==1||vo.hurtType!==1||vo.hity!==0||vo.checkDirect!==false||
 !(locked?fatal&&v.hp===0&&!v.alive:v.alive&&(fatal?v.hp>0&&v.hp<=30:v.hp>30))||v.inAir||v.isTouchSide||![10,-10].includes(h.pushX))return null;
 return beginHorizontalFly(v,h,defs[v.id],fatal,"upper-bisha-fly");
}
export function startArcadeNarutoDownBishaFly(v,h,{fatal=false,locked=false}={}){
 const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="cbs"||vo.power!==100||vo.hitType!==5||vo.hurtType!==1||vo.hity!==0||vo.isBreakDef!==false||
 !(locked?fatal&&v.hp===0&&!v.alive:v.alive&&(fatal?v.hp>0&&v.hp<=100:v.hp>100))||v.isTouchSide||![20,-20].includes(h.pushX))return null;
 return beginHorizontalFly(v,h,defs[v.id],fatal,"bisha-fly");
}
export function startOneTailSIFly(v,h,{fatal=false}={}){const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="cbs"||vo.power!==500||vo.hitType!==5||vo.hurtType!==1||vo.isBreakDef||vo.hity!==0||!(fatal?v.hp>0&&v.hp<=500:v.hp>500)||!v.alive||v.inAir||v.isTouchSide||![50,-50].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],fatal,"bisha-fly"),lastHurtId:vo.id};}
export function startOneTailWIFly(v,h,{fatal=false}={}){const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="sbs"||vo.power!==350||vo.hitType!==3||vo.hurtType!==1||vo.hity!==-15||!(fatal?v.hp>0&&v.hp<=350:v.hp>350)||!v.alive||v.inAir||v.isTouchSide||![15,-15].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],fatal,"bisha-fly"),vecY:-21,lastHurtId:vo.id};}
export function startOneTailIFly(v,h,{fatal=false,locked=false}={}){const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="bs2"||vo.power!==130||vo.hitType!==5||vo.hurtType!==1||vo.hity!==0||!(locked?fatal&&!v.alive&&v.hp===0:v.alive&&(fatal?v.hp>0&&v.hp<=130:v.hp>130))||v.inAir||v.isTouchSide||![10,-10].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],fatal,"bisha-fly"),lastHurtId:vo.id};}
export function startArcadeNarutoOneTailUpJFly(v,h){const vo=h?.hitVO;if(!["uryuu","chad","ichigo_zero"].includes(v.id)||vo?.id!=="kj21"||vo.power!==190||vo.hitType!==3||vo.hurtType!==1||vo.hity!==0||vo.hurtTime!==0||vo.isBreakDef||!v.alive||v.hp<=190||v.inAir||v.isTouchSide||![15,-15].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"bisha-fly"),lastHurtId:"kj21"};}
export function startArcadeNarutoOneTailDownJFly(v,h){const vo=h?.hitVO;if(!["uryuu","chad","ichigo_zero"].includes(v.id)||vo?.id!=="kj1"||vo.power!==200||vo.hitType!==3||vo.hurtType!==1||vo.hity!==0||vo.hurtTime!==0||vo.isBreakDef||!v.alive||v.hp<=200||v.inAir||v.isTouchSide||![10,-10].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"bisha-fly"),lastHurtId:"kj1"};}
export function startArcadeNarutoOneTailDownUFly(v,h){const vo=h?.hitVO;if(!["uryuu","chad","ichigo_zero"].includes(v.id)||vo?.id!=="zh2"||vo.power!==60||vo.hitType!==3||vo.hurtType!==1||vo.hity!==0||vo.hurtTime!==0||vo.isBreakDef||!v.alive||v.hp<=60||v.inAir||v.isTouchSide||![10,-10].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"bisha-fly"),lastHurtId:"zh2"};}
export function startArcadeNarutoFourTailDownUFly(v,h){
 const vo=h?.hitVO;
 if(!["uryuu","chad","ichigo_zero"].includes(v.id)||vo?.id!=="zh2"||vo.power!==110||vo.hitType!==5||vo.hurtType!==1||vo.hity!==0||vo.hurtTime!==0||vo.isBreakDef||
    !v.alive||v.hp<=110||v.inAir||v.isTouchSide||![10,-10].includes(h.pushX))return null;
 return {...beginHorizontalFly(v,h,defs[v.id],false,"bisha-fly"),lastHurtId:"zh2"};
}
// #1858 摔2 is a forward 150 Type3 strike, not #737's 20 Type4 pull.
export function startArcadeNarutoFormThrow2Fly(v,h){const vo=h?.hitVO;if(!["uryuu","chad","ichigo_zero"].includes(v.id)||vo?.id!=="sh22"||vo.power!==150||vo.hitType!==3||vo.hurtType!==1||vo.hity!==0||v.hp<=150||!v.alive||v.inAir||v.isTouchSide||![10,-10].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"throw2-fly"),lastHurtId:vo.id};}
export function startArcadeNarutoFourTailSIFly(v,h){const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="cbs3"||vo.power!==300||vo.hitType!==5||vo.hurtType!==1||vo.hity!==-20||v.hp<=300||!v.alive||v.inAir||v.isTouchSide||![20,-20].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"bisha-fly"),vecY:-26,lastHurtId:vo.id};}
export function startArcadeNarutoFourTailIFly(v,h){const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="bs1"||vo.power!==230||vo.hitType!==5||vo.hurtType!==1||vo.hity!==0||!vo.isBreakDef||v.hp<=230||!v.alive||v.inAir||v.isTouchSide||![20,-20].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"bisha-fly"),lastHurtId:vo.id};}
export function startArcadeNarutoFourTailWIFly(v,h){const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="sbs"||vo.power!==350||vo.hitType!==3||vo.hurtType!==1||vo.hity!==-15||v.hp<=350||!v.alive||v.inAir||v.isTouchSide||![10,-10].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"bisha-fly"),vecY:-21,lastHurtId:vo.id};}
export function startArcadeNarutoFourTailSJFly(v,h){const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="kj2"||vo.power!==100||vo.hitType!==5||vo.hurtType!==1||vo.hity!==-5||v.hp<=100||!v.alive||v.inAir||v.isTouchSide||![8,-8].includes(h.pushX))return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"down-j-fly"),vecY:-11,lastHurtId:vo.id};}
export function startArcadeNarutoFourTailWUFly(v,h){const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="zh33"||vo.power!==30||vo.hitType!==1||vo.hity!==-8||v.hp<=30||!v.alive)return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"bisha-fly"),vecY:vo.hity-(v.inAir?3:6),lastHurtId:vo.id};}
export function startArcadeNarutoFourTailWJFly(v,h){const vo=h?.hitVO;if(!defs[v.id]||!["kj12","kj1"].includes(vo?.id)||vo.power!==120||vo.hitType!==3||vo.hity!==-10||v.hp<=120||!v.alive||v.inAir)return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"bisha-fly"),facing:v.facing,vecY:-16,lastHurtId:vo.id};}
export function startArcadeNarutoFourTailUFly(v,h){const vo=h?.hitVO;if(!defs[v.id]||vo?.id!=="zh1"||vo.power!==60||vo.hitType!==3||vo.hity!==-3||v.hp<=60||!v.alive||v.inAir)return null;return {...beginHorizontalFly(v,h,defs[v.id],false,"bisha-fly"),vecY:-9,lastHurtId:"zh1"};}
function beginHorizontalFly(v,h,p,fatal,active){
 return {...v,hp:Math.max(0,v.hp-h.hitVO.power),alive:!fatal,isAlive:!fatal,facing:-Math.sign(h.pushX),pose:active,active,actionState:22,actionLabel:"被打",frame:p.beaten,child:0,
  flyPhase:"beaten",flyLeft:15,downLeft:0,flyAge:0,frameCallbacks:0,cachedBodyFrame:null,hitGap:4,isAllowBeHit:false,canBeHit:false,yMin:v.y,
  vecX:h.pushX,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:.5,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,candidateJ:null,j4Launch:false,catchHeld:false,airJGroundImpact:false,zhao3FirstLaunch:false};
}
// Native #737 Air U uses positive +10; FighterMC's heavy-down branch
// has zero fly hold, no bounce, 30 down callbacks, dampingX 4 and hitFloor(2).
export function startArcadeNarutoAirUHeavy(v,h,{fatal=false}={}){
 const p=defs[v.id],vo=h?.hitVO;
 if(!["uryuu","chad","ichigo_zero"].includes(v.id)||vo?.id!=="tz"||vo.power!==80||vo.hitType!==3||vo.hurtType!==1||vo.hity!==10||!v.alive||!(fatal?v.hp>0&&v.hp<=80:v.hp>80)||v.inAir||v.isTouchSide||![10,-10].includes(h.pushX))return null;
 return {...v,hp:Math.max(0,v.hp-80),alive:!fatal,isAlive:!fatal,facing:-Math.sign(h.pushX),pose:"air-u-heavy-down",active:"air-u-heavy-down",actionState:22,actionLabel:"被打",frame:p.beaten,child:0,
  flyPhase:"beaten",flyAge:0,landAge:0,downLeft:0,cachedBodyFrame:null,hitGap:4,isAllowBeHit:false,canBeHit:false,yMin:v.y,
  vecX:h.pushX,vecY:10,vec2X:v.vec2X??0,vec2Y:v.vec2Y??0,dampingX:0,dampingY:.5,damping2X:v.damping2X??0,damping2Y:v.damping2Y??0,
  gravity:4,isApplyG:true,candidateJ:null,j4Launch:false,airJGroundImpact:false,zhao3FirstLaunch:false};
}
export function advanceArcadeNarutoAirUHeavy(a,{animation,speedPlus=.5,camera},stage,emit){
 const p=defs[a.id],s={...stepStockJumpPhysics(a,{stage,speedPlus,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}}),flyAge:a.flyAge+1};
 s.grounded=!s.inAir;if(!animation)return s;
 if(s.hitGap>0&&--s.hitGap===0)s.isAllowBeHit=s.canBeHit=true;
 if(s.flyPhase==="beaten"||s.flyPhase==="fly"){
  s.yMin=Math.min(s.yMin,s.y);
  if(!s.inAir)Object.assign(s,{flyPhase:"land",frame:p.land,actionLabel:"击飞_落",landAge:0,child:0});
  else if(s.flyPhase==="beaten"&&s.flyAge>=2)Object.assign(s,{flyPhase:"fly",frame:p.fly,child:p.children===1?1:2,actionLabel:"击飞"});
  else if(s.flyPhase==="fly")s.child=s.child%p.children+1;
 }else if(s.flyPhase==="land"){
  if(s.landAge++===0)s.frame++;
  else {
   Object.assign(s,{flyPhase:"heavy-down",frame:p.down,actionState:23,actionLabel:"击飞_倒",dampingX:4,dampingY:0,downLeft:30});
   emit(s,Math.max(2,Math.min(5,(s.y-s.yMin)/25*(1+10*.1))));
  }
 }else if(s.flyPhase==="heavy-down"&&!s.alive){Object.assign(s,{flyPhase:"dead",actionState:30});
 }else if(s.flyPhase==="heavy-down"&&--s.downLeft<=0){
  Object.assign(s,{flyPhase:"get-up",frame:p.getUp,child:0,actionLabel:"击飞_起"});
 }else if(s.flyPhase==="get-up"&&++s.frame===p.idle){
  Object.assign(s,{pose:"idle",active:"move",frame:1,actionLabel:"站立",actionState:0,flyPhase:null,vecX:0,vecY:0,dampingX:0,dampingY:0,idleFacingTicks:0,cachedBodyFrame:1,canBeHit:true,isAllowBeHit:true,child:3});
 }
 if(s.flyPhase)s.cachedBodyFrame=s.flyPhase==="beaten"?s.frame:null;
 return s;
}
