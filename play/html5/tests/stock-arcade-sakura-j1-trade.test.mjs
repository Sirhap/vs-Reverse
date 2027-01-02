import test from "node:test";
import assert from "node:assert/strict";
import {stockSakuraJ1TradeSamples,resolveArcadeSakuraJ1Trade} from "../core/stock-arcade-sakura-j1-trade.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "../core/stock-first-j.mjs";
import {enterStockSakuraJ1,stepStockSakuraJ1,readStockSakuraJ1Hit} from "../core/stock-sakura-j1.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "../core/stock-second-j.mjs";
import {addStockSingleArcadeHitScore} from "../core/stock-single-arcade-score.mjs";
import {stockLastContactEffectFreezeFrames} from "../core/stock-hit-effect-freeze.mjs";
const base=(id,facing,x,frame)=>({id,actorSymbol:id==="ichigo"?642:629,slot:id==="ichigo"?"p1":"p2",x,y:570,hp:500,qi:0,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,isAllowBeHit:true,hitGap:0,actionState:10,frame,active:"attack",pose:id==="ichigo"?"attack":"j1",actionLabel:"砍1",facing,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,cachedBodyFrame:frame});
const eligible={enabled:true,alive:true,grounded:true,preempted:false};
const flat=r=>({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
test("authored J1 rectangles overlap both opposing genuine body windows on one wall",()=>{
 for(const facing of [-1,1]){
   let s=enterStockSakuraJ1({id:"sakura",pose:"idle",frame:1,vecX:0,vecY:0,x:500+23*facing,y:570,facing:-facing},{attack:true},eligible);
   while(s.frame<162)s=stepStockSakuraJ1(s,{}, {animation:true});
   const p1=base("ichigo",facing,500,131),p2=base("sakura",-facing,s.x,162);
   const body1=stockSecondJWorldRect(readStockFirstJFrame("ichigo",131).body,p1),body2=stockSecondJWorldRect({x:-11.35,y:-44.014599609375,width:21.665001678466798,height:44.74601551797241},p2);
   const a=stockSecondJIntersection(stockSecondJWorldRect(readStockFirstJFrame("ichigo",131).attack,p1),body2),b=readStockSakuraJ1Hit(s,flat(body1),{animationTick:true,opposed:true,hitGap:0,previousContact:false});
   assert(a&&b);
   const sample=(owner,target,vo,rect)=>({attacker:owner.id,target:target.id,frame:owner.frame,rect,hitVO:vo,power:vo.power,hpBefore:target.hp,hpAfter:target.hp-vo.power,pushX:vo.hitx*owner.facing,hurtTime:vo.hurtTime,wall:false,recoil:null});
   const one=sample(p1,p2,readStockFirstJHitVO("ichigo"),a),two=sample(p2,p1,b.hit,b.rect),wall={animation:true,actionEnabled:true,outerTick:134};
   assert(stockSakuraJ1TradeSamples(p1,p2,one,two,wall));
   assert.equal(stockSakuraJ1TradeSamples(p1,{...p2,frame:164},one,two,wall),false);
   assert.equal(stockSakuraJ1TradeSamples(p1,p2,one,{...two,hpAfter:0},wall),false);
   assert.equal(stockSakuraJ1TradeSamples({...p1,hitGap:1},p2,one,two,wall),false);
   assert.equal(stockSakuraJ1TradeSamples(p1,p2,{...one,wall:true},two,wall),false);
   assert.equal(stockSakuraJ1TradeSamples(p1,p2,one,two,{...wall,animation:false}),false);
   const ordered=[one,two].map(h=>({kind:"hit",hitType:h.hitVO.hitType}));
   assert.deepEqual([one.hpAfter,two.hpAfter,one.pushX,two.pushX],[460,470,3*facing,-3*facing]);
   assert.equal(stockLastContactEffectFreezeFrames(ordered),3);
   assert.equal(addStockSingleArcadeHitScore(80,{mode:20,keyMode:0,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:21,hitVO:one.hitVO}),120);
   assert.equal(addStockSingleArcadeHitScore(80,{mode:20,keyMode:1,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:21,hitVO:one.hitVO}),112);
   assert.equal(resolveArcadeSakuraJ1Trade({p1,p2,one,two,t:wall,mission:{},resources:{},entry:{},receipts:{},round:1,score:0}),null,"plain source samples do not mint signed battle receipts");
 }
});
