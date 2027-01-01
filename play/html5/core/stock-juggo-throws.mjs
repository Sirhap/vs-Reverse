// #505 native floor grabs, not the directional 砍技 checker.
import {isOriginalJuggoThrows as signed} from "./original-stock-juggo.mjs";
import {createBufferedFloorThrows,stockThrowCapture} from "./stock-buffered-floor-throw.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";
const F=Object.freeze;
const finish1=F({id:"sh12",power:50,hitType:3,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false});
const finish2=F({id:"sh22",power:160,hitType:3,hitx:15,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
const clock=createBufferedFloorThrows({id:"juggo",symbol:505,specs:{
 1:{signed,start:495,stop:508,qi:10,cues:{500:F([66,67])},capture:stockThrowCapture("sh1"),strikes:{501:finish1},motion:{frame:500,raw:7,damping:1.4}},
 2:{signed,start:521,stop:540,qi:20,cues:{526:F([66]),528:F([172])},capture:stockThrowCapture("sh2"),strikes:{528:finish2}},
}});
export const isJuggoThrow=(pack,s)=>clock.isClock(pack,s);
export function pollJuggoThrow(entry,a,b,input,c,body,constrainedX){
 const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true&&!a.move?.jumpState};
 const attackBuffer=sampleStockThrowButton(a.juggoCatchJ,input.attack,poll),skillBuffer=sampleStockThrowButton(a.juggoCatchU,input.skill,poll),actor={...a,juggoCatchJ:attackBuffer,juggoCatchU:skillBuffer};
 const opts={animation:c.animation,worldRan:c.worldRan!==false,speedPlus:c.speedPlus,constrainedX},pack=entry?.juggoThrows;
 if(!signed(pack)||a.id!=="juggo"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==505)return {actor};
 if(a.active==="juggo-throw"){const s=a.juggoThrow;return {actor,next:clock.step(s.throwKind,pack,s,opts)};}
 if(!poll.poll||!attackBuffer.left&&!skillBuffer.left||!input.left&&!input.right)return {actor};
 const kind=attackBuffer.left?1:2;
 return {actor,next:clock.enter(kind,pack,{...a,actorSymbol:505},b,input,{...opts,attackBuffer,skillBuffer,body:body(a),targetBody:body(b),enabled:c.actionEnabled!==false})};
}
export function sampleJuggoThrow(entry,a,b,body,{animation}={}){
 const s=a.juggoThrow;if(!s||a.active!=="juggo-throw")return null;
 const h=clock.read(s.throwKind,entry.juggoThrows,s,a,b,body,{animation});return h&&{...h,juggoThrow:true};
}
