// Original BVN 3.3 Gigai #499 tzatm. Side-by-side geometry only:
// does not mutate HP or choose a hurt, guard, sound or freeze reaction.
import {isStockRukiaAirUState,isStockRukiaAirUReceipt} from "./stock-rukia-air-u.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";

const fixed=65536,twips=20;
const marker=(sx,sy,x,y)=>Object.freeze({
  // F2 outer mc placement (-11,-474), no scale/skew; child #4 bounds
  // [0,1319]×[0,810] twips inside marker sprite #5.
  x:(x-11)/twips,y:(y-474)/twips,
  width:1319*sx/fixed/twips,height:810*sy/fixed/twips,
});
const early=marker(98911,159131,343,-1),late=marker(116074,188992,348,-1);
const targetBody=readStockFirstJFrame("naruto",1).body;
export const STOCK_RUKIA_AIR_U_OVERLAP=Object.freeze({
  fighterId:"rukia",actorSymbol:499,outerFrame:2,
  hitMarker:"tzatm",markerDepth:25,markerSymbol:5,firstActive:116,lastActive:119,
  active:Object.freeze({116:early,117:early,118:late,119:late}),
  victimId:"naruto",victimSymbol:737,victimFrame:1,
});

export function readStockRukiaAirUMarker(frame){
  return Number.isInteger(frame)?STOCK_RUKIA_AIR_U_OVERLAP.active[frame]??null:null;
}

function matchesMotion(attacker,receipt){
  return isStockRukiaAirUState(attacker)&&isStockRukiaAirUReceipt(receipt)&&
    attacker.id==="rukia"&&attacker.phase==="air-u"&&attacker.actionLabel==="跳招"&&
    attacker.inAir===true&&attacker.actionState===11&&receipt.sourceFrame===attacker.frame&&
    ["tick","frame","phase","x","y","facing","vecX","vecY","inAir","actionState","qi"].every(k=>receipt[k]===attacker[k]);
}

// Victim facts must come from the owner's live post-animation state. A
// displayed pose alone does not authenticate the cached body or hurt gate.
export function readStockRukiaAirUOverlap({attacker,receipt,victim,animationTick,opposingPair,counterContact}={}){
  if(animationTick!==true||opposingPair!==true||counterContact!==false||!matchesMotion(attacker,receipt)||
     victim?.fighterId!=="naruto"||victim.actorSymbol!==737||victim.alive!==true||victim.grounded!==true||
     victim.frame!==1||victim.cachedBodyFrame!==1||victim.actionState!==0||victim.actionLabel!=="站立"||
     victim.hitGap!==0||victim.canBeHit!==true||victim.defending!==false||
     victim.steel!==false||victim.hurtOverride!==false)return null;
  const attack=stockSecondJWorldRect(readStockRukiaAirUMarker(attacker.frame),attacker);
  const body=stockSecondJWorldRect(targetBody,victim);
  const hitRect=stockSecondJIntersection(attack,body);
  if(!hitRect)return null;
  return Object.freeze({type:"stock-rukia-air-u-overlap",tick:attacker.tick,sourceFrame:attacker.frame,victimFrame:victim.frame,
    attackRect:Object.freeze(attack),bodyRect:Object.freeze(body),hitRect,
    hitCenter:Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2})});
}
