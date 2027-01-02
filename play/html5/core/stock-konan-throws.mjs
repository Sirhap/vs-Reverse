// konan_fla/MainTimeline defines sh1/sh2 and sh12/sh22. The throw root
// has no sound tag. Only real intersections start the common impact media.
import {isOriginalKonanThrows as signed} from "./original-stock-konan.mjs";
import {createBufferedFloorThrows,stockThrowCapture} from "./stock-buffered-floor-throw.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";

const finish1=Object.freeze({id:"sh12",power:50,hitType:6,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false});
const finish2=Object.freeze({id:"sh22",power:150,hitType:6,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false});
const clock=createBufferedFloorThrows({id:"konan",symbol:561,specs:{
 1:{signed,start:556,stop:570,qi:10,cues:{},capture:stockThrowCapture("sh1"),strikes:{562:finish1}},
 2:{signed,start:575,stop:591,qi:10,cues:{},capture:stockThrowCapture("sh2"),strikes:{582:finish2}}
}});
export const isKonanThrow=clock.isClock;
export function pollKonanThrow(pack,a,target,input,c,body,constrainedX){
 if(!signed(pack)||c.mode!==40||a.id!=="konan"||a.slot!=="p2"||(a.actorSymbol??561)!==561)return {actor:a};
 const sample={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded&&!a.move?.jumpState};
 const attackBuffer=sampleStockThrowButton(a.konanCatchJ,input.attack,sample);
 const skillBuffer=sampleStockThrowButton(a.konanCatchU,input.skill,sample);
 const actor={...a,konanCatchJ:attackBuffer,konanCatchU:skillBuffer};
 const opts={animation:c.animation,speedPlus:c.speedPlus,constrainedX,worldRan:c.worldRan!==false};
 if(a.active==="konan-throw"){
  const s=a.konanThrow;
  if(!isKonanThrow(pack,s)||s.frame!==a.frame)return {actor};
  return {actor,next:clock.step(s.throwKind,pack,s,{...opts,secondaryX:a.vec2X,secondaryDamping:a.damping2X})};
 }
 if(!sample.poll||!attackBuffer.left&&!skillBuffer.left||!input.left&&!input.right)return {actor};
 const next=clock.enter(attackBuffer.left?1:2,pack,{...a,actorSymbol:561},target,input,
  {...opts,attackBuffer,skillBuffer,body:body(a),targetBody:body(target)});
 return {actor,next};
}
export function sampleKonanThrow(pack,a,b,body,c){
 const s=a.konanThrow;
 if(a.active!=="konan-throw"||c.mode!==40||!isKonanThrow(pack,s))return null;
 const h=clock.read(s.throwKind,pack,s,a,b,body,{animation:c.animation});
 return h&&{...h,konanThrow:true};
}
