import {isEndedStockGhost} from "./stock-first-ghost-step.mjs";
import {isStockRukiaShikaiAirDashFall} from "./stock-rukia-dash.mjs";
// Outer F3 #952 only. Reuse the stock game's gravity/input controller, not
// Gigai's body, frame numbers or state. Classic K samples held input (FighterKeyCtrl mode 0).
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {createStockJump,pollStockJump,stepStockJumpPhysics,stepStockJumpAnimation} from "./stock-jump.mjs";
import {isStockRukiaShikaiHost,acceptStockRukiaShikaiJumpLanding} from "./stock-rukia-shikai-host.mjs";
import {takeStockRukiaShikaiUpUReturn} from "./stock-rukia-shikai-up-u.mjs";
import {shikaiJ1WallRecoil} from "./stock-rukia-shikai-j1-hit.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {ownsStockRukiaShikaiGuardGrant} from "./stock-rukia-shikai-guard.mjs";
const f=Object.freeze,owned=new WeakSet(),lands=new WeakSet(),airUBirths=new WeakSet(),key="rukia_shikai";
const ev=(type,frame,s,extra={})=>f({type,frame,x:s.x,y:s.y,...extra});
export const isStockRukiaShikaiJump=s=>owned.has(s);
export function acceptStockRukiaShikaiGhostFall(a){
 const g=a.ghostStep;
 if(a.actorSymbol!==952||!isEndedStockGhost(g,952)||g.type==="ground")return null;
 const s=f(createStockJump(key,{...a,frame:g.fromFloor?1:68,phase:g.fromFloor?"idle":"fall",
  pose:g.fromFloor?"idle":"jump",actionState:0,actionLabel:g.fromFloor?"站立":"落",controllerOnFloor:g.fromFloor,
  jumpTimes:g.endJumps,airHitTimes:g.fromFloor?1:a.airHitTimes??1,jumpGranted:true,dropGranted:g.fromFloor,
  jumpDelay:0,jumpRegrantDelay:0,jumping:false,falling:!g.fromFloor,horizontalAirGrant:true,landingGrant:!g.fromFloor,
  quickJumpGranted:false,frameCallbacks:0,landingAttackDelay:0,landingAttackGranted:false,childFrame:g.fromFloor?0:2,
  bodyWarm:true,jumpBodyCache:(a.jumpBodyCache??0)|(g.fromFloor?0:1<<(68-53)),isApplyG:true}));
 owned.add(s);return s;
}

export const isStockRukiaShikaiNeutralAir=s=>owned.has(s)&&s.inAir&&s.bodyWarm===true&&["rise","midair","descent"].includes(s.phase)&&[58,63].includes(s.frame);
export const isStockRukiaShikaiJumpLanding=s=>lands.has(s);
export function readStockRukiaShikaiJumpBody(s){
 if(!owned.has(s)||!s.bodyWarm)return null;
 const left=-227/20,width=1319*21528/65536/20,height=810*72356/65536/20;
 return f({x:s.x+(s.facing===1?left:-left-width),y:s.y-890/20,width,height});
}
export const isStockRukiaShikaiAirJ=s=>owned.has(s)&&s.phase==="air-j";
export const isStockRukiaShikaiAirU=s=>owned.has(s)&&s.phase==="air-u";
export const isStockRukiaShikaiAirAttack=s=>isStockRukiaShikaiAirJ(s)||isStockRukiaShikaiAirU(s);
export function takeStockRukiaShikaiAirUBirth(e){return airUBirths.delete(e);}
export function pushStockRukiaShikaiAirAttack(s,push){
 if(!isStockRukiaShikaiAirAttack(s)||!isStockRukiaPushForOwner(push,s))throw TypeError("Signed #952 airborne push required");
 const next=f({...s,x:push.xA});owned.add(next);return next;
}
export function recoilStockRukiaShikaiAirJ(s,contact){
 if(!isStockRukiaShikaiAirJ(s))throw TypeError("Invalid air slash recoil");
 const vec2X=shikaiJ1WallRecoil(s,contact);if(vec2X===null)return s;
 const next=f({...s,vec2X,damping2X:.9});owned.add(next);return next;
}
const canSlash=(s,held,enabled)=>enabled&&s.airHitTimes>0&&s.inAir&&["rise","midair","descent","fall"].includes(s.phase)&&held.attack===true&&
 !["left","right","up","down","jump","dash","skill","super","assist"].some(k=>held[k]);
