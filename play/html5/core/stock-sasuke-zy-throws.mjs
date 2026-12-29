// Cursed #966: neither native throw grants startup Qi. Hit power earns it separately.
import {isOriginalSasukeZyThrows as signed} from "./original-stock-sasuke-zy.mjs";
import {createBufferedFloorThrows,stockThrowCapture} from "./stock-buffered-floor-throw.mjs";
const F=Object.freeze,finish1=F({id:"sh12",power:50,hitType:3,hitx:5,hity:-3,hurtTime:1000,hurtType:0,isBreakDef:false}),finish2=F({id:"sh22",power:150,hitType:9,hitx:15,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
export const cursedFloorThrows=createBufferedFloorThrows({id:"sasuke_zy",symbol:966,specs:{
 1:{signed,start:456,stop:471,qi:0,cues:{461:[461],462:[462]},capture:stockThrowCapture("sh1"),strikes:{463:finish1}},
 2:{signed,start:480,stop:494,qi:0,cues:{485:[485],487:[487]},capture:stockThrowCapture("sh2"),strikes:{487:finish2,489:finish2,491:finish2}},
}});
