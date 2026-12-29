// Original Uryuu #387. The two catches and their finishers are independent markers.
import {isOriginalUryuuThrow} from "./original-stock-uryuu.mjs";
import {createBufferedFloorThrows,stockThrowCapture as capture} from "./stock-buffered-floor-throw.mjs";
const F=Object.freeze;
const specs={1:{signed:p=>isOriginalUryuuThrow(p,1),start:451,stop:464,qi:15,cues:{456:[4561,4562]},capture:capture("sh1"),strikes:{457:F({id:"sh12",power:50,hitType:3,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false})}},
 2:{signed:p=>isOriginalUryuuThrow(p,2),start:474,stop:511,qi:15,cues:{480:[4801,4802],493:[493]},capture:capture("sh2"),strikes:{481:F({id:"sh22",power:20,hitType:2,hitx:-3,hity:-6,hurtTime:1000,hurtType:0,isBreakDef:false}),494:F({id:"sh23",power:150,hitType:5,hitx:0,hity:-15,hurtTime:1000,hurtType:1,isBreakDef:false})}}};
const t=createBufferedFloorThrows({id:"uryuu",symbol:387,specs});
export const isUryuuThrowClock=t.isClock,enterUryuuThrow1=(...a)=>t.enter(1,...a),enterUryuuThrow2=(...a)=>t.enter(2,...a);
export const stepUryuuThrow1=(...a)=>t.step(1,...a),stepUryuuThrow2=(...a)=>t.step(2,...a);
export const readUryuuThrow1Hit=(...a)=>t.read(1,...a),readUryuuThrow2Hit=(...a)=>t.read(2,...a);
