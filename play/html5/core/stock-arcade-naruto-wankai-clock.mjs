// Scope: base P1 Naruto's original neutral wankai on Sword Grave. The form
// swap is outer-F3 on the same fighter, not another selection or a new round.
import {isOriginalNarutoWankai} from "./original-naruto-wankai.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
const owners=new WeakMap(),spent=new WeakSet(),paid=new WeakSet(),f=Object.freeze;
const seal=(s,pack)=>{const z=f(s);owners.set(z,pack);return z;};
// checkDoWankai consumes a 砍1 startup chord even if doWaiKaiAction
// finds no directional label, or cannot pay. Walking grants no wankai.
export function readNarutoWankaiPoll(a,input,enabled){
 if(!enabled||!a?.alive||a.actorSymbol!==737||a.inAir||!a.grounded||!input?.attack||!input.jump)return null;
 const j1=a.active==="attack"&&a.actionState===10&&[128,129].includes(a.frame),neutral=!input.up&&!input.down;
 if(!j1&&!(neutral&&a.active==="move"&&a.pose==="idle"&&a.actionState===0))return null;
 return neutral&&a.qi>=300?"start":"consume";
}
export function beginNarutoWankai({pack,actor:a,mission,resources,receipts,input,actionEnabled}={}){
 if(!isOriginalNarutoWankai(pack)||!isArcadeNarutoPlayer(a,mission)||!isMatchingForestEnrollment(mission,resources?.p2?.stageTwo,resources,receipts)||
    paid.has(a)||readNarutoWankaiPoll(a,input,actionEnabled)!=="start")return null;
 paid.add(a);return seal({id:a.id,slot:a.slot,outer:2,actorSymbol:737,frame:1258,phase:"cast",actionState:50,hp:a.hp,hpMax:a.hpMax,qi:a.qi-300,
  energy:a.energy,energyMax:a.energyMax,energyCooldown:a.energyCooldown,energyOverLoad:a.energyOverLoad,fzqi:a.fzqi,x:a.x,y:a.y,facing:a.facing,
  speed:8,jumpPower:15,heavy:3,casterOnly:false,shake:false,cue:null,isAllowBeHit:false},pack);
}
export function stepNarutoWankai(s,{animation=false}={}){
 const pack=owners.get(s);if(!isOriginalNarutoWankai(pack)||spent.has(s)||s.phase==="idle"||typeof animation!=="boolean")return null;
 spent.add(s);const a={...(animation?stepStockGuardEnergyAnimation(s):s),cue:null};
 if(!animation)return seal(a,pack);
 a.energy=Math.min(a.energyMax,a.energy);a.fzqi=Math.min(100,a.fzqi+.2);a.frame++;
 if(a.outer===2){
  if(a.frame===1264){a.casterOnly=true;a.cue="start";}
  else if(a.frame===1286){a.shake=true;a.cue="shine";}
  else if(a.frame===1401)Object.assign(a,{outer:3,actorSymbol:1302,frame:902,phase:"intro",speed:10,heavy:4,shake:true,cue:"swap"});
 }else{
  if(a.frame===956||a.frame===1001){a.shake=false;a.cue="end-shake";}
  else if(a.frame===1007){a.casterOnly=false;a.cue="end";}
  else if(a.frame===1017)Object.assign(a,{phase:"idle",frame:1,actionState:0,isAllowBeHit:true,cue:"idle"});
 }
 return seal(a,pack);
}
export const ownsNarutoWankai=(s,pack)=>isOriginalNarutoWankai(pack)&&owners.get(s)===pack;
