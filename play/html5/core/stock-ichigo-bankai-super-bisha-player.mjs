import {enterIchigoWanjieSuperBisha,stepIchigoWanjieSuperBisha,isIchigoWanjieSuperBisha} from "./stock-ichigo-wanjie-super-bisha.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
const sync=(a,s,entry=false,animation=false,n=null)=>{
 if(s.pose==="idle")return neutralActor({...a,bankaiSuperBisha:null},animation);
 return {...a,...(n??{}),bankaiSuperBisha:s,bankaiJ:null,bankaiJ2:null,bankaiJ3:null,active:"bankai-super-bisha",pose:s.pose,actionLabel:s.actionLabel,actionState:s.actionState,frame:s.frame,
  vecX:0,vecY:0,dampingX:0,dampingY:0,qi:entry?s.qi:a.qi,cachedBodyFrame:animation?s.frame:a.cachedBodyFrame,attackEvent:entry?696:null};
};
export const bankaiSuperBishaFrozen=(p,a)=>isIchigoWanjieSuperBisha(a?.bankaiSuperBisha,p?.superBisha)&&a.bankaiSuperBisha.casterOnly;
export function stepFrozenBankaiSuperBisha(p,a,animation){
 const s=stepIchigoWanjieSuperBisha(p.superBisha,a.bankaiSuperBisha,{animation,worldRan:false});
 return s===a.bankaiSuperBisha?a:sync(a,s,false,animation);
}
export function advanceBankaiSuperBisha(p,a,input,c){
 const prior=a.bankaiSuperBisha;
 if(!prior&&!input?.super||!p.superBisha)return null;
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},stage=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera});
 const n=advanceStockWalkPosition(stage,{speedPlus:c.speedPlus??.5});
 const start=prior??enterIchigoWanjieSuperBisha(p.superBisha,n,input,{secondPack:p.j2,guardPack:p.hurt,enabled:c.actionEnabled!==false});
 if(!start)return null;
 const s=prior?stepIchigoWanjieSuperBisha(p.superBisha,prior,{animation:c.animation,x:n.x,y:n.y}):start;
 return sync(a,s,!prior,c.animation,{x:n.x,y:n.y,inAir:n.inAir});
}
