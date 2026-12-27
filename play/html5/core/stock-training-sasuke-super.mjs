// Mode40's actual #548 input and world host. No CPU/TEAM or KO admission.
import {enterSasukeSuper,stepSasukeSuper,isSasukeSuperClock,stepSasukeSuperFire,isSasukeSuperFire} from "./stock-sasuke-super-branch.mjs";
import {stopSasukeGroundDashForBisha} from "./stock-ground-dash.mjs";
import {beginStockSingleFocus,stepStockSingleFocus} from "./stock-settlement-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createStockJump} from "./stock-jump.mjs";
import {createJumpPreviewState,resumeJumpAfterDash} from "./jump-preview-state.mjs";
const F=Object.freeze;
function adopt(a,s,qi){return {...a,...s,qi,active:"sasuke-super",sasukeSuper:s,sasukeSuperFire:s.fire??a.sasukeSuperFire,steelBody:s.superSteel,
 isApplyG:s.gravityOn,cachedBodyFrame:s.bodyWarm?s.frame:null,candidateJ:null};}
export function tickSasukeSuperCutIn(entry,battle,animation){
 const a=battle.p2,s=a.sasukeSuper;if(!s?.casterOnly||a.active!=="sasuke-super"||!isSasukeSuperClock(entry,s))return null;
 const only=stepSasukeSuper(entry,s,{animation,worldRan:false});
 const cam=battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera);
 return {...battle,p2:adopt(a,only,a.qi),outerTick:battle.outerTick+1,animation:false,contacts:F([]),camera:stepStockSingleFocus(cam,a)};
}
export function stepTrainingSasukeSuper(e,a,b,input,c,fixed,clear){
 if(c.mode!==40)return null;
 return stepStockSasukeSuperActor(e,a,b,input,c,fixed,clear,{training:true});
}
// Shared actor source, with non-training hit authorization kept independent.
export function stepStockSasukeSuperActor(e,a,b,input,c,fixed,clear,{training=false}={}){
 if(a.slot!=="p2"||!e.superEntry)return null;
 const prev=a.active==="sasuke-super"?a.sasukeSuper:null,s=prev??enterSasukeSuper(e,a,input,c.actionEnabled!==false,{training});if(!s)return null;
 // GameLogic fixed position and old fighter velocity precede FighterCtrl.doAction.
 const x=fixed.x+(!prev?(a.vecX??0)*(c.speedPlus??.5):0);
 const n=stepSasukeSuper(e,s,{animation:c.animation,x,y:fixed.y,target:b,hurtReceipt:b.xzAirHurt?b.sasukeSuperHurtHit:null});
 const gap=c.animation&&a.hitGap>0?a.hitGap-1:a.hitGap;
 const release=a.hitGap>0&&gap===0;
 const actor=adopt({...a,hitGap:gap,...(release?{canBeHit:true,isAllowBeHit:true}:{}),...(!prev?{...stopSasukeGroundDashForBisha(a),...(a.active==="guard"?{ownGuardGrant:null,defenseActive:false,defenseHiting:false,isDefensing:false,defenseHit:null}: {})}:{}),inAir:fixed.inAir,grounded:!fixed.inAir},n,prev?a.qi:s.qi);if(n.pose!=="idle")return actor;
 const clean=clear({...actor,sasukeSuper:null,sasukeSuperFire:actor.sasukeSuperFire,steelBody:false,gravityOn:true});
 if(!fixed.inAir)return clean;
 const seed=createJumpPreviewState(createStockWalk("sasuke",actor)),jump=createStockJump("sasuke",{x:n.x,y:n.y,facing:n.facing,inAir:true,controllerOnFloor:false,jumpTimes:0});
 const move=resumeJumpAfterDash(seed,jump,c.tick);return {...clean,...move.actor,move,inAir:true,grounded:false,active:"move",actionState:0,actionLabel:"落",cachedBodyFrame:null};
}
export function tickStockSasukeFire(e,a,c){
 const s=a.sasukeSuperFire;if(!s||!isSasukeSuperFire(e,s))return a;
 const n=stepSasukeSuperFire(e,s,{animation:c.animation,worldRan:true});return {...a,sasukeSuperFire:n.removed?null:n};
}

export const tickTrainingSasukeFire=tickStockSasukeFire;
