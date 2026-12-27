// #1168 consumes a single air attack. The old vector is paid before doAction clears it.
import {enterIchigoWanjieAirJ,stepIchigoWanjieAirJ} from "./stock-ichigo-wanjie-air-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {resumeJumpFromAction} from "./jump-preview-state.mjs";
export function advanceBankaiAirJ(pack,a,input,c){
 const last=a.bankaiAirJ,entry=last??enterIchigoWanjieAirJ(pack.motion,pack.airJ,a,input,{enabled:c.actionEnabled!==false});
 if(!entry)return null;
 const n=stepStockJumpPhysics({...a.move.jumpState,...(last?a:{}),x:a.x,y:a.y},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 if(!last){if(!n.inAir)return null;Object.assign(n,{vecX:0,vecY:0,dampingX:0,dampingY:0});}
 if(entry.airMove&&n.inAir&&c.actionEnabled!==false)n.x+=(Number(!!input.right)-Number(!!input.left))*12*(c.speedPlus??.5);
 const s=last?stepIchigoWanjieAirJ(pack.airJ,last,{animation:c.animation,x:n.x,y:n.y}):entry;
 if(s.pose==="handoff"){
  const move=resumeJumpFromAction(a.move,{...n,fighter:a.id},c.tick,{fromFrame:s.frame,jumpTimes:0});
  return {...a,...n,...move.actor,move,bankaiAirJ:null,active:"move",grounded:!n.inAir,airJSpent:n.inAir,frame:move.actor.frame,cachedBodyFrame:c.animation?move.actor.frame:null,actionLabel:n.inAir?"落":"落地",actionState:0,attackEvent:null};
 }
 return {...a,...n,bankaiAirJ:s,active:"bankai-air-j",pose:"jump",actionState:s.actionState,actionLabel:s.actionLabel,grounded:!n.inAir,frame:s.frame,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,airJSpent:true,attackEvent:last?null:94};
}
