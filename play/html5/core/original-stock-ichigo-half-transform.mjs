import {ichigoFormArt} from "./ichigo-original-form-art.mjs";
import {isOriginalIchigoXuhuaHalfMotion} from "./original-stock-ichigo-xuhua-half.mjs";
const reader=ichigoFormArt({root:new URL("../assets/stock-ichigo-half-transform/",import.meta.url),
 pin:"3fcaf8e3c1942a7bed6c39e85c51ecf598f39814a58dca724fba983218b3aa46",size:3105,frames:25,isNext:isOriginalIchigoXuhuaHalfMotion,nextActor:1855,opening:1048,end:1101,
 cue:(actor,f,sound,next)=>actor===642&&f===1103||actor===1855&&f===1049?next.sound(1049):null});
export const isOriginalStockIchigoHalfTransform=reader.is,loadOriginalStockIchigoHalfTransform=reader.load;
