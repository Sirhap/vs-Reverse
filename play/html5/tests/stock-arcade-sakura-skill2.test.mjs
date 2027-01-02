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

// The actual natural entry stopped on a signed F71 landing grant, not neutral F1.
test("live #629 skill2 landing grants only the authored first J, once, after one callback",async()=>{
 const j=await import("../core/stock-sakura-j1.mjs"),enabled={enabled:true};
 const {readStockFirstJFrame}=await import("../core/stock-first-j.mjs"),{stockSecondJWorldRect}=await import("../core/stock-second-j.mjs"),{stockHitWallRecoil}=await import("../core/stock-guard.mjs");
 const entry=(dir=-1)=>beginStockSakuraSkill2(seed(dir),{action:"skill2"},enabled);
 const advanceTo=(s,frame)=>{for(let i=0;i<180&&s.frame!==frame;i++)s=stepStockSakuraSkill2(s,{stage:XIANSHI_STAGE,animation:i%2===0});assert.equal(s.frame,frame);return s;};
 const enter=(s,extra={})=>j.enterStockSakuraLandingJ1?.(s,{action:"landing-j"},{...enabled,position:s,...extra})??null;
 for(const dir of [-1,1])for(let frame=69;frame<74;frame++){
  const cold=advanceTo(entry(dir),68);assert.equal(enter(cold),null);const current=advanceTo(cold,frame);
  assert.equal(enter({...current}),null);assert.equal(enter(current,{enabled:false}),null);assert.equal(enter(cold),null);
  assert.equal(j.enterStockSakuraLandingJ1(current,{action:"skillAIR"},enabled),null);
  let attack=enter(current);assert(attack,"source landing must admit actual J1 rather than stop");
  assert.deepEqual([attack.id,attack.actorSymbol,attack.frame,attack.pose,attack.actionState,attack.x,attack.y,attack.facing],["sakura",629,158,"j1",10,current.x,current.y,dir]);
  assert.equal(enter(current),null);
  while(attack.frame<162)attack=j.stepStockSakuraJ1(attack,{}, {animation:true});
  const v={x:attack.x+dir*18,y:attack.y,facing:-dir,isTouchSide:true},b=stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,v),body={x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top};
  const opt={animationTick:true,opposed:true,hitGap:0,previousContact:false},h=j.readStockSakuraJ1Hit(attack,body,opt);assert(h);
  assert.deepEqual([h.frame,h.hit.id,h.hit.power,h.hit.hitType,h.hit.hitx,h.hit.hity,h.hit.hurtTime],[162,"k1",30,2,3,0,300]);
  assert.equal(j.readStockSakuraJ1Hit(attack,body,{...opt,previousContact:true}),null);
  const r=stockHitWallRecoil(attack,v,h.hit);assert(Math.abs(r.x+dir*4.2)<1e-8&&Math.abs(r.dampingX-.9)<1e-8);
  assert.equal(stockHitWallRecoil(attack,{...v,isTouchSide:false},h.hit),null);assert.equal(stockHitWallRecoil(attack,{...v,x:attack.x+dir*100},h.hit),null);
 }
 const late=advanceTo(entry(),1);assert.equal(enter(late),null);
 const stale=advanceTo(entry(),69);advanceTo(stale,70);assert.equal(enter(stale),null);
});

// True #629 W+J -> F63. Original fall grants exactly one horizontal
// translation (speed6 × world .5), after physics and before animation.
// It neither turns the actor nor replaces either velocity channel.
test("Sakura signed skill2 fall consumes lawful horizontal air command and stops at floor",()=>{
 const command=direction=>({action:"air-move",left:direction<0,right:direction>0});
 const toFall=dir=>{
  let s=beginStockSakuraSkill2(seed(dir),{action:"skill2"},{enabled:true});
  for(let i=0;i<120&&s.frame!==63;i++)s=stepStockSakuraSkill2(s,{stage:XIANSHI_STAGE,animation:i%2===0});
  assert.equal(s.frame,63);assert(s.inAir&&s.phase==="fall");return s;
 };
 for(const dir of [-1,1]){
  const step=(s,airMove,enabled=true,animation=false,worldRan=true)=>stepStockSakuraSkill2(s,{stage:XIANSHI_STAGE,airMove,enabled,animation,worldRan});
  const a=toFall(dir);
  assert.equal(step(a,command(-dir),true,false,false),a);
  assert.equal(step({...a},command(dir)),null);
  const neutral=step(toFall(dir),null);
  const moved=step(a,command(-dir));
  assert.equal(moved.frame,63);assert.equal(moved.facing,dir);
  assert.equal(moved.x-neutral.x,-dir*3);
  assert.deepEqual([moved.y,moved.gravity,moved.vecX,moved.vecY,moved.vec2X,moved.vec2Y],[neutral.y,neutral.gravity,neutral.vecX,neutral.vecY,neutral.vec2X,neutral.vec2Y]);
  for(const bad of [{action:"air-move",left:true,right:true},{action:"skillAIR",left:true,right:false},null])assert.equal(step(toFall(dir),bad).x,neutral.x);
  assert.equal(step(toFall(dir),command(dir),false).x,neutral.x);
  let s=moved,i=0;
  for(;s.inAir&&i<100;i++)s=step(s,command(dir),true,i%2===0);
  assert(i<100&&s.phase==="land"&&s.frame===68&&s.grounded);
  const stopped=s.x,next=step(s,command(dir),true,false);
  assert.equal(next.x,stopped);assert.equal(next.frame,68);
  const cast=beginStockSakuraSkill2(seed(dir),{action:"skill2"},{enabled:true});
  assert.equal(step(cast,command(-dir)).x,seed(dir).x);
 }
});
