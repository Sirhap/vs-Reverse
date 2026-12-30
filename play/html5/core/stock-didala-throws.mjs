import {isOriginalDidalaThrow1,isOriginalDidalaThrow2} from "./original-stock-didala.mjs";
import {createBufferedFloorThrows,stockThrowCapture} from "./stock-buffered-floor-throw.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";

// #524 grants Qi on the capture frame, independently of marker intersection.
const throws=createBufferedFloorThrows({id:"didala",symbol:524,specs:{
 1:{signed:isOriginalDidalaThrow1,start:411,stop:427,qi:10,cues:{416:[416,4161]},capture:stockThrowCapture("sh1"),
    strikes:{419:Object.freeze({id:"sh12",power:50,hitType:3,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false})}},
 2:{signed:isOriginalDidalaThrow2,start:433,stop:471,qi:20,cues:{440:[440],448:[448]},capture:stockThrowCapture("sh2"),
    strikes:{448:Object.freeze({id:"sh22",power:150,hitType:7,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false})}}
}});

export const didalaThrowPack=(entry,s)=>s.throwKind===1?entry.didalaThrow1:entry.didalaThrow2;

export function pollDidalaThrow(entry,a,b,input,c,body,constrainedX){
 const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true};
 const attackBuffer=sampleStockThrowButton(a.didalaCatchJ,input.attack,poll);
 const skillBuffer=sampleStockThrowButton(a.didalaCatchU,input.skill,poll);
 const actor={...a,didalaCatchJ:attackBuffer,didalaCatchU:skillBuffer};
 const options={animation:c.animation,speedPlus:c.speedPlus,constrainedX};
 if(a.active==="didala-throw"){
  const s=a.didalaThrow;
  return {actor,next:throws.step(s.throwKind,didalaThrowPack(entry,s),s,options)};
 }
 if(!poll.poll||!attackBuffer.left&&!skillBuffer.left||!input.left&&!input.right)return {actor};
 const kind=attackBuffer.left?1:2;
 const next=throws.enter(kind,kind===1?entry.didalaThrow1:entry.didalaThrow2,{...a,actorSymbol:524},b,input,
   {...options,attackBuffer,skillBuffer,body:body(a),targetBody:body(b)});
 return {actor,next};
}

export function sampleDidalaThrow(entry,a,b,target,world){
 const s=a.didalaThrow;
 const hit=throws.read(s.throwKind,didalaThrowPack(entry,s),s,a,b,target,world);
 return hit&&{...hit,didalaThrow:true};
}
