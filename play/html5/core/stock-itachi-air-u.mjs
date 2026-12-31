// #566 air U: stop() at F114 stops only the root MovieClip. Its rotating #81
// and physical descent continue until stage collision executes touchFloor().
import {isOriginalItachiAirU} from "./original-stock-itachi.mjs";
import {hasItachiAirStrikeGrant} from "./jump-preview-state.mjs";
import {hasItachiAirJSkillGrant} from "./stock-itachi-air-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const F=Object.freeze,states=new WeakMap(),own=(pack,s)=>(states.set(s,pack),F(s));
const hit=F({id:"tz",power:120,hitType:6,hitx:5,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
const live=(p,s)=>isOriginalItachiAirU(p)&&states.get(s)===p;
export const isItachiAirUClock=live;
export const readItachiAirUHit=(p,s)=>live(p,s)&&s.frame>=104&&s.frame<=114?hit:null;
const physical=(s,c)=>stepStockJumpPhysics({...s,x:c.x??s.x,y:c.y??s.y},{stage:c.stage,
 camera:c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera,speedPlus:c.speedPlus??.5});
function animate(n,animation){
 if(!animation)return;
 if(n.frame!==114)n.frame++;
 if(n.frame===99)n.soundFrame=99;
 if(n.frame===103)n.shadow=true;
 if(n.frame===104){
  n.qiDelta=5;n.touchFloor="跳招3";n.vecX=n.facing*25;n.vecY=10;n.dampingX=0;n.dampingY=0;
 }
 if(n.frame>=104)n.childTick=(n.childTick+1)%6; // nextFrame(), then renderChildren() including first placement
 if(n.frame===119)Object.assign(n,{phase:"idle",frame:1,pose:"idle",actionLabel:"站立",actionState:0,childTick:0});
}
export function enterItachiAirU(pack,a,input,c,airJ){
 if(!isOriginalItachiAirU(pack)||c?.worldRan===false||c?.actionEnabled===false||!input?.skill||!a?.alive||
   a.slot!=="p2"||a.id!=="itachi"||a.actorSymbol!==566)return null;
 const free=a.active==="move"&&hasItachiAirStrikeGrant(a.move)&&a.frame===a.move.jumpState.frame;
 const prior=a.itachiAirJ,link=a.active==="itachi-air-j"&&hasItachiAirJSkillGrant(airJ,prior)&&a.frame===prior.frame;
 // When both keys arrive in free air, renderAirAction evaluates attackAIR first and doAction clears skillAIR.
 if((!free&&!link)||(free&&input.attack))return null;
 const k=physical(free?a.move.jumpState:prior,{...c,x:a.x,y:a.y});
 if(!k.inAir)return null;
 const n={...k,phase:"dive",actionLabel:"跳招",actionState:11,frame:98,pose:"attack",jumpTimes:0,airHitTimes:0,
  isApplyG:false,gravity:0,vecX:-a.facing,vecY:-5,dampingX:.5,dampingY:.5,facing:a.facing,controllerOnFloor:false,
  shadow:false,touchFloor:null,slowStart:true,landNow:false,qiDelta:0,soundFrame:null,childTick:0};
 animate(n,c.animation);return own(pack,n);
}
export function stepItachiAirU(p,s,c){
 if(!live(p,s)||s.phase==="idle")return null;
 if(c.worldRan===false)return s;
 const n={...physical(s,c),soundFrame:null,qiDelta:0,slowStart:false,landNow:false};
 if(n.phase==="dive"&&!n.inAir&&n.touchFloor==="跳招3"){
  Object.assign(n,{phase:"landing",frame:116,actionLabel:"跳招3",touchFloor:null,shadow:false,landNow:true,
   jumpTimes:2,airHitTimes:1,isApplyG:true,controllerOnFloor:true,vecX:0,vecY:0,dampingX:0,dampingY:0,
   childTick:(n.childTick+1)%6}); // goFrame executes renderChildren before the optional same-wall animator.
 }
 animate(n,c.animation);return own(p,n);
}
