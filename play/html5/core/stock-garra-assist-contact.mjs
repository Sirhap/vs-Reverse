import {readStockRukiaWalkBody} from "./stock-rukia-walk.mjs";
import {readStockRukiaShikaiBody} from "./stock-rukia-shikai-host.mjs";
import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {STOCK_GARRA_ASSIST_MARKER} from "./stock-garra-assist-state.mjs";

const local=Object.freeze({x:-39.9,y:8.75,width:1319*83410/65536/20,height:810*139972/65536/20});
const owned=new WeakSet();
export const isStockGarraStandingContact=receipt=>owned.has(receipt);
const rect=(r,a,dir)=>Object.freeze({x:a.x+(dir===1?r.x:-r.x-r.width),y:a.y+r.y,width:r.width,height:r.height});

export function readStockGarraDetachedRect(actor){
  if(!actor?.active||!actor.hitActive||![7,8,9].includes(actor.frame)||![-1,1].includes(actor.direct)||
    ![actor.x,actor.y].every(Number.isFinite))return null;
  return rect(local,actor,actor.direct);
}

// Source standing target, with source-owned body checks for both Rukia forms.
// Guard, steel, wall, existing hit-gap, lethal outcomes and actual hurt/FX
// orchestration belong to separately verified live runtime, not this reducer.
export function resolveStockGarraStandingContact(attacker,victim,{animation=false,rukiaActor=null}={}){
  const rukia=!!rukiaActor&&["rukia","rukia_shijie"].includes(victim?.id);
  if(!animation||victim?.id!=="ichigo"&&!rukia||victim.frame!==1||victim.cachedBodyFrame!==1||victim.pose!=="idle"||
    victim.active!=="move"||victim.grounded!==true||victim.alive!==true||victim.isTouchSide||victim.canBeHit===false||
    (victim.hitGap??0)>0||!(victim.hp>50)||victim.hp>stockFighterHpLimit(victim)||![-1,1].includes(victim.facing)||
    ![victim.x,victim.y].every(Number.isFinite))return null;
  const a=readStockGarraDetachedRect(attacker);
  let b;
  if(rukia){
    if(rukiaActor.x!==victim.x||rukiaActor.y!==victim.y||rukiaActor.facing!==victim.facing||rukiaActor.frame!==1||
       rukiaActor.pose!=="idle"||rukiaActor.inAir||rukiaActor.id!==victim.id)return null;
    if(victim.id==="rukia"&&victim.actorSymbol===499){
      try{const r=readStockRukiaWalkBody(rukiaActor);b={x:r.x,y:r.y,width:r.w,height:r.h};}catch{return null;}
    }else if(victim.id==="rukia_shijie"&&victim.actorSymbol===952&&rukiaActor.actorSymbol===952){
      b=readStockRukiaShikaiBody(rukiaActor);
    }
  }else{const l=readStockFirstJFrame("ichigo",1)?.body;if(l)b=rect(l,victim,victim.facing);}
  if(!a||!b)return null;
  const x=Math.max(a.x,b.x),y=Math.max(a.y,b.y);
  const width=Math.min(a.x+a.width,b.x+b.width)-x,height=Math.min(a.y+a.height,b.y+b.height)-y;
  if(!(width>0&&height>0))return null;
  const receipt=Object.freeze({id:"atm1",hitVO:STOCK_GARRA_ASSIST_MARKER,kind:"hit",attacker:"garra",target:"p1",sourceFrame:attacker.frame,
    hpBefore:victim.hp,hpAfter:victim.hp-50,hitType:5,freeze:24,ownerQiDelta:7.5,targetQiDelta:4,
    ...(rukia?{targetActor:victim.actorSymbol,bodyRect:Object.freeze({...b}),hurtCallbacks:Math.max(4,Math.round(STOCK_GARRA_ASSIST_MARKER.hurtTime/1000*30)+3)+1}:{}),
    hitRect:Object.freeze({x,y,width,height}),hitCenter:Object.freeze({x:x+width/2,y:y+height/2}),
    hurtVelocity:Object.freeze({x:0,y:0})});
  owned.add(receipt);return receipt;
}
