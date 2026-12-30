// Ordinary #612: two native silent throw timelines. The shared capture gate
// owns buffer, geometry and contact; the source specifies only its scripts.
import {isOriginalToushirouThrows as signed} from "./original-stock-toushirou.mjs";
import {createBufferedFloorThrows,stockThrowCapture} from "./stock-buffered-floor-throw.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";
const F=Object.freeze;
const finish1=F({id:"sh12",power:50,hitType:3,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false});
const finish2=F({id:"sh22",power:150,hitType:6,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false});
const clock=createBufferedFloorThrows({id:"toushirou",symbol:612,specs:{
 1:{signed,start:469,stop:481,qi:10,cues:{},capture:stockThrowCapture("sh1"),strikes:{475:finish1},motion:{frame:474,raw:8,damping:1.6}},
 2:{signed,start:488,stop:508,qi:20,cues:{},capture:stockThrowCapture("sh2"),strikes:{498:finish2},motion:{frame:497,raw:8,damping:1.6}},
}});
export const isToushirouThrow=(pack,s)=>clock.isClock(pack,s);
export function pollToushirouThrow(entry,a,b,input,c,body,constrainedX){
 const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true};
 const attackBuffer=sampleStockThrowButton(a.toushirouCatchJ,input.attack,poll),skillBuffer=sampleStockThrowButton(a.toushirouCatchU,input.skill,poll);
 const actor={...a,toushirouCatchJ:attackBuffer,toushirouCatchU:skillBuffer};
 const opts={animation:c.animation,worldRan:c.worldRan!==false,speedPlus:c.speedPlus,constrainedX},pack=entry?.toushirouThrows;
 if(!signed(pack)||a.id!=="toushirou"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==612)return {actor};
 if(a.active==="toushirou-throw"){const s=a.toushirouThrow;return {actor,next:clock.step(s.throwKind,pack,s,opts)};}
 if(!poll.poll||!attackBuffer.left&&!skillBuffer.left||!input.left&&!input.right)return {actor};
 const kind=attackBuffer.left?1:2;
 return {actor,next:clock.enter(kind,pack,{...a,actorSymbol:612},b,input,{...opts,attackBuffer,skillBuffer,body:body(a),targetBody:body(b),enabled:c.actionEnabled!==false})};
}
export function sampleToushirouThrow(entry,a,b,body,{animation}={}){
 const s=a.toushirouThrow;if(!s||a.active!=="toushirou-throw")return null;
 const h=clock.read(s.throwKind,entry.toushirouThrows,s,a,b,body,{animation});return h&&{...h,toushirouThrow:true};
}
