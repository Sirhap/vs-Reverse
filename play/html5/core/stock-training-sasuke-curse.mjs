// Mode40 only: native outer F2 -> F3 movie replacement within the same P2 slot.
import {enterSasukeWankai,stepSasukeWankai,isSasukeWankaiClock} from "./stock-sasuke-wankai.mjs";
import {acceptSasukeCurseOpening,stepSasukeCurseOpening,isSasukeCurseOpening} from "./stock-sasuke-curse-opening.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {beginStockSingleFocus,stepStockSingleFocus} from "./stock-settlement-stage.mjs";
const F=Object.freeze;
export const ownsTrainingSasukeCurse=(entry,a)=>a?.id==="sasuke_zy"&&isSasukeCurseOpening(entry?.curse?.movement,a.sasukeForm);
function advance(e,a,s,animation,worldRan){
 const before=isSasukeWankaiClock(e.wankai,s);
 let n=before?stepSasukeWankai(e.wankai,s,{animation,worldRan}):stepSasukeCurseOpening(e.curse.movement,s,{animation,worldRan});
 if(n.pose==="transfer-boundary"){
  n=acceptSasukeCurseOpening(e.wankai,n,e.curse.movement);if(!n)throw Error("Failed to transfer authentic Sasuke movie");
 }
 const qi=a.sasukeTransform?a.qi:s.qi,next={...a,...n,qi,active:"sasuke-transform",canBeHit:n.allowBeHit,isAllowBeHit:n.allowBeHit,
  cachedBodyFrame:null,steelBody:false,sasukeTransform:n,sasukeForm:n.actorSymbol===966?n:null};
 if(n.pose!=="idle")return next;
 const stand=createStockWalk("sasuke_zy",next);return {...next,...stand,active:"move",move:createJumpPreviewState(stand),idleFrame:n.childFrame,
  cachedBodyFrame:1,justDefenseFrames:6,actionState:0,sasukeTransform:null,sasukeForm:n};
}
export function stepTrainingSasukeCurse(entry,a,input,c){
 if(c.mode!==40||a.slot!=="p2"||!entry?.wankai||!entry.curse)return null;
 const s=a.sasukeTransform??enterSasukeWankai(entry.wankai,a,input,{enabled:c.actionEnabled!==false});if(!s)return null;
 return advance(entry,a,s,c.animation,true);
}
export function tickTrainingSasukeCurseCutIn(e,battle,animation){
 const a=battle.p2,s=a.sasukeTransform;
 if(!s?.casterOnly||a.active!=="sasuke-transform"||!isSasukeWankaiClock(e?.wankai,s)&&!isSasukeCurseOpening(e?.curse?.movement,s))return null;
 const camera=stepStockSingleFocus(s.event?.type==="start-wankai"?beginStockSingleFocus(battle.camera):battle.camera,{x:a.x,y:a.y});
 return {...battle,camera,p2:advance(e,a,s,animation,false),outerTick:battle.outerTick+1,animation:false,contacts:F([])};
}
