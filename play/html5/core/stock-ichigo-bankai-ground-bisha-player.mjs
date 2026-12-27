import {enterIchigoWanjieGroundBisha,stepIchigoWanjieGroundBisha,isIchigoWanjieGroundBisha} from "./stock-ichigo-wanjie-ground-bisha.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";

const sync=(a,s,entry=false,animation=false,position=null)=>{
 if(s.pose==="idle")return neutralActor({...a,bankaiGroundBisha:null},animation);
 return {...a,...(position??{}),bankaiGroundBisha:s,bankaiJ:null,active:"bankai-ground-bisha",pose:s.pose,actionLabel:s.actionLabel,actionState:s.actionState,frame:s.frame,
  vecX:0,vecY:0,dampingX:0,dampingY:0,qi:entry?s.qi:a.qi,cachedBodyFrame:animation?s.frame:a.cachedBodyFrame,attackEvent:entry?532:null};
};
export const bankaiGroundBishaFrozen=(p,a)=>isIchigoWanjieGroundBisha(a?.bankaiGroundBisha,p?.groundBisha)&&a.bankaiGroundBisha.casterOnly;
export function stepFrozenBankaiGroundBisha(p,a,animation){
 const s=stepIchigoWanjieGroundBisha(p.groundBisha,a.bankaiGroundBisha,{animation,worldRan:false});
 return s===a.bankaiGroundBisha?a:sync(a,s,false,animation);
}
export function advanceBankaiGroundBisha(p,a,input,c){
 const prior=a.bankaiGroundBisha;
 if(!prior&&!input?.super||!p.groundBisha)return null;
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},stage=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera});
 const n=advanceStockWalkPosition(stage,{speedPlus:c.speedPlus??.5});
 const start=prior??enterIchigoWanjieGroundBisha(p.groundBisha,n,input,{firstJPack:p.j1,enabled:c.actionEnabled!==false});
 if(!start)return null;
 const s=prior?stepIchigoWanjieGroundBisha(p.groundBisha,prior,{animation:c.animation,x:n.x,y:n.y}):start;
 return sync(a,s,!prior,c.animation,{x:n.x,y:n.y,inAir:n.inAir});
}
