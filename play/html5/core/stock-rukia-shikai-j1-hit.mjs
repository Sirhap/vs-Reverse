// Ordinary warm #737 standing target. Only a signed Mode40 pair can survive 0. The match orders P1/P2
// renders, body separation and this sweep; flash effects never grant contact.
import {isStockRukiaMode40J1Pair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaShikaiAirJ} from "./stock-rukia-shikai-jump.mjs";
import {isStockRukiaShikaiJ1,isStockRukiaShikaiLandingJ1,shikaiChainIndex} from "./stock-rukia-shikai-j1.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {makeStockNarutoLaunchedHurt} from "./stock-rukia-ground-launcher-hit.mjs";
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
const f=Object.freeze,owners=new WeakMap(),walls=new WeakMap(),vo=f({id:"k1",power:30,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=f({x:-166/20,y:-1444/20,width:1319*63444/65536/20,height:810*118352/65536/20});
const effect=f({effectClass:"XG_kan2",symbolId:519,soundClass:"snd_kan1",soundId:27,blendMode:"add",randRotate:true,followFacing:false,freezeMs:50,defaultFreezeCounter:3});
export const STOCK_RUKIA_SHIKAI_J1_PROFILE=f({hitVO:vo,attack,effect});
const marker=(a,d,x,y)=>f({x:(x-11)/20,y:(y-474)/20,width:1319*a/65536/20,height:810*d/65536/20});
const hits=f({
 air:f({attack:marker(80688,60222,-872,-631),hitVO:f({id:"tk",power:40,hitType:1,hitx:5,hity:5,hurtTime:600,hurtType:0,isBreakDef:false}),effect}),
 1:STOCK_RUKIA_SHIKAI_J1_PROFILE,
 2:f({attack:marker(69240,104974,-371,-1154),hitVO:f({id:"k2",power:30,hitType:1,hitx:2,hity:-2,hurtTime:400,hurtType:0,isBreakDef:false}),effect}),
 3:f({attack:marker(50684,94271,64,-687),hitVO:f({id:"k3",power:40,hitType:1,hitx:5,hity:2,hurtTime:400,hurtType:0,isBreakDef:false}),effect}),
 4:f({attack:marker(40708,64174,153,-300),hitVO:f({id:"k4",power:60,hitType:8,hitx:10,hity:0,hurtTime:600,hurtType:0,isBreakDef:false}),effect:f({effectClass:"XG_ice",symbolId:765,soundClass:"snd_hit_ice",soundId:13,blendMode:"add",specialEffectId:"ice_ing",freezeMs:400,defaultFreezeCounter:24,shine:f({alpha:.2}),shake:f({y:6})})}),
});
export const isStockRukiaShikaiJ1Hit=(c,v)=>owners.has(c)&&(v===undefined||owners.get(c)===v);
export function shikaiJ1WallRecoil(s,c){
 if(!walls.has(c)||walls.get(c)!==s)return null;walls.delete(c);return -c.hitVO.hitx*s.facing*1.4;
}
export function resolveStockRukiaShikaiJ1Hit({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 const air=isStockRukiaShikaiAirJ(a),i=air?"air":shikaiChainIndex(a),profile=hits[i];if(!profile)return null;
 const {hitVO:vo,attack,effect}=profile,standing=v?.frame===1&&v.cachedBodyFrame===1&&v.actionState===0&&v.actionLabel==="站立"&&v.grounded===true&&!v.inAir,
   hurt=(air||i>1||isStockRukiaShikaiLandingJ1(a)&&stockShikaiChainNarutoHurt.air.ownsVictim(v))&&v?.frame>=1034&&v.frame<=1040&&v.cachedBodyFrame===v.frame&&v.actionState===21&&v.actionLabel==="被打";
 if(!(air?a.frame>=91&&a.frame<=93:isStockRukiaShikaiJ1(a)&&a.attackActive)||animationTick!==true||opposingPair!==true||counterContact!==false||
    v?.fighterId!=="naruto"||v.actorSymbol!==737||!standing&&!hurt||
    v.alive!==true||v.canBeHit!==true||v.allowLoseHP!==true||v.hitGap!==0||v.defending!==false||
    v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp<=vo.power&&!isStockRukiaMode40J1Pair(a,v)||v.hp>1000||
    (!v.inAir&&!(v.y===stage.playerBottom||stage.floors.some(f=>f.y===v.y&&stageFloorHitTest(f,v.x,v.y,5)))))return null;
 const attackRect=stockSecondJWorldRect(attack,a),bodyRect=stockSecondJWorldRect(readNarutoSecondJTargetBody(v.frame),v),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const dy=v.inAir&&vo.hity<=0?vo.hity-3:!v.inAir&&vo.hity<0?vo.hity-6:vo.hity;
 const c=f({kind:"hit",sourceFrame:a.frame,victimFrame:v.frame,...(air?{airSlash:true}:{chainIndex:i}),hitType:vo.hitType,hitVO:vo,rawDamage:vo.power,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-vo.power),hpLost:Math.min(vo.power,v.hp),
   attackRect:f(attackRect),bodyRect:f(bodyRect),hitRect,hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
   effect,hurtVelocity:f({x:vo.hitx*a.facing,y:dy}),ownerQiDelta:vo.power*.17,targetQiDelta:vo.power*.08});
 owners.set(c,v);if(v.isTouchSide===true&&Math.abs(a.x-v.x)<100)walls.set(c,a);return c;
}
export const stockShikaiJ1NarutoHurt=makeStockNarutoLaunchedHurt({matches:isStockRukiaShikaiJ1Hit,hurtTime:300,heavy:false});
export const stockShikaiChainNarutoHurt=f({
  air:makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.airSlash===true&&isStockRukiaShikaiJ1Hit(c,v),hurtTime:600,heavy:false}),
  2:makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.chainIndex===2&&isStockRukiaShikaiJ1Hit(c,v),hurtTime:400,heavy:false}),
  3:makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.chainIndex===3&&isStockRukiaShikaiJ1Hit(c,v),hurtTime:400,heavy:false}),
  4:makeStockNarutoLaunchedHurt({matches:(c,v)=>c?.chainIndex===4&&isStockRukiaShikaiJ1Hit(c,v),hurtTime:600,heavy:true}),
});
export function readShikaiChainHurtOwner(v){return Object.values(stockShikaiChainNarutoHurt).find(p=>p.ownsVictim(v))??null;}
