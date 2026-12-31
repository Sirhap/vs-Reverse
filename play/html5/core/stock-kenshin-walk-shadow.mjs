// FighterMcCtrler F10 starts shadow(255,50,-255); idle/doAction/hurt end emission.
// Source EffectCtrl runs independent 30Hz afterimage capture/decay, not a dash effect.
import {createStockPoseShadow} from "./stock-pose-shadow.mjs";
import {isOriginalKenshinMotion} from "./original-stock-kenshin.mjs";
const isWalk=a=>a?.id==="kenshin"&&a.slot==="p2"&&a.active==="move"&&a.pose==="walk"&&a.frame>=10&&a.frame<=20;
export function createKenshinWalkShadow(motion){
 if(!isOriginalKenshinMotion(motion))throw TypeError("Original Kenshin walk source required");
 return createStockPoseShadow(isWalk,a=>Math.max(0,(a.move?.evidence?.childFrame??1)-1),(ctx,a)=>motion.draw(ctx,a.frame,a.x,a.y,a.facing,a.child,true));
}
