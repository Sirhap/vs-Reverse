// Shared original ghost mechanism, using each independent live Rukia host.
import {stepStockGhost,isFirstGhostActive} from "./stock-first-ghost-step.mjs";
import {createStockRukiaWalk,STOCK_RUKIA_WALK} from "./stock-rukia-walk.mjs";
import {createStockRukiaJump,STOCK_RUKIA_JUMP,acceptStockRukiaGhostFall} from "./stock-rukia-jump.mjs";
import {acceptStockRukiaShikaiGhostFall,isStockRukiaShikaiJump} from "./stock-rukia-shikai-jump.mjs";
import {readStockRukiaFreeAirSource} from "./stock-rukia-free-air-source.mjs";
import {createStockJump,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {acceptStockRukiaShikaiGhostEnd} from "./stock-rukia-shikai-host.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const gigai=Object.freeze({walkStart:STOCK_RUKIA_WALK.first,loopFrame:STOCK_RUKIA_WALK.loop});
const shikai=Object.freeze({walkStart:10,loopFrame:27});
const floor=a=>a.y===XIANSHI_STAGE.playerBottom&&!a.inAir;
const physical=(a,transformed)=>{
 const source=a.move?.jumpState??(transformed?createStockJump("rukia_shikai",a):
    createStockRukiaJump({x:a.x,y:a.y,facing:a.facing,stageTraining:true}));
 // Prior world coordinates and velocity are authoritative, not a freshly
 // simulated jump. Physical integration is performed once by stock ghost.
 return {...source,x:a.x,y:a.y,facing:a.facing,vecX:a.vecX,vecY:a.vecY,
  vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,dampingX:a.dampingX??0,dampingY:a.dampingY??0,
  damping2X:a.damping2X??0,damping2Y:a.damping2Y??0,gravity:a.gravity??4};
};
const verticalFor=transformed=>{
 const frames=transformed?STOCK_JUMP_PROFILES.rukia_shikai.frames:{launch:STOCK_RUKIA_JUMP.launch,fall:STOCK_RUKIA_JUMP.drop};
 return {frames,speed:transformed?9:6,children:type=>transformed&&type==="down"?6:0,
  physics:a=>physical(a,transformed),
  finish:(a,p,g)=>({...a,...p,ghostPhysics:null,frame:g.fromFloor?1:frames.fall,
    pose:g.fromFloor?"idle":"jump",actionState:0,actionLabel:g.fromFloor?"站立":"落",grounded:!p.inAir,
    jumpTimes:g.fromFloor?2:g.jumpTimes,childFrame:transformed&&!g.fromFloor?2:0})};
};
export function stepRukiaGhost(actor,target,mode,keys,{qi,energy,energyCooldown,overload,fzqi,camera,animation,canStart}){
 const transformed=actor.actorSymbol===952;
 const move=mode==="walk"||mode==="shikai"&&["idle","walk"].includes(actor.phase);
 const guard=mode==="guard"||mode==="shikai-guard";
 const active=isFirstGhostActive(actor);
 const freeAir=!transformed&&["jump","platform-fall","up-j","air-dash"].includes(mode)?readStockRukiaFreeAirSource(actor):null;
 const shikaiAir=transformed&&mode==="shikai-jump"&&isStockRukiaShikaiJump(actor)&&["rise","midair","descent","fall","drop"].includes(actor.phase);
 const air=actor.inAir===true&&(!!freeAir||shikaiAir);
 if(!active&&!move&&!guard&&!air)return null;
 const airDashGrant=air&&(transformed?actor.horizontalAirGrant&&actor.phase!=="drop":!["air-dash-fall","drop"].includes(freeAir));
 const seed={...actor,slot:"p1",actorSymbol:transformed?952:499,alive:true,
  active:active?"ghost-step":move||air?"move":"guard",grounded:floor(actor),inAir:active?actor.inAir:air||!floor(actor),
  pose:air&&!active?"jump":actor.pose,actionState:active||air?actor.actionState:guard?20:0,
  move:{jumpState:air?{...actor,horizontalAirGrant:airDashGrant}:null},
  vecX:actor.vecX??0,vecY:actor.vecY??0,gravity:actor.gravity??4,dampingX:actor.dampingX??0,dampingY:actor.dampingY??0,
  qi,energy,energyMax:100,energyCooldown,energyOverLoad:overload,fzqi};
 const ghost=stepStockGhost(seed,target,keys,{stage:XIANSHI_STAGE,camera,animation,canStart,vertical:verticalFor(transformed),walk:transformed?shikai:gigai,
  neutral:a=>({...a,active:"move",frame:1,pose:"idle",phase:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0})});
 if(!ghost)return null;
 if(ghost.ghostStep.phase==="active")return Object.freeze({state:Object.freeze(ghost),ghost,mode:"ghost-step"});
 const ground=ghost.ghostStep.type==="ground";
 const state=ground?(transformed?acceptStockRukiaShikaiGhostEnd(ghost)?.state:createStockRukiaWalk({...ghost,idleChildFrame:2})):
  transformed?acceptStockRukiaShikaiGhostFall(ghost):acceptStockRukiaGhostFall(ghost);
 if(!state)throw Error("Missing source Rukia ghost handoff");
 return Object.freeze({state,ghost,mode:ground?transformed?"shikai":"walk":transformed?"shikai-jump":"jump"});
}
