// #618 ordinary floor ghost polls S+L (horizontal) before W+L (up), after
// ordinary floor moves/guard/L. Original missing main snd_ghost_jump is not
// substituted by the separate #21 walking effect (Kenshin has no walk callback).
import {stepStockGhost,isFirstGhostActive} from "./stock-first-ghost-step.mjs";
import {stepKenshinAirGhost} from "./stock-kenshin-air.mjs";
import {ownsKenshinGroundAction,hasKenshinJ3UpUGrant} from "./stock-kenshin-first-j.mjs";
import {ownsKenshinUpU} from "./stock-kenshin-up-u.mjs";
import {ownsKenshinThrow1,ownsKenshinThrow2} from "./stock-kenshin-throw.mjs";
import {isKenshinFloorDashReceipt} from "./stock-ground-dash.mjs";
import {clearKenshinDefense,hasKenshinDefenseGrant} from "./stock-kenshin-defense.mjs";
import {isOriginalKenshinMotion,isOriginalKenshinAir} from "./original-stock-kenshin.mjs";
import {createStockJump} from "./stock-jump.mjs";
import {createStockWalk,STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
const keys=["x","y","facing","vecX","vecY","vec2X","vec2Y","dampingX","dampingY","damping2X","damping2Y","gravity","inAir","isTouchBottom","isTouchSide","platformContact","isApplyG"];
const physics=a=>createStockJump("kenshin",Object.fromEntries(keys.filter(k=>a[k]!=null).map(k=>[k,a[k]])));
const vertical={frames:{launch:48,fall:58},speed:12,children:t=>t==="up"?0:4,physics};
function floorSupported(a,c){
 if(!a.grounded||a.inAir||c.stage!==XIANSHI_STAGE)return false;
 const s=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect??c.camera.screenRect}});
 return !s.inAir&&s.y===a.y&&(s.isTouchBottom||c.stage.floors.includes(s.platformContact));
}
const retire=a=>({...clearKenshinDefense(a),candidateJ:null,kenshinAir:null,kenshinDash:null,kenshinFloorDash:null,kenshinUpU:null,kenshinThrow:null,
 kenshinBisha:null,isDashing:false,airDash:false,steelBody:false,isSuperSteelBody:false,shadow:false,attackEvent:null,
 move:a.move?.actor?.id==="kenshin"&&!a.move.jumpState?a.move:createJumpPreviewState(createStockWalk("kenshin",a))});
export function stepKenshinGhost(actor,target,input,opts,entry){
 if(actor?.id!=="kenshin"||actor.slot!=="p2"||actor.actorSymbol!=null&&actor.actorSymbol!==618||!isOriginalKenshinMotion(entry?.movement)||!isOriginalKenshinAir(entry?.kenshinAir))return null;
 const a={...actor,actorSymbol:618},active=isFirstGhostActive(a);
 if(active&&!a.ghostStep.fromFloor||!active&&a.inAir&&!a.grounded)return stepKenshinAirGhost(a,target,input,opts,entry);
 if(opts.mode!==40||!a.alive||opts.actionEnabled===false)return null;
 const onFloor=floorSupported(a,opts),neutral=a.active==="move"&&["idle","walk"].includes(a.pose)&&a.actionState===0&&!a.move?.jumpState,
   guard=hasKenshinDefenseGrant(entry,a),j=ownsKenshinGroundAction(entry,a),
   dash=a.active==="dash"&&!a.airDash&&isKenshinFloorDashReceipt(entry,a.kenshinFloorDash)&&a.kenshinFloorDash.frame===a.frame,
   ordinary=neutral||guard||j||dash||ownsKenshinUpU(entry,a)||ownsKenshinThrow1(entry.kenshinThrow1,a)||ownsKenshinThrow2(entry.kenshinThrow2,a);
 if(!active&&(!onFloor||!ordinary||![0,10,11,15,20,40].includes(a.actionState)||a.defenseHiting||a.hitGap||!input.dash))return null;
 const policy={onFloor,allowed:ordinary,dashGrant:(neutral||j&&hasKenshinJ3UpUGrant(a.candidateJ,entry.kenshinChain))&&!a.dashUsed,
  actionState:neutral&&input.down?20:a.actionState,walkStop:true,walkChildren:4,doubleDirection:true,physics};
 // The next actual controller callback must never replay the interrupted J/U,
 // grab, dash or guard. A rejected ghost returns null to the original lane.
 const next=stepStockGhost(active?a:retire(a),target,input,{...opts,walk:STOCK_WALK_PROFILES.kenshin,vertical,floorPolicy:policy});
 // GameCtrl's exclusive caster still calls BaseGameSprite.render(), which
 // spends motion and assigns _mainMc.x/y every wall. Ordinary world contact
 // projection is bypassed here; otherwise the actor/afterimage remain drawn
 // at the pre-ghost anchor until the first normal world after idle.
 return next?{...next,renderX:next.x,renderY:next.y}:null;
}
