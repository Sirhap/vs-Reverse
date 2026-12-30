// #435 native floor catches: normal ground source has no actor StartSound.
// The shared signed kernel preserves the original body-edge/height/facing
// gate, held six-wall input and independent marker contact windows.
import {isOriginalYinThrows} from "./original-stock-yin.mjs";
import {createBufferedFloorThrows,stockThrowCapture} from "./stock-buffered-floor-throw.mjs";
const F=Object.freeze;
const hit=(id,power,hitType,hitx,hity,hurtTime,hurtType)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef:false});
const sh12=hit("sh12",50,3,5,0,1000,0),sh22=hit("sh22",30,1,0,0,300,0),sh23=hit("sh23",30,1,10,0,0,1);
export const yinFloorThrows=createBufferedFloorThrows({id:"yin",symbol:435,specs:{
 1:{signed:isOriginalYinThrows,start:535,stop:546,qi:10,cues:{},capture:stockThrowCapture("sh1"),strikes:{541:sh12}},
 2:{signed:isOriginalYinThrows,start:553,stop:586,qi:10,cues:{},capture:stockThrowCapture("sh2"),
    strikes:{...Object.fromEntries(Array.from({length:13},(_,i)=>[560+i,sh22])),576:sh23,577:sh23,578:sh23}}
}});
