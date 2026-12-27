// Genuine second transformation only: same F3/#1302 Naruto, never a roster
// one-tail selected directly or a freshly constructed four-tail boss.
import {isOriginalNarutoFourTailWankai} from "./original-naruto-four-tail-wankai.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
const owners=new WeakMap(),paid=new WeakSet(),spent=new WeakSet();
const seal=(v,p)=>{const s=Object.freeze(v);owners.set(s,p);return s;};
export const ownsNarutoFourTail=(s,p)=>isOriginalNarutoFourTailWankai(p)&&owners.get(s)===p;
export function pollNarutoFourTail(a,keys,enabled){
 if(!enabled||!a?.alive||!a.grounded||a.inAir||a.actorSymbol!==1302||!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!keys?.attack||!keys.jump)return null;
 const neutral=!keys.up&&!keys.down,opening=a.active==="naruto-yw-j"&&a.actionState===10&&[132,133].includes(a.frame);
 if(!(opening||neutral&&a.active==="naruto-yw-move"&&a.pose==="idle"&&a.frame===1&&a.actionState===0))return null;
 return neutral&&a.qi>=300?"start":"consume";
}
export function beginNarutoFourTail({actor:a,mission,resources,receipts,pack,keys,enabled}={}){
 if(!isOriginalNarutoFourTailWankai(pack)||!isArcadeNarutoPlayer(a,mission)||paid.has(a)||!isMatchingForestEnrollment(mission,resources?.p2?.stageTwo,resources,receipts)||
    pollNarutoFourTail(a,keys,enabled)!=="start")return null;
 paid.add(a);return seal({id:a.id,slot:a.slot,outer:3,actorSymbol:1302,frame:1096,phase:"cast",actionState:50,
  hp:a.hp,hpMax:a.hpMax,qi:a.qi-300,energy:a.energy,energyMax:a.energyMax,energyCooldown:a.energyCooldown,energyOverLoad:a.energyOverLoad,
  fzqi:a.fzqi,x:a.x,y:a.y,facing:a.facing,speed:10,jumpPower:15,heavy:4,casterOnly:true,shake:false,cue:"start",isAllowBeHit:false},pack);
}
export function stepNarutoFourTail(s,{animation=false}={}){
 const pack=owners.get(s);if(!isOriginalNarutoFourTailWankai(pack)||spent.has(s)||s.phase==="idle"||typeof animation!=="boolean")return null;
 spent.add(s);const v={...(animation?stepStockGuardEnergyAnimation(s):s),cue:null};if(!animation)return seal(v,pack);
 v.fzqi=Math.min(100,v.fzqi+.2);v.frame++;
 if(v.outer===3){
  if(v.frame===1118){v.shake=true;v.cue="shake";}
  else if(v.frame===1125)Object.assign(v,{outer:4,actorSymbol:1858,frame:1025,heavy:5,phase:"intro",shake:true,cue:"swap"});
 }else if(v.frame===1063){v.shake=false;v.cue="end-shake";}
 else if(v.frame===1075){v.casterOnly=false;v.cue="end";}
 else if(v.frame===1086)Object.assign(v,{frame:1,phase:"idle",cue:"idle",actionState:0,isAllowBeHit:true});
 return seal(v,pack);
}
