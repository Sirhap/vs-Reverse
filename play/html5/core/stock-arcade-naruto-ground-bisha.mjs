// #737 必杀 F612..704. FighterCtrler.justHit("bs1") reads the current
// target's hurtHit, not the displayed overlap and not defenseHit.
import {isOriginalNarutoGroundBisha} from "./original-naruto-ground-bisha.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
const own=new WeakMap(),freeze=Object.freeze;
const damp=(v,k)=>Math.sign(v)*Math.max(0,Math.abs(v)-k);
export function canEnterNarutoGroundBisha(a,input,enabled){
 return !!(enabled&&a.alive&&a.grounded&&!a.inAir&&a.qi>=100&&a.qi<=300&&
  input.super&&!["up","down","assist","attack","skill","jump","dash"].some(k=>input[k])&&
  (a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||
   a.active==="naruto-u"&&a.frame>=411&&a.frame<420));
}
export function ownsNarutoGroundBisha(s,p,m){const o=own.get(s);return !!o&&o.p===p&&o.m===m&&isOriginalNarutoGroundBisha(p);}
export function stepNarutoGroundBisha(p,m,a,prior,{input={},enabled=true,animation=false,camera,stage,speedPlus=.5,justHit=null}={}){
 if(!isOriginalNarutoGroundBisha(p)||!isArcadeNarutoPlayer(a,m)||!stage||!camera||!Number.isFinite(speedPlus)||speedPlus<=0||
    (prior?!ownsNarutoGroundBisha(prior,p,m)||prior.frame===1:!canEnterNarutoGroundBisha(a,input,enabled)))return null;
 const s=stepNarutoGroundBishaMotion(p,a,prior,{animation,camera,stage,speedPlus,justHit});
 if(!s)return null;
 own.set(s,{p,m});return s;
}
// Shared authored clock only; caller owns action admission.
export function stepNarutoGroundBishaMotion(p,a,prior,{animation=false,camera,stage,speedPlus=.5,justHit=null}={}){
 if(!isOriginalNarutoGroundBisha(p)||!stage||!camera||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const start=!prior;
 let x=a.x,y=a.y,isTouchBottom=a.isTouchBottom,isTouchSide=a.isTouchSide,vecX=prior?.vecX??a.vecX,dampingX=prior?.dampingX??(a.dampingX??0),
     vec2X=a.vec2X??0,damping2X=a.damping2X??0,frame=prior?.frame??612,casterOnly=prior?.casterOnly??false,
     actionState=prior?.actionState??12,actionLabel=prior?.actionLabel??"必杀",cueFrame=null,shine=null;
 if(!casterOnly){
  const fixed=resolveStagePosition({...a,vecX,vec2X},{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
  y=fixed.y;isTouchBottom=fixed.isTouchBottom;isTouchSide=fixed.isTouchSide;
  x=fixed.x+(fixed.vecX+(fixed.vec2X??0))*speedPlus;
  vecX=damp(fixed.vecX,dampingX*speedPlus/.5);vec2X=damp(fixed.vec2X??0,damping2X*speedPlus/.5);
 }
 if(start){vecX=0;dampingX=0;}
 if(animation){
  frame++;
  if(frame===649){if(typeof justHit!=="function")return null;frame=justHit("bs1")?651:694;}
  if(frame===615)casterOnly=true;
  if(frame===638){casterOnly=false;vecX=8*a.facing;dampingX=0;}
  if(frame===651||frame===694){dampingX=1.6;actionLabel=frame===651?"必杀1":"必杀0";}
  if(frame===653||frame===680)shine=frame===653?303095:0xffffff;
  if(frame===690)actionState=40;
  if(frame===705){frame=1;actionState=0;actionLabel="站立";vecX=dampingX=0;}
  if([615,622,626,638,652,653,680,694].includes(frame))cueFrame=frame;
 }
 const s=freeze({x,y,isTouchBottom,isTouchSide,frame,actionState,actionLabel,vecX,vec2X,dampingX,damping2X,qi:start?a.qi-100:a.qi,
  casterOnly,cueFrame,shine,body:p.frame(frame)?.body??null,hit:p.frame(frame)?.hit??null});
 return s;
}
