// #437 ordinary throws. Original frames 512/537 and native HitVO constants.
// Both actor timelines are silent and award no source frame Qi.
import {isOriginalIkkakuThrows} from "./original-stock-ikkaku.mjs";
import {createBufferedFloorThrows,stockThrowCapture} from "./stock-buffered-floor-throw.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";

const F=Object.freeze;
const throws=createBufferedFloorThrows({id:"ikkaku",symbol:437,specs:{
 1:{signed:isOriginalIkkakuThrows,start:512,stop:527,qi:0,cues:{},capture:stockThrowCapture("sh1"),
    strikes:{518:F({id:"sh12",power:50,hitType:3,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false})}},
 2:{signed:isOriginalIkkakuThrows,start:537,stop:558,qi:0,cues:{},capture:stockThrowCapture("sh2"),
    strikes:{544:F({id:"sh22",power:150,hitType:6,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false})}}
}});
export const isIkkakuThrow=(pack,s)=>throws.isClock(pack,s);

export function pollIkkakuThrow(entry,a,b,input,c,body,constrainedX){
 const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true};
 const attackBuffer=sampleStockThrowButton(a.ikkakuCatchJ,input.attack,poll);
 const skillBuffer=sampleStockThrowButton(a.ikkakuCatchU,input.skill,poll);
 const actor={...a,ikkakuCatchJ:attackBuffer,ikkakuCatchU:skillBuffer};
 const opts={animation:c.animation,worldRan:c.worldRan!==false,speedPlus:c.speedPlus,constrainedX};
 const pack=entry?.ikkakuThrows;
 if(!isOriginalIkkakuThrows(pack)||a.id!=="ikkaku"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==437)return {actor};
 if(a.active==="ikkaku-throw"){
  const s=a.ikkakuThrow;
  return {actor,next:throws.step(s.throwKind,pack,s,opts)};
 }
 if(!poll.poll||!attackBuffer.left&&!skillBuffer.left||!input.left&&!input.right)return {actor};
 const kind=attackBuffer.left?1:2;
 return {actor,next:throws.enter(kind,pack,{...a,actorSymbol:437},b,input,
   {...opts,attackBuffer,skillBuffer,body:body(a),targetBody:body(b),enabled:c.actionEnabled!==false})};
}

export function sampleIkkakuThrow(entry,a,b,body,{animation}={}){
 const s=a.ikkakuThrow;
 if(!s||a.active!=="ikkaku-throw")return null;
 const h=throws.read(s.throwKind,entry.ikkakuThrows,s,a,b,body,{animation});
 return h&&{...h,ikkakuThrow:true};
}
