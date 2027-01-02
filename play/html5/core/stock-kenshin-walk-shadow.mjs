import {isFirstGhostActive,isGroundGhostActive} from "./stock-first-ghost-step.mjs";
// FighterMcCtrler F10 starts shadow(255,50,-255); idle/doAction/hurt end emission.
// Source EffectCtrl runs independent 30Hz afterimage capture/decay, not a dash effect.
import {createStockPoseShadow} from "./stock-pose-shadow.mjs";
import {isOriginalKenshinMotion} from "./original-stock-kenshin.mjs";
const isWalk=a=>a?.id==="kenshin"&&a.slot==="p2"&&a.active==="move"&&a.pose==="walk"&&a.frame>=10&&a.frame<=20;
export function createKenshinWalkShadow(motion){
 if(!isOriginalKenshinMotion(motion))throw TypeError("Original Kenshin walk source required");
 const ghost=a=>a?.id==="kenshin"&&a.slot==="p2"&&isFirstGhostActive(a);
 // One source target ShadowEffectView: F10's walk RGB immediately overrides
 // the blue ghost tint for horizontal ghost; vertical keeps blue. Old captures
 // retain their actual original tint even when the shared emitter changes.
 return createStockPoseShadow(a=>isWalk(a)||ghost(a),
  a=>Math.max(0,(ghost(a)?a.ghostChildFrame:a.move?.evidence?.childFrame??1)-1),
  (ctx,a)=>motion.draw(ctx,a.frame,a.x,a.y,a.facing,a.child,a.source==="ghost"?"ghost":true),
  a=>ghost(a)&&!isGroundGhostActive(a)?"ghost":"walk");
}
