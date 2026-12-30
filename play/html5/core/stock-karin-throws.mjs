// Karin #425 F531/F551 pay source Qi at capture; original dual PCM at F535/F557.
// Use the same authenticated ground-throw collision kernel as other normal fighters.
import {isOriginalKarinThrows as signed} from "./original-stock-karin.mjs";
import {createBufferedFloorThrows,stockThrowCapture} from "./stock-buffered-floor-throw.mjs";
const F=Object.freeze,finish1=F({id:"sh12",power:50,hitType:3,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false}),finish2=F({id:"sh22",power:150,hitType:6,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false});
export const karinFloorThrows=createBufferedFloorThrows({id:"karin",symbol:425,specs:{
 1:{signed,start:530,stop:544,qi:10,cues:{535:[535,5351]},capture:stockThrowCapture("sh1"),strikes:{536:finish1}},
 2:{signed,start:550,stop:569,qi:20,cues:{557:[557,5571]},capture:stockThrowCapture("sh2"),strikes:{557:finish2}},
}});