export const pollsStockRukiaShikaiAirJ=(s,held,enabled)=>owned.has(s)&&canSlash(s,held,enabled);
const canAirU=(s,held,enabled)=>enabled&&s.inAir&&
 (s.phase==="air-j"&&s.frame>=95||s.airHitTimes>0&&["rise","midair","descent","fall"].includes(s.phase))&&held.skill===true&&
 !["left","right","up","down","jump","dash","attack","super","assist"].some(k=>held[k]);
export const pollsStockRukiaShikaiAirU=(s,held,enabled)=>owned.has(s)&&canAirU(s,held,enabled);
function advanceAirU(physics,opts,events,starting){
 let s={...physics},fire=false;
 if(starting){
  const link=s.phase==="air-j";
  Object.assign(s,{pose:"air-u",phase:"air-u",frame:111,actionLabel:"跳招",actionState:11,vecX:0,vecY:0,dampingX:0,dampingY:0,
   airHitTimes:0,jumpTimes:0,jumping:false,falling:false,jumpGranted:false,quickJumpGranted:false,jumpRegrantDelay:0,
   horizontalAirGrant:false,landingGrant:false,bodyWarm:false,isApplyG:true});
  events.push(ev("shikai-air-u",111,s,{fromAirJ:link}));
 }
 if(opts.animation){
  ++s.frame;s.bodyWarm=true;
  if(s.frame===112){s.isApplyG=false;s.vecY=1;events.push(ev("shikai-u-qi",112,s,{gain:5}));}
  if(s.frame===113||s.frame===121)events.push(ev("shikai-air-u-swing",s.frame,s,{soundId:s.frame===113?558:563}));
  if(s.frame===122){Object.assign(s,{isApplyG:true,vecX:-5*s.facing,vecY:-5,dampingX:.2,dampingY:.2});fire=true;}
  if(s.frame===138){
   Object.assign(s,{pose:"jump",phase:"fall",frame:68,actionLabel:"落",actionState:0,vecX:0,
    controllerOnFloor:false,falling:true,jumping:false,jumpGranted:true,horizontalAirGrant:true,landingGrant:true,
    childFrame:3,bodyWarm:true,jumpBodyCache:s.jumpBodyCache|bit(68)});
   events.push(ev("shikai-air-u-fall",68,s,{callbackFrame:138}));
  }
 }
 s=f(s);owned.add(s);
 if(fire){const birth=ev("shikai-u-fire",122,s,{x:s.x+1215/20*s.facing-11/20,y:s.y-1382/20,facing:s.facing,symbol:586,air:true});airUBirths.add(birth);events.push(birth);}
 return f({state:s,receipt:f({sourceFrame:s.frame,events:f(events)})});
}
function advanceAirJ(physics,opts,events,starting){
 let s={...physics};
 if(starting){
  Object.assign(s,{pose:"air-j",phase:"air-j",frame:87,actionLabel:"跳砍",actionState:10,vecX:0,vecY:0,dampingX:0,dampingY:0,
   airHitTimes:0,jumpTimes:0,jumping:false,falling:false,jumpGranted:false,quickJumpGranted:false,jumpRegrantDelay:0,
   horizontalAirGrant:false,landingGrant:false,bodyWarm:false,childFrame:0});
  events.push(ev("shikai-air-j",87,s));
 }
 // Source F95 is the first callback granting touchFloor; until then the
 // action continues even if the physics has reached the stage.
 if(!s.inAir&&s.frame>=95){
  Object.assign(s,{pose:"jump",phase:"landing",frame:73,actionLabel:"落地",vecX:0,vecY:0,dampingX:0,dampingY:0,
   controllerOnFloor:true,falling:false,jumping:false,landingGrant:false,jumpGranted:false,jumpTimes:2,airHitTimes:1,
   landingAttackDelay:1,landingAttackGranted:false,bodyWarm:false,childFrame:0});
  events.push(ev("shikai-jump-land",73,s,{soundId:17,effectId:196}));
  if(opts.animation){s=stepStockJumpAnimation(s);s.bodyWarm=true;s.jumpBodyCache|=bit(s.frame);}
  s=f(s);owned.add(s);return f({state:s,receipt:f({sourceFrame:s.frame,events:f(events)})});
 }
 if(opts.animation){
  ++s.frame;s.bodyWarm=true;
  if(s.frame===88||s.frame===90)events.push(ev("shikai-air-j-swing",s.frame,s,{soundId:s.frame===88?142:72}));
  if(s.frame===90){s.vecX=13.5*s.facing;s.dampingX=.9;}
  if(s.frame===95)s.actionState=40;
  if(s.frame===100){
   // idle() while the old controller remains airborne invokes fall().
   Object.assign(s,{pose:"jump",phase:"fall",frame:68,actionLabel:"落",actionState:0,vecX:0,
    controllerOnFloor:false,falling:true,jumping:false,jumpGranted:true,horizontalAirGrant:true,landingGrant:true,
    childFrame:3,bodyWarm:true,jumpBodyCache:s.jumpBodyCache|bit(68)});
   events.push(ev("shikai-air-j-fall",68,s,{callbackFrame:100}));
  }
 }
 s=f(s);owned.add(s);return f({state:s,receipt:f({sourceFrame:s.frame,events:f(events)})});
}
const bit=n=>n>=53&&n<=77?1<<(n-53):0;
const labels={53:"起跳",58:"跳",63:"跳中",68:"落",73:"落地"};
function advance(prev,p,held,opts,starting){
 const {animation=false,worldRan=true,paused=false,speedPlus=.5,camera,constrainedX,enabled=true,preempted=false}=opts;
 if(paused||!worldRan)return starting?null:f({state:prev,receipt:null});
 if(!Number.isFinite(speedPlus)||speedPlus<=0||!Number.isFinite(constrainedX??p.x))throw TypeError("Invalid #952 jump world");
 // Record visual position before render() applies any directional air movement.
 const physics=stepStockJumpPhysics({...p,x:constrainedX??p.x},{speedPlus,camera}),events=[];
 if(!starting&&(p.phase==="air-u"||canAirU(physics,held,enabled&&!preempted)))return advanceAirU(physics,opts,events,p.phase!=="air-u");
 if(!starting&&(p.phase==="air-j"||canSlash(physics,held,enabled&&!preempted)))return advanceAirJ(physics,opts,events,p.phase!=="air-j");
 if(starting==="ground"&&physics.inAir||starting==="edge"&&!physics.inAir)return null;
 const polled=pollStockJump(physics,held,{enabled,preempted,speedPlus});
 if(starting==="edge")events.push(ev("shikai-edge-fall",68,physics));
 if(starting==="ground"&&polled.phase!=="windup"&&polled.phase!=="drop")return null;
 if(starting==="ground")events.push(ev(polled.phase==="drop"?"shikai-jump-drop":"shikai-jump-request",polled.frame,physics));
 else if(polled.inAir&&polled.jumpDelay===1&&p.jumpDelay===0)
   events.push(ev("shikai-air-jump-request",polled.frame,physics));
 if(polled.phase==="landing"&&p.phase!=="landing")events.push(ev("shikai-jump-land",73,physics,{soundId:17,effectId:196}));
 // Only #537 is an animated direct child. FighterMC.goFrame/ renderChildren
 // advance it on entry and every animation callback, even while F68 is held.
 let child=polled.frame===68?(p.frame!==68||polled.phase==="fall"&&p.phase!=="fall"?2:p.childFrame??2):0;
 if(animation&&polled.frame===68)child=child%6+1;
 let s=animation?stepStockJumpAnimation(polled):polled;
 if(animation&&polled.jumpDelay===1&&s.jumpDelay===0)events.push(ev(physics.inAir?"shikai-air-jump":"shikai-jump-launch",58,physics,{soundId:7,effectId:physics.inAir?172:181}));
 // FighterMC warms the current bdmn BEFORE renderJumpAnimate's late goto of
 // 跳 or 跳中. Landing F78 calls idle from inside FighterMC itself, not later.
 let cache=p.jumpBodyCache;
 if(animation)cache|=bit(polled.phase==="landing"?s.frame:polled.frame);
 s={...s,pose:s.phase==="idle"?"idle":"jump",actionLabel:s.phase==="idle"?"站立":labels[s.frame]??"落地",
   jumpBodyCache:cache,bodyWarm:!!(bit(s.frame)&cache),childFrame:s.frame===68?child:0};
 if(s.phase==="idle"){
   const hand=f(s);lands.add(hand);
   const q=acceptStockRukiaShikaiJumpLanding(hand);return f({state:q.state,receipt:f({sourceFrame:1,events:f([...events,...q.receipt.events])})});
 }
 owned.add(s);return f({state:f(s),receipt:f({sourceFrame:s.frame,events:f(events)})});
}
export function acceptStockRukiaShikaiAirDashFall(p){
 if(!isStockRukiaShikaiAirDashFall(p))return null;
 const s=f({...p,controllerOnFloor:false,falling:true,jumping:false,jumpGranted:true,jumpTimes:0,horizontalAirGrant:true,landingGrant:true,
  dropGranted:false,jumpBodyCache:(p.jumpBodyCache??0)|bit(68)});
 owned.add(s);return f({state:s,receipt:f({sourceFrame:68,events:f([ev("shikai-air-dash-fall-handoff",68,s,{callbackFrame:48})])})});
}
export function acceptStockRukiaShikaiUpUFall(p){
 if(!takeStockRukiaShikaiUpUReturn(p))return null;
 const s=f({...p,phase:"fall",pose:"jump",frame:68,actionLabel:"落",actionState:0,controllerOnFloor:false,falling:true,jumping:false,
  jumpGranted:true,jumpTimes:2,airHitTimes:1,horizontalAirGrant:true,landingGrant:true,dropGranted:false,
  childFrame:3,bodyWarm:true,jumpBodyCache:(p.jumpBodyCache??0)|bit(68)});
 owned.add(s);return f({state:s,receipt:f({sourceFrame:68,events:f([ev("shikai-up-u-fall-handoff",68,s,{callbackFrame:525})])})});
}
export function enterStockRukiaShikaiJump(host,held={},opts={}){
 const guardedDrop=ownsStockRukiaShikaiGuardGrant(host)&&held.down===true;
 if(!guardedDrop&&(!isStockRukiaShikaiHost(host)||!(host.phase==="idle"||host.phase==="walk"||host.phase==="opening"&&host.frame>=1085))||host.casterOnly||
    opts.enabled===false||opts.preempted||opts.alive===false||held.jump!==true||held.attack||held.dash||held.skill||held.super||held.assist)return null;
 // Real setMoveAction() does NOT grant jumpDown while walking.
 if(held.down&&host.phase==="walk")return null;
 return advance(host,fromHost(guardedDrop?{...host,defenseActive:false,defenseHiting:false,isDefensing:false}:host),held,opts,"ground");
}
function fromHost(host){return createStockJump(key,{...host,damping2X:.9,gravity:4,platformContact:host.platformContact??null,
 jumpBodyCache:host.jumpBodyCache??0,phase:"idle",frame:1,controllerOnFloor:true,jumpTimes:2,airHitTimes:1,jumpGranted:true,dropGranted:true});}
// A standing host occasionally leaves its platform at the end of world N.
// The *next* floor test selects fall() before polling airborne controls. This
// check is not an invented jump and does not play a ground takeoff effect.
export function enterStockRukiaShikaiEdgeFall(host,held={},opts={}){
 if(!isStockRukiaShikaiHost(host)||host.casterOnly||!["idle","walk"].includes(host.phase)||host.y>=XIANSHI_STAGE.playerBottom)return null;
 return advance(host,fromHost(host),held,opts,"edge");
}
export function stepStockRukiaShikaiJump(s,held={},opts={}){
 if(!owned.has(s))throw TypeError("Expected an authenticated airborne #952 action");
 return advance(s,s,held,opts,false);
}
