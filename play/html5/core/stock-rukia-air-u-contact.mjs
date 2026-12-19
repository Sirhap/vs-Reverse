// Original BVN 3.3 base Rukia Air U: only nonlethal clean contact on a
// warmed first-form standing Naruto. No reaction or host mutation here.
import {readStockRukiaAirUOverlap} from "./stock-rukia-air-u-overlap.mjs";

export const STOCK_RUKIA_AIR_U_HIT=Object.freeze({
  hitVO:Object.freeze({id:"tz",power:120,hitType:5,hitx:6,hity:6,hurtTime:0,hurtType:1,
    isBreakDef:false,checkDirect:true}),
  effect:Object.freeze({effectClass:"XG_mfdjx",symbolId:679,soundClass:"snd_mfdjx",soundId:6,
    freezeMs:400,defaultFreezeCounter:24,blendMode:"add",randomRotation:true,
    shine:Object.freeze({color:0xffffff,alpha:.2}),shake:Object.freeze({x:0,y:6,durationMs:400})}),
  ownerQiDelta:15,targetQiDelta:9.6,
});

const contacts=new WeakSet();
export const isStockRukiaAirUContact=value=>contacts.has(value);

export function readStockRukiaAirUContact(input={}){
  const {attacker,victim}=input;
  const {hitVO,effect,ownerQiDelta,targetQiDelta}=STOCK_RUKIA_AIR_U_HIT;
  if(victim?.allowLoseHP!==true||victim.defenseRate!==1||victim.flatDefense!==0||victim.hpMax!==1000||
     !Number.isFinite(victim.hp)||victim.hp<=hitVO.power||victim.hp>victim.hpMax)return null;
  const overlap=readStockRukiaAirUOverlap(input);
  if(!overlap)return null;

  const snapshot=(actor,fighterId,actorSymbol)=>Object.freeze({
    fighterId,actorSymbol,x:actor.x,y:actor.y,facing:actor.facing,frame:actor.frame,
  });
  const contact=Object.freeze({
    ...overlap,type:"stock-rukia-air-u-contact",kind:"hit",hitVO,hitType:hitVO.hitType,rawDamage:hitVO.power,
    attacker:Object.freeze({...snapshot(attacker,"rukia",499),tick:attacker.tick}),
    target:snapshot(victim,"naruto",737),
    hpBefore:victim.hp,hpAfter:victim.hp-hitVO.power,hpLost:hitVO.power,
    hurtVelocity:Object.freeze({x:hitVO.hitx*attacker.facing,y:hitVO.hity}),
    ownerQiDelta,targetQiDelta,effect,
  });
  contacts.add(contact);
  return contact;
}
