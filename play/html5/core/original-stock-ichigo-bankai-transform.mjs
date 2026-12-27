import {ichigoFormArt} from "./ichigo-original-form-art.mjs";
import {isOriginalIchigoWanjieMotion} from "./original-stock-ichigo-wanjie.mjs";
const reader=ichigoFormArt({root:new URL("../assets/stock-ichigo-bankai-transform/",import.meta.url),
 pin:"170065ec0d91f7f0e15805d3bfc462e90cd25a04117a65f4bd39d0b5dc27178c",size:6363,frames:91,isNext:isOriginalIchigoWanjieMotion,nextActor:1168,opening:912,end:970,
 cue:(actor,f,sound,next)=>actor===642&&f===1009?sound[601]:actor===1168&&f===938?next.sound(938):null});
export const isOriginalStockIchigoBankaiTransform=reader.is,loadOriginalStockIchigoBankaiTransform=reader.load;
