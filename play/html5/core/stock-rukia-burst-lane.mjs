// Bleach hurt-break is not a second transformation or a Bisha. Form identity always remains independent.
import {startStockEnergyBurst,stepStockEnergyBurst,readStockEnergyBurstHit} from "./stock-energy-burst.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,contacts=new WeakMap();
export function startRukiaBurst(pack,a,input,{qi,energy,overload}){
 if(a.actorSymbol!=null&&![499,952].includes(a.actorSymbol)||a.actionState!==21||a.pose!=="hurt"||!a.burstHistory)return null;
 return startStockEnergyBurst(pack,{...a,alive:true,comicType:0,qi,energy,energyOverLoad:overload},input,a.burstHistory);
}
export {stepStockEnergyBurst};
export function resolveRukiaBurstContact(pack,burst,target,{animation,warm,mode,hp,actorSymbol}){
 const vo=readStockEnergyBurstHit(pack,burst);
 if(![499,952].includes(actorSymbol)||!vo||!animation||hp<=50||target.inAir||!["idle","j1"].includes(mode)||!warm)return null;
 const marker=readStockFirstJFrame("naruto",target.frame)?.body;
 if(!marker)return null;
 const a=burst.area,rect=stockSecondJIntersection({left:a.x,top:a.y,right:a.x+a.width,bottom:a.y+a.height},stockSecondJWorldRect(marker,target));
 if(!rect)return null;
 const c=F({kind:"hit",attackerSeat:1,targetSeat:2,sourceActor:actorSymbol,targetActor:737,sourceFrame:null,burstCounter:burst.hitFrames,
  hitVO:vo,hitType:5,hpBefore:hp,hpAfter:hp-50,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
  hurtVelocity:F({x:vo.hitx,y:0}),effect:F({symbolId:679,soundId:6,defaultFreezeCounter:24})});contacts.set(c,target);return c;
}
export const isRukiaBurstContact=(c,v)=>contacts.has(c)&&(v===undefined||contacts.get(c)===v);
