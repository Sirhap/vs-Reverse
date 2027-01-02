import test from "node:test";
import assert from "node:assert/strict";
import {beginSakuraZhao2,stepSakuraZhao2,readSakuraZhao2Hit} from "../core/stock-sakura-zhao2.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
import {readArcadeCandidateNeutralGrant} from "../core/stock-arcade-candidate-ai.mjs";
const seed={id:"sakura",actorSymbol:629,slot:"p2",alive:true,grounded:true,inAir:false,isTouchBottom:true,active:"move",
 actionState:0,pose:"idle",frame:1,cachedBodyFrame:1,x:500,y:570,facing:1,hitGap:0,isAllowBeHit:true};
const open=(a=seed,action="zhao2",enabled=true)=>beginSakuraZhao2(a,{action},{enabled});
test("only idle Sakura's original 招2 grant enters F411",()=>{
 assert.equal(readArcadeCandidateNeutralGrant("sakura","zhao2").frame,411);
 for(const change of [{slot:"p1"},{actorSymbol:628},{alive:false},{active:"hurt"},{grounded:false},{inAir:true},
   {pose:"walk",frame:10},{actionState:21},{hitGap:1},{cachedBodyFrame:10},{facing:0},{x:NaN}])
   assert.equal(open({...seed,...change}),null);
 assert.equal(open(seed,"skill2"),null);assert.equal(open(seed,"zhao2",false),null);
 const s=open();assert.equal(s.frame,411);assert.equal(stepSakuraZhao2({...s},{stage}),null);
 assert.equal(stepSakuraZhao2(s,{stage,worldRan:false,animation:true}),s);
});
test("signed F425–426 single Type3 window, motion, steel, audio and return mirrored",()=>{
 for(const facing of [-1,1]){
  let s=open({...seed,facing}),qi=0;const sounds=[],hits=[],steel=[],shakes=[];
  const hit=(box,spent=[])=>readSakuraZhao2Hit(s,box,{animation:true,opposingPair:true,spent});
  const wide={left:0,right:1000,top:0,bottom:650};
  for(let i=1;i<=50;i++){
   const animation=i%2===0;
   s=stepSakuraZhao2(s,{stage,animation});qi+=s.qiDelta;
   if(!animation){assert(!s.sounds.length&&!s.qiDelta&&!s.shake);continue;}
   if(s.steel)steel.push(s.frame);
   if(s.shake)shakes.push([s.frame,s.shake]);
   for(const id of s.sounds)sounds.push([s.frame,id]);
   if(s.frame===421){assert.equal(s.vecX,12*facing);assert(Math.abs(s.dampingX-1.8)<1e-8);}
   const h=hit(wide);
   if(h){
    const {x,y,width,height}=h.rect;
    assert(Math.abs(x-(s.x+(facing===1?-220.9:220.9-width)))<1e-8);
    assert(height>10&&width>475&&width<476);
    assert.equal(hit({...wide,left:x+width}),null);
    assert.equal(hit({...wide,top:y+height}),null);
    assert.equal(hit({...wide,left:x+width-1}).rect.width,1);
    assert.equal(hit(wide,[425]),null);
    assert.deepEqual([h.hitVO.power,h.hitVO.hitType,h.hitVO.hitx,h.hitVO.hity,h.hitVO.hurtTime],[60,3,7,-8,700]);
    hits.push(s.frame);
   }
  }
  assert.deepEqual(hits,[425,426]);assert.equal(qi,10);
  assert.deepEqual(steel,Array.from({length:12},(_,i)=>416+i));
  assert.deepEqual(shakes,[[423,10]]);assert.deepEqual(sounds,[[416,270],[421,137],[423,72]]);
  assert.deepEqual([s.frame,s.active,s.pose,s.actionState,s.steel],[1,"move","idle",0,false]);
 }
});
test("F426 connects after a miss, never on a stale copy or a non-animation world",()=>{
 let s=open();
 for(let frame=412;frame<=425;frame++)s=stepSakuraZhao2(s,{stage,animation:true});
 const wide={left:0,right:1000,top:0,bottom:650},flags={animation:true,opposingPair:true};
 assert.equal(readSakuraZhao2Hit(s,{...wide,left:900},flags),null);
 s=stepSakuraZhao2(s,{stage,animation:true});
 assert.equal(readSakuraZhao2Hit({...s},wide,flags),null);
 assert.equal(readSakuraZhao2Hit(s,wide,{...flags,animation:false}),null);
 assert.equal(readSakuraZhao2Hit(s,wide,{...flags,opposingPair:false}),null);
 assert.equal(readSakuraZhao2Hit(s,wide,flags).frame,426);
 assert.equal(readSakuraZhao2Hit(s,wide,{...flags,spent:[425]}),null);
});
test("neither a copied cast nor a fabricated Type3 hit can obtain mission authority",async()=>{
 const {ownsArcadeSakuraSpecial,beginArcadeSakuraLift,openArcadeSakuraSpecialStrike}=await import("../core/stock-arcade-candidate-strike.mjs");
 const mission={},victim={hp:500};
 assert.equal(ownsArcadeSakuraSpecial({...open(),skill2:{read:open}},mission),false);
 assert.equal(openArcadeSakuraSpecialStrike({mission,attacker:seed,command:{action:"zhao2"},enabled:true}),null);
 assert.equal(beginArcadeSakuraLift({mission,victim,hit:{sourceAction:"sakura-zhao2",hpBefore:500,hpAfter:440,wall:false}}),null);
});
