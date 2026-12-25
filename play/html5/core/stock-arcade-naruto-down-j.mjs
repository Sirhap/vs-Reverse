// Original #737 S+J. The checker is evaluated after old motion on every
// source world step, against the opponent's preceding rendered body.
import {isOriginalNarutoDownJ} from "./original-naruto-down-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze;
export function canEnterNarutoDownJ(a,input,enabled){
 return !!(enabled&&a.alive&&a.grounded&&!a.inAir&&input.down&&input.attack&&!input.up&&!input.jump&&!input.left&&!input.right&&!input.super&&!input.assist&&
   (a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-j-chain"&&a.actionLabel==="砍3"&&a.actionGrants?.skill1==="砍技1"&&a.frame>=178&&a.frame<=184));
}
export function readNarutoDownJTrigger(pack,a,targetBody){
 if(!isOriginalNarutoDownJ(pack)||a.active!=="naruto-down-j"||!a.downJChecker||!targetBody)return null;
 const row=pack.frame(a.frame),rect=row?.checker?stockSecondJWorldRect(row.checker,a):null;
 return stockSecondJIntersection(rect,targetBody);
}
export function advanceNarutoDownJ(pack,a,{enter=false,animation=false,targetBody}={}){
 if(!isOriginalNarutoDownJ(pack))throw Error("Signed Naruto S+J source required");
 let v={...a,downJCue:null,downJLaunch:false,downJTrigger:false};
 if(enter)v={...v,active:"naruto-down-j",pose:"naruto-down-j",frame:221,actionState:11,actionLabel:"砍技1",actionGrants:f({}),vecX:0,vecY:0,dampingX:0,dampingY:0,downJSteel:false,downJChecker:false,downJShadow:false};
 else if(readNarutoDownJTrigger(pack,v,targetBody)){
  // doAction clears old velocity and grants, ends the shadow, and executes
  // the F252 callback immediately, on this world step (not a damage hit).
  v={...v,frame:252,actionLabel:"砍技12",vecX:0,vecY:0,dampingX:1.6,dampingY:0,downJChecker:false,downJShadow:false,downJTrigger:true};
 }
 if(!animation)return v;
 const frame=v.frame+1;
 if(frame===274)return {...v,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,dampingY:0,downJChecker:false,downJSteel:false,downJShadow:false};
 const values={222:{qi:Math.min(300,v.qi+10)},234:{vecX:9.6*v.facing,dampingX:0,downJChecker:true,downJSteel:true,downJShadow:true,downJLaunch:true},
  252:{actionLabel:"砍技12",dampingX:1.6,downJChecker:false,downJShadow:false},253:{downJSteel:false},260:{actionState:40,downJChecker:false}};
 return {...v,...values[frame],frame,downJCue:[228,231,244,250].includes(frame)?frame:null};
}
