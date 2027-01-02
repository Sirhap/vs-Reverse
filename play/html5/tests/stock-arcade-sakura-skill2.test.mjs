import assert from "node:assert/strict";
import test from "node:test";
import {beginStockSakuraSkill2,stepStockSakuraSkill2,readStockSakuraSkill2Hit,stockSakuraSkill2BodyPresent} from "../core/stock-sakura-skill2.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
const seed=facing=>({id:"sakura",actorSymbol:629,slot:"p2",alive:true,grounded:true,inAir:false,active:"move",actionState:0,pose:"walk",frame:15,x:500,y:570,facing,isTouchBottom:true});
test("source actor walks, raises, flies, lands; three independent authored windows",()=>{
 for(const facing of [-1,1]){
  const a=seed(facing),opts={enabled:true},command={action:"skill2"};
  assert.equal(beginStockSakuraSkill2(a,command),null);
  assert.equal(beginStockSakuraSkill2({...a,actorSymbol:1},command,opts),null);
  let s=beginStockSakuraSkill2(a,command,opts);assert.equal(s.frame,309);
  assert.equal(stepStockSakuraSkill2({...s},{stage:XIANSHI_STAGE}),null);
  const hits=[],cues=[],bodyless=new Set(),frames=new Set();let qi=0,minY=570;
  for(let i=0;i<160&&s.active!=="move";i++){
   s=stepStockSakuraSkill2(s,{stage:XIANSHI_STAGE,animation:i%2===0});assert.ok(s);
   qi+=s.qiDelta;minY=Math.min(minY,s.y);frames.add(s.frame);
   if(!stockSakuraSkill2BodyPresent(s))bodyless.add(s.frame);
   for(const id of s.sounds)cues.push(id);
   const target={left:-1000,right:3000,top:0,bottom:1000};
   const hit=readStockSakuraSkill2Hit(s,target,{animation:i%2===0,opposingPair:true,spent:hits.map(h=>h.window)});
   if(hit)hits.push(hit);
  }
  assert.equal(qi,10);assert.deepEqual(cues,[45,45,58,137]);assert.deepEqual(hits.map(h=>[h.window,h.hitVO.power,h.hitVO.hitType,h.hitVO.hity]),[[315,30,2,-1],[323,30,2,-1],[329,60,3,-5]]);
  assert.deepEqual([...bodyless].filter(f=>f!==1),[329,330,331,332,333,334,335]);
  assert.ok(minY<570&&frames.has(63)&&frames.has(68)&&frames.has(73));assert.equal(s.frame,1);
 }
});


test("source Sakura AIR grants keep authored label frames and absent super marker",async()=>{
 const {readArcadeCandidateNeutralGrant}=await import("../core/stock-arcade-candidate-ai.mjs");
 const attack=readArcadeCandidateNeutralGrant("sakura","attackAIR"),skill=readArcadeCandidateNeutralGrant("sakura","skillAIR"),superGrant=readArcadeCandidateNeutralGrant("sakura","bishaAIR");
 assert.equal(attack.frame,80);assert.equal(skill.frame,115);assert.equal(superGrant.frame,711);
 assert.ok(attack.body.width>0&&skill.body.height>0);assert.equal(skill.breaks,false);assert.equal(superGrant.body,null);assert.equal(superGrant.breaks,false);
});
