// Standing source timing only. Full fighter replacement remains a separate signed host transaction.
import {isOriginalSasukeWankai} from "./original-stock-sasuke-wankai.mjs";
const F=Object.freeze,owners=new WeakMap(),runs=new WeakMap(),consumed=new WeakSet(),own=(p,s,prior=null)=>{owners.set(s,p);runs.set(s,prior?runs.get(prior):{});return F(s);};
export const isSasukeWankaiClock=(p,s)=>isOriginalSasukeWankai(p)&&owners.get(s)===p;
export function enterSasukeWankai(p,a,input,{enabled=true}={}){
 if(!enabled||!isOriginalSasukeWankai(p)||a?.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||!a.alive||!a.grounded||a.inAir||
  ![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<300||![1,-1].includes(a.facing)||a.active!=="move"||a.actionState!==0||a.pose!=="idle"||
  input?.attack!==true||input.jump!==true||input.up||input.down)return null;
 return own(p,{id:"sasuke",actorSymbol:548,x:a.x,y:a.y,facing:a.facing,frame:1031,pose:"wankai",actionState:50,qi:a.qi-300,casterOnly:false,allowBeHit:false,event:null});
}
export function stepSasukeWankai(p,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isSasukeWankaiClock(p,s)||s.pose!=="wankai")throw TypeError("Expected signed #548 transform");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,frame:s.frame+Number(animation),event:null};
 if(animation)switch(n.frame){
  case 1034:n.casterOnly=true;n.event=F({type:"start-wankai",face:"佐助2"});break;
  case 1059:n.event=F({type:"sound",id:115,loops:1});break;
  case 1060:case 1133:n.event=F({type:"shine",color:7870688});break;
  case 1062:n.event=F({type:"sound-shake",id:517,loops:4,x:0,y:3});break;
  case 1119:n.event=F({type:"shine",color:0xffffff});break;
  // EffectCtrl.endWanKai belongs to the actual fighter replacement; do not
  // release or manufacture an idle #966 actor in this independent source.
  case 1171:n.pose="transfer-boundary";n.event=F({type:"do-wankai",outerFrame:3,actorSymbol:966});break;
 }
 return own(p,n,s);
}

// doWanKai may replace this FighterMC only once per activation, even if a
// caller replays a previous immutable source clock. A copied event is not a grant.
export function claimSasukeWankaiHandoff(p,s){
 if(!isSasukeWankaiClock(p,s)||s.pose!=="transfer-boundary"||s.frame!==1171||s.event?.actorSymbol!==966)return false;
 const key=runs.get(s);if(consumed.has(key))return false;consumed.add(key);return true;
}
