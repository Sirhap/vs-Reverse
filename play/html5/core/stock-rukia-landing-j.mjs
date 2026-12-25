// FighterMcCtrler.touchFloor "落地" sets attack with delay1. Authorize only
// the exact owned landing actor; no forged phase or premature floor callback.
import {stepStockRukiaJump,admitsStockRukiaJumpFloor} from "./stock-rukia-jump.mjs";
import {stepStockRukiaAirJ} from "./stock-rukia-air-j.mjs";
import {stepStockRukiaAirU} from "./stock-rukia-air-u.mjs";
import {stepStockRukiaAirDash} from "./stock-rukia-dash.mjs";
import {stepStockRukiaAirBisha} from "./stock-rukia-air-bisha.mjs";
import {stepStockRukiaUpJ} from "./stock-rukia-up-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockRukiaWalk} from "./stock-rukia-walk.mjs";
import {enterStockRukiaJ1} from "./stock-rukia-j1.mjs";
const grants=new WeakMap();
export function consumeStockRukiaLandingGrant(grant,walk){if(grants.get(grant)!==walk)return false;grants.delete(grant);return true;}
export function enterStockRukiaLandingJ(prior,mode,held,{enabled=true,camera,speedPlus=.5}={}){
 if(!enabled||held.attack!==true||held.up||held.down||held.jump||!prior||prior.inAir!==false||
    prior.phase!=="landing"||prior.landingAttackGranted!==true||prior.frame<69||prior.frame>=76)return null;
 const step={jump:stepStockRukiaJump,"air-j":stepStockRukiaAirJ,"air-u":stepStockRukiaAirU,
  "air-dash":stepStockRukiaAirDash,"air-bisha":stepStockRukiaAirBisha,"up-j":stepStockRukiaUpJ,"platform-fall":stepStockRukiaUpJ}[mode];
 if(!step)return null;
 try{if((mode==="jump"?step(prior,{},{worldRan:false}):step(prior,{worldRan:false})).state!==prior)return null;}catch{return null;}
 const physical=stepStockJumpPhysics(prior,{camera,speedPlus});
 if(physical.inAir||!admitsStockRukiaJumpFloor(physical.x,physical.y,true))return null;
 // Landing grants only attack, not catch, skill, dash or super; original
 // renderFloorAction polls normal attack after the absent higher grants.
 const walk=createStockRukiaWalk({x:physical.x,y:physical.y,facing:physical.facing});
 const grant=Object.freeze({from:mode,frame:prior.frame});grants.set(grant,walk);
 return enterStockRukiaJ1(walk,{attack:true},{grounded:true,alive:true,landingGrant:grant});
}
