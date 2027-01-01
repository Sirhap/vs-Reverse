// Shared original ghost mechanism, using the independent live Rukia host.
import {stepStockGhost,isFirstGhostActive} from "./stock-first-ghost-step.mjs";
import {createStockRukiaWalk,STOCK_RUKIA_WALK} from "./stock-rukia-walk.mjs";
import {acceptStockRukiaShikaiGhostEnd} from "./stock-rukia-shikai-host.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const gigai=Object.freeze({walkStart:STOCK_RUKIA_WALK.first,loopFrame:STOCK_RUKIA_WALK.loop});
const shikai=Object.freeze({walkStart:10,loopFrame:27});
const floor=(a)=>a.y===XIANSHI_STAGE.playerBottom&&!a.inAir;
export function stepRukiaGhost(actor,target,mode,keys,{qi,energy,energyCooldown,overload,fzqi,camera,animation,canStart}){
 const transformed=actor.actorSymbol===952;
 const move=mode==="walk"||mode==="shikai"&&["idle","walk"].includes(actor.phase);
 const guard=mode==="guard"||mode==="shikai-guard";
 const active=isFirstGhostActive(actor);
 if(!active&&!move&&!guard)return null;
 const seed={...actor,slot:"p1",actorSymbol:transformed?952:499,alive:true,
  active:active?"ghost-step":move?"move":"guard",grounded:floor(actor),inAir:!floor(actor),
  actionState:active?actor.actionState:guard?20:0,move:{jumpState:null},
  vecX:actor.vecX??0,vecY:actor.vecY??0,gravity:actor.gravity??4,dampingX:actor.dampingX??0,dampingY:actor.dampingY??0,
  qi,energy,energyMax:100,energyCooldown,energyOverLoad:overload,fzqi};
 const ghost=stepStockGhost(seed,target,keys,{stage:XIANSHI_STAGE,camera,animation,canStart,groundOnly:true,walk:transformed?shikai:gigai,
  neutral:a=>({...a,active:"move",frame:1,pose:"idle",phase:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0})});
 if(!ghost)return null;
 const state=ghost.ghostStep.phase==="ended"?(transformed?acceptStockRukiaShikaiGhostEnd(ghost)?.state:createStockRukiaWalk({...ghost,idleChildFrame:2})):Object.freeze(ghost);
 if(!state)throw Error("Missing source Rukia ghost handoff");
 return Object.freeze({state,ghost,mode:ghost.ghostStep.phase==="active"?"ghost-step":transformed?"shikai":"walk"});
}
