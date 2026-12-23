// In-match root F3 handoff, not the separately selected rukia_shijie FighterVO.
// FighterCtrler.initMc creates a new FighterMC on the SAME FighterMain. Its
// setMc() calls idle() before goFrame("开场"); no old #499 frame survives.
import {isStockRukiaWanKaiHandoff} from "./stock-rukia-wankai.mjs";
const freeze=Object.freeze,owned=new WeakSet();
const event=(type,frame,more={})=>freeze({type,frame,...more});
const emit=(s,events)=>{owned.add(s);return freeze({state:freeze(s),receipt:freeze({sourceFrame:s.frame,events:freeze(events)})});};
export const isStockRukiaShikaiHost=s=>owned.has(s);
export function acceptStockRukiaShikaiHandoff(old){
 if(!isStockRukiaWanKaiHandoff(old))return null;
 const {x,y,facing,vec2X}=old;
 return emit({id:"rukia",fighterId:"rukia",actorSymbol:952,outerFrame:3,x,y,facing,vecX:0,vec2X,vecY:0,
   pose:"opening",phase:"opening",frame:1035,actionLabel:"开场",actionState:50,casterOnly:true,allowBeHit:true,
   bodyWarm:false,bodyCache:0,idleChildFrame:null,idleFacingTicks:0},[event("shikai-start",1035,{actorSymbol:952,fromFrame:1097})]);
}
// Opening 1035–1095 has no bdmn. Once idle's #510 appears, getBounds
// transforms its source #4 using the body matrix and outer translation.
export function readStockRukiaShikaiBody(s){
 if(!owned.has(s)||!s.bodyWarm)return null;
 const left=-227/20,y=-890/20,width=1319*21528/65536/20,height=810*72356/65536/20;
 return freeze({x:s.x+(s.facing===1?left:-left-width),y:s.y+y,width,height});
}
export function stepStockRukiaShikaiHost(p,{animation=false,worldRan=true,paused=false,constrainedX,speedPlus=.5,targetX,left=false,right=false,actionEnabled=true}={}){
 if(!owned.has(p))throw TypeError("Expected in-match Rukia Shikai host");
 if(paused||(!worldRan&&!p.casterOnly))return freeze({state:p,receipt:null});
 if(!Number.isFinite(speedPlus)||speedPlus<0||!Number.isFinite(constrainedX??p.x))throw TypeError("Invalid host world step");
 const s={...p},events=[];
 if(!p.casterOnly){
   s.x=(constrainedX??p.x)+(p.vecX+p.vec2X)*speedPlus;
   s.vec2X=Math.sign(p.vec2X)*Math.max(0,Math.abs(p.vec2X)-.9*speedPlus/.5);
   // FighterMC.setMc -> idle/setAllAct armed move even during the new
   // opening. endWanKai at 1085 re-enables ordinary world input.
   const direction=actionEnabled?Number(!!right)-Number(!!left):0;
   if(direction){
     if(s.phase!=="walk"){
       Object.assign(s,{phase:"walk",pose:"walk",frame:10,actionState:0,actionLabel:"走",idleChildFrame:null});
       events.push(event("shikai-walk",10));
     }
     s.facing=direction;s.vecX=9*direction;
   }else if(s.phase==="walk"){
     // goFrame("站立",false) advances the newly placed inner child to 2.
     Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",vecX:0,idleChildFrame:2,idleFacingTicks:0});
     events.push(event("shikai-stand",1));
   }
 }
 if(animation){
   if(s.phase==="opening"){
     ++s.frame;
     if(s.frame===1037)events.push(event("shikai-voice",1037,{sounds:freeze([330,651])}));
     if(s.frame===1085){s.casterOnly=false;events.push(event("wankai-end",1085));}
     if(s.frame===1096){
       // idle()->goFrame("站立",false) advances #509 1→2; renderAnimate()
       // resumes in that same new FighterMC and calls renderChildren 2→3.
       Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,bodyWarm:true,idleChildFrame:3});
       events.push(event("shikai-idle",1,{callbackFrame:1096}));
     }
   }else if(s.phase==="walk"){
     s.frame=s.frame===26?10:s.frame+1;
     if(s.frame===12||s.frame===20)events.push(event("shikai-step",s.frame));
   }else s.idleChildFrame=s.idleChildFrame%12+1;
   if(s.phase==="idle"&&++s.idleFacingTicks>5){
     if(Number.isFinite(targetX))s.facing=s.x<targetX?1:-1;
     s.idleFacingTicks=0;
   }
 }
 // findBodyArea runs after animation only. goFrame alone does not
 // populate a never-before-seen F1/10–26 in the new FighterMC cache.
 const bit=s.phase==="opening"?0:s.frame===1?1:1<<(s.frame-9);
 if(animation)s.bodyCache|=bit;
 s.bodyWarm=Boolean(s.bodyCache&bit);
 return emit(s,events);
}
