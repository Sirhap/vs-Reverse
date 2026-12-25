// Normal Mode40 #499 air slash; use the original signed motion and the
// same source ordinary-hit/defense receiver as grounded Type4 launchers.
import {STOCK_RUKIA_AIR_J as J,isStockRukiaAirJState,sealStockRukiaPracticeAirJ} from "./stock-rukia-air-j.mjs";
import {makeStockRukiaGroundLauncher} from "./stock-rukia-ground-launcher-hit.mjs";
import {isStockRukiaMode40AirJPair} from "./stock-rukia-naruto-practice.mjs";
import {readStockRukiaPush} from "./stock-rukia-body-pair.mjs";
// The factory supplies only new immutable fields; preserve ownership through
// push/recoil via a closure over the previously verified state.
const damage=makeStockRukiaGroundLauncher({type:"stock-rukia-practice-air-j-contact",mode40Pair:(a,v)=>isStockRukiaMode40AirJPair(a,v),
  attack:J.attack,hitVO:J.hitVO,effect:J.effect,heavy:false,allowAirRepeat:true,
  sealOwner:(next,prior)=>sealStockRukiaPracticeAirJ(prior,next),
  isActive:a=>isStockRukiaAirJState(a)&&a.practice===true&&a.bodyWarm&&a.phase==="air-j"&&a.inAir&&a.frame>=J.dive&&a.frame<=J.last});
export const {resolve:resolveStockRukiaPracticeAirJContact,wallRecoil:applyStockRukiaPracticeAirJRecoil,
 begin:beginStockNarutoPracticeAirJHurt,step:stepStockNarutoPracticeAirJHurt,isContact:isStockRukiaPracticeAirJContact}=damage;
export function pushStockRukiaPracticeAirJPair(a,b,opts){
 if(!isStockRukiaAirJState(a)||!a.practice)return null;
 const push=readStockRukiaPush(a,b,opts);
 return push?Object.freeze({p1:sealStockRukiaPracticeAirJ(a,{...a,x:push.xA}),p2:damage.withBodyPush(b,push),push}):null;
}
