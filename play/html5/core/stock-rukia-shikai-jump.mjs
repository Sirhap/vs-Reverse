// Outer F3 #952 only. Reuse the stock game's gravity/input controller, not
// Gigai's body, frame numbers or state. Classic K samples held input (FighterKeyCtrl mode 0).
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {createStockJump,pollStockJump,stepStockJumpPhysics,stepStockJumpAnimation} from "./stock-jump.mjs";
import {isStockRukiaShikaiHost,acceptStockRukiaShikaiJumpLanding} from "./stock-rukia-shikai-host.mjs";
const f=Object.freeze,owned=new WeakSet(),lands=new WeakSet(),key="rukia_shikai";
const ev=(type,frame,s,extra={})=>f({type,frame,x:s.x,y:s.y,...extra});
export const isStockRukiaShikaiJump=s=>owned.has(s);
export const isStockRukiaShikaiJumpLanding=s=>lands.has(s);
export function readStockRukiaShikaiJumpBody(s){
 if(!owned.has(s)||!s.bodyWarm)return null;
 const left=-227/20,width=1319*21528/65536/20,height=810*72356/65536/20;
 return f({x:s.x+(s.facing===1?left:-left-width),y:s.y-890/20,width,height});
}
const bit=n=>n>=53&&n<=77?1<<(n-53):0;
const labels={53:"起跳",58:"跳",63:"跳中",68:"落",73:"落地"};
function advance(prev,p,held,opts,starting){
 const {animation=false,worldRan=true,paused=false,speedPlus=.5,camera,constrainedX,enabled=true,preempted=false}=opts;
 if(paused||!worldRan)return starting?null:f({state:prev,receipt:null});
 if(!Number.isFinite(speedPlus)||speedPlus<=0||!Number.isFinite(constrainedX??p.x))throw TypeError("Invalid #952 jump world");
 // Record visual position before render() applies any directional air movement.
 const physics=stepStockJumpPhysics({...p,x:constrainedX??p.x},{speedPlus,camera}),events=[];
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
export function enterStockRukiaShikaiJump(host,held={},opts={}){
 if(!isStockRukiaShikaiHost(host)||host.casterOnly||!(host.phase==="idle"||host.phase==="walk"||host.phase==="opening"&&host.frame>=1085)||
    opts.enabled===false||opts.preempted||opts.alive===false||held.jump!==true||held.attack||held.dash||held.skill||held.super||held.assist)return null;
 // Real setMoveAction() does NOT grant jumpDown while walking.
 if(held.down&&host.phase==="walk")return null;
 return advance(host,fromHost(host),held,opts,"ground");
}
function fromHost(host){return createStockJump(key,{...host,damping2X:.9,gravity:4,platformContact:host.platformContact??null,
 jumpBodyCache:host.jumpBodyCache??0,phase:"idle",frame:1,controllerOnFloor:true,jumpTimes:2,jumpGranted:true,dropGranted:true});}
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
