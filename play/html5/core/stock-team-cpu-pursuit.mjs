// Original FighterAILogic._moveFrame belongs to the current CPU fighter,
// not the opposing target. The signed Mode12 world owns these opaque leases;
// a target adapter rebuild transfers only this source clock, never its commands.
const states=new WeakMap();
const valid=a=>a?.slot==="p2"&&typeof a.id==="string"&&a.teamActorKey==="p2_"+a.id&&typeof a.teamActorIdentity==="symbol";
const owns=(state,a)=>state&&valid(a)&&state.key===a.teamActorKey&&state.identity===a.teamActorIdentity;
export function createStockTeamCpuPursuit(actor,prior=null){
 if(!valid(actor))return null;
 const old=states.get(prior),lease=Object.freeze({});
 states.set(lease,{key:actor.teamActorKey,identity:actor.teamActorIdentity,frame:owns(old,actor)?old.frame:0});
 if(old)states.delete(prior);
 return lease;
}
export function readStockTeamCpuPursuit(lease,actor){
 const state=states.get(lease);
 return state&&(actor===undefined||owns(state,actor))?state.frame:null;
}
export function advanceStockTeamCpuPursuit(lease,actor,decision){
 const state=states.get(lease),frame=decision?.nextMoveFrame;
 if(!owns(state,actor)||!Number.isInteger(frame)||frame<0||frame>60)return false;
 state.frame=frame;return true;
}
