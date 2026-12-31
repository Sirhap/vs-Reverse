// Mode40 same seat, signed #612 transformation then independent #894 role.
import {enterToushirouWankai,stepToushirouWankai,enterToushirouWankaiIntro,stepToushirouWankaiIntro,isToushirouWankaiClock,isToushirouWankaiIntro} from "./stock-toushirou-wankai.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {beginStockSingleFocus,stepStockSingleFocus} from "./stock-settlement-stage.mjs";
const F=Object.freeze;
export const ownsTrainingToushirouWanjie=(e,a)=>a?.slot==="p2"&&a.id==="toushirou_wanjie"&&a.actorSymbol===894&&isToushirouWankaiIntro(e?.toushirouWanjie?.movement,a.toushirouForm);
export const toushirouWankaiFocus=(e,a)=>a?.active==="toushirou-transform"&&a.toushirouTransform?.casterOnly&&(isToushirouWankaiClock(e?.toushirouWankai,a.toushirouTransform)||ownsTrainingToushirouWanjie(e,a));
function advance(e,a,s,animation,worldRan){
 const root=e.toushirouWankai,motion=e.toushirouWanjie.movement;
 let n=isToushirouWankaiClock(root,s)?stepToushirouWankai(root,s,{animation,worldRan}):stepToushirouWankaiIntro(motion,s,{animation,worldRan});
 if(n.pose==="transfer-boundary"){n=enterToushirouWankaiIntro(root,motion,n);if(!n)throw Error("Invalid #894 handoff");}
 const form=n.actorSymbol===894?n:null;
 const next={...a,...n,qi:a.toushirouTransform?a.qi:s.qi,outerFrame:form?3:2,active:"toushirou-transform",actionLabel:form?"开场":"万解",candidateJ:null,
   toushirouTransform:n,toushirouForm:form,cachedBodyFrame:null,canBeHit:n.allowBeHit,isAllowBeHit:n.allowBeHit,vecX:0,vecY:0,dampingX:0,steelBody:false,move:null};
 if(n.pose!=="idle")return next;
 const stand=createStockWalk("toushirou_wanjie",next);
 return {...next,...stand,active:"move",pose:"idle",actionLabel:"站立",actionState:0,move:createJumpPreviewState(stand),frame:1,cachedBodyFrame:1,idleFrame:1,toushirouTransform:null};
}
export function stepTrainingToushirouWankai(e,a,input,c){
 if(c.mode!==40||a.slot!=="p2"||!e?.toushirouWankai||!e.toushirouWanjie)return null;
 const s=a.toushirouTransform??enterToushirouWankai(e.toushirouWankai,e.firstJ,{...a,actorSymbol:a.actorSymbol??612},input,{enabled:c.actionEnabled!==false});
 // GameCtrl runs renderAnimate before the action poll (then goFrame).
 // A new root must not spend that already-completed animation callback.
 if(s)return advance(e,a,s,a.toushirouTransform?c.animation:false,true);
 // Matched neutral low-Qi chord consumes the native wankai poll, not J or K.
 if(a.id==="toushirou"&&a.active==="move"&&a.pose==="idle"&&a.grounded&&input.attack&&input.jump&&!input.up&&!input.down&&c.actionEnabled!==false)return {...a,vecX:0};
 return null;
}
export function advanceTrainingToushirouWankai(e,battle,animation){
 const a=battle.p2,s=a.toushirouTransform;if(!toushirouWankaiFocus(e,a))return null;
 const camera=stepStockSingleFocus(s.event?.type==="start-wankai"?beginStockSingleFocus(battle.camera):battle.camera,a);
 return {...battle,p2:advance(e,a,s,animation,false),camera,outerTick:battle.outerTick+1,animation:false,contacts:F([])};
}
