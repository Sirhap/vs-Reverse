// Ordinary warm #737 standing target. Only a signed Mode40 pair can survive 0. The match orders P1/P2
// renders, body separation and this sweep; flash effects never grant contact.
import {isStockRukiaMode40J1Pair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaShikaiJ1} from "./stock-rukia-shikai-j1.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {makeStockNarutoLaunchedHurt} from "./stock-rukia-ground-launcher-hit.mjs";
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
const f=Object.freeze,owners=new WeakMap(),walls=new WeakMap(),vo=f({id:"k1",power:30,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=f({x:-166/20,y:-1444/20,width:1319*63444/65536/20,height:810*118352/65536/20});
const effect=f({effectClass:"XG_kan2",symbolId:519,soundClass:"snd_kan1",soundId:27,blendMode:"add",randRotate:true,followFacing:false,freezeMs:50,defaultFreezeCounter:3});
export const STOCK_RUKIA_SHIKAI_J1_PROFILE=f({hitVO:vo,attack,effect});
export const isStockRukiaShikaiJ1Hit=(c,v)=>owners.has(c)&&(v===undefined||owners.get(c)===v);
export function shikaiJ1WallRecoil(s,c){
 if(!walls.has(c)||walls.get(c)!==s)return null;walls.delete(c);return -3*s.facing*1.4;
}
export function resolveStockRukiaShikaiJ1Hit({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 if(!isStockRukiaShikaiJ1(a)||!a.attackActive||animationTick!==true||opposingPair!==true||counterContact!==false||
    v?.fighterId!=="naruto"||v.actorSymbol!==737||v.frame!==1||v.cachedBodyFrame!==1||v.actionState!==0||v.actionLabel!=="站立"||
    v.grounded!==true||v.inAir===true||v.alive!==true||v.canBeHit!==true||v.allowLoseHP!==true||v.hitGap!==0||v.defending!==false||
    v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp<=30&&!isStockRukiaMode40J1Pair(a,v)||v.hp>1000||
    !(v.y===stage.playerBottom||stage.floors.some(f=>f.y===v.y&&stageFloorHitTest(f,v.x,v.y,5))))return null;
 const attackRect=stockSecondJWorldRect(attack,a),bodyRect=stockSecondJWorldRect(readNarutoSecondJTargetBody(1),v),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const c=f({kind:"hit",sourceFrame:a.frame,victimFrame:v.frame,hitType:1,hitVO:vo,rawDamage:30,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-30),hpLost:Math.min(30,v.hp),
   attackRect:f(attackRect),bodyRect:f(bodyRect),hitRect,hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
   effect,hurtVelocity:f({x:3*a.facing,y:0}),ownerQiDelta:30*.17,targetQiDelta:30*.08});
 owners.set(c,v);if(v.isTouchSide===true&&Math.abs(a.x-v.x)<100)walls.set(c,a);return c;
}
export const stockShikaiJ1NarutoHurt=makeStockNarutoLaunchedHurt({matches:isStockRukiaShikaiJ1Hit,hurtTime:300,heavy:false});
