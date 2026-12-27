// #1168 consumes a single air attack. The old vector is paid before doAction clears it.
import {enterIchigoWanjieAirJ,stepIchigoWanjieAirJ} from "./stock-ichigo-wanjie-air-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {enterIchigoWanjieAirU,stepIchigoWanjieAirU} from "./stock-ichigo-wanjie-air-u.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {resumeJumpFromAction} from "./jump-preview-state.mjs";
export function advanceBankaiAirJ(pack,a,input,c){
 const last=a.bankaiAirJ,entry=last??enterIchigoWanjieAirJ(pack.motion,pack.airJ,a.bankaiUpU??a,input,{upU:pack.upU,enabled:c.actionEnabled!==false});
 if(!entry)return null;
 const n=stepStockJumpPhysics({...a.move.jumpState,...(last||a.bankaiUpU?a:{}),x:a.x,y:a.y},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 if(!last){if(!n.inAir)return null;Object.assign(n,{vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true});}
 if(entry.airMove&&n.inAir&&c.actionEnabled!==false)n.x+=(Number(!!input.right)-Number(!!input.left))*12*(c.speedPlus??.5);
 const s=last?stepIchigoWanjieAirJ(pack.airJ,last,{animation:c.animation,x:n.x,y:n.y}):entry;
 if(s.pose==="handoff"){
  const move=resumeJumpFromAction(a.move,{...n,fighter:a.id},c.tick,{fromFrame:s.frame,jumpTimes:0});
  return {...a,...n,...move.actor,move,bankaiAirJ:null,active:"move",grounded:!n.inAir,airJSpent:n.inAir,frame:move.actor.frame,cachedBodyFrame:c.animation?move.actor.frame:null,actionLabel:n.inAir?"落":"落地",actionState:0,attackEvent:null};
 }
 return {...a,...n,bankaiUpU:null,bankaiAirJ:s,active:"bankai-air-j",pose:"jump",actionState:s.actionState,actionLabel:s.actionLabel,grounded:!n.inAir,frame:s.frame,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,airJSpent:true,attackEvent:last?null:94};
}


// The ground contact callback owns F123. Airborne loops never manufacture it.
export function advanceBankaiAirU(p,a,input,c){
 const prior=a.bankaiAirU;
 if(!p.airU||!prior&&(input?.attack||input?.super||!a.alive))return null;
 const entry=prior??enterIchigoWanjieAirU(p.motion,p.airU,a.bankaiAirJ??a.bankaiUp??a,input,{airJ:p.airJ,upper:p.upJ,enabled:c.actionEnabled!==false});
 if(!entry)return null;
 const n=stepStockJumpPhysics({...a.move?.jumpState,...(a.active==="move"?{}:a),x:a.x,y:a.y},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 if(!prior&&!n.inAir)return null;
 const touchedFloor=!!prior&&prior.pose==="dive"&&a.inAir&&!n.inAir;
 if(!prior||touchedFloor)Object.assign(n,{vecX:0,vecY:0,dampingX:0,dampingY:0});
 const s=prior?stepIchigoWanjieAirU(p.airU,prior,{animation:c.animation,x:n.x,y:n.y,touchedFloor}):entry;
 if(s.pose==="handoff")return neutralActor({...a,...n,bankaiAirU:null,airJSpent:false},c.animation);
 return {...a,...n,bankaiAirU:s,bankaiAirJ:null,bankaiUp:null,bankaiJ:null,bankaiJ2:null,bankaiJ3:null,active:"bankai-air-u",pose:s.pose==="dive"?"jump":"attack",actionLabel:s.actionLabel,actionState:s.actionState,
  grounded:!n.inAir,airJSpent:s.pose==="dive",frame:s.frame,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:prior?null:110,
  qi:Math.min(300,a.qi+s.qiDelta),...(s.velocityY!==null?{vecY:s.velocityY,dampingY:0}:{}),airHitTimes:s.airHitTimes};
}
