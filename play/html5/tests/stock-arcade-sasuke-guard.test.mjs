import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {ARCADE_ENEMY_GUARD_PROFILES,SASUKE_GUARD_PROFILE,createStockGuard,isStockArcadeEnemyGuard,
 pollStockGuard,stepStockGuardAnimation,readStockGuardBody,stockGuardRearHit} from "../core/stock-guard.mjs";
import {sampleArcadeCandidateNeutral} from "../core/stock-arcade-candidate-ai.mjs";
import {createArcadeEnemyGuard} from "../core/stock-arcade-player-guard.mjs";
const cpu={id:"sasuke",slot:"p2",actorSymbol:548,x:524,y:570,facing:-1,grounded:true,isTouchBottom:true,
 alive:true,inAir:false,hp:460,hpMax:500,energy:100,qi:3.2,pose:"idle",frame:1,actionState:0};
const target={id:"ichigo",actorSymbol:642,x:484,y:570,facing:1,alive:true,inAir:false,hitGap:0,isAllowBeHit:true,
 pose:"attack",actionLabel:"砍1",frame:130,actionState:10};
const down={down:true};
test("Mode20 uses base #548, rejects alternate forms, copied profiles, wrong slots and unsigned receipts",()=>{
 const profile=ARCADE_ENEMY_GUARD_PROFILES.sasuke;
 assert.equal(profile,SASUKE_GUARD_PROFILE);
 const a={...cpu,...pollStockGuard(createStockGuard(cpu,{profile}),down),active:"guard"};
 assert(isStockArcadeEnemyGuard(a));
 for(const d of [{slot:"p1"},{actorSymbol:966},{id:"sasuke_xz"},{guardProfile:{...profile}},{frame:784}])
  assert(!isStockArcadeEnemyGuard({...a,...d}));
 assert.equal(createArcadeEnemyGuard({mode:20,p1:{},p2:{}},{id:"sasuke",ownGuard:{},slashGuard:{}},()=>{},{}),null);
});
test("COM1 threshold and just-guard window on both sides, delayed startup and recovery",()=>{
 const profile=SASUKE_GUARD_PROFILE;
 for(const facing of [-1,1]){
  const actor={...cpu,facing},enemy={...target,facing:-facing,x:cpu.x+40*facing};
  const sample=(cpu,roll,held=false)=>{
   let i=0;
   const input={cpu,target:enemy,level:1,moveFrame:0,otherTargets:0,defenseWasHeld:held};
   const index=sampleArcadeCandidateNeutral({...input,rng:()=>.95}).draws.findIndex(d=>d.key===(held?"heldDefense":"defense"));
   return sampleArcadeCandidateNeutral({...input,rng:()=>i++===index?roll:.95});
  };
  assert.equal(sample(actor,.04999).action,"defense");assert.equal(sample(actor,.05).action,"idle");
  const enter=freshIdle=>({...actor,...pollStockGuard(createStockGuard(actor,{profile,freshIdle}),down),active:"guard"});
  let a=enter(true);assert.equal(a.frame,780);assert(a.defenseActive);
  assert.equal(sample(a,.95,true).action,"guard");
  assert(!stockGuardRearHit(a,enemy));assert(stockGuardRearHit(a,{...enemy,x:cpu.x-40*facing,facing}));
  a=enter(false);assert(!a.defenseActive);
  for(let frame=781;frame<=783;frame++){
   a=stepStockGuardAnimation(pollStockGuard(a,down),down);
   assert.equal(a.frame,frame);assert.equal(a.defenseActive,frame>=782);
  }
  for(let i=0;i<8&&a.pose==="guard";i++)a=stepStockGuardAnimation(pollStockGuard(a,{}),{});
  assert.equal(a.frame,786);assert(a.defenseActive);
  for(let i=0;i<2;i++)a=stepStockGuardAnimation(pollStockGuard(a,{}),{});
  assert.equal(a.frame,1);assert(!a.defenseActive);
 }
});
test("original #548 body and atlas match signed defense_1, distinct from the type-2 guard",async()=>{
 const bytes=file=>readFile(new URL("../assets/"+file,import.meta.url));
 const sha=raw=>createHash("sha256").update(raw).digest("hex");
 const src=await bytes("stock-sasuke-guard/manifest.json"),m=JSON.parse(src);
 assert.equal(sha(src),"6612b3b315c962bb564ecb4e641c38190695a94787b8ab6198c34e7eef9b8cc1");
 assert.equal(sha(await bytes("stock-sasuke-guard/guard.png")),m.atlas.sha256);
 assert.deepEqual([m.actor,m.start,m.hold,m.recovery,SASUKE_GUARD_PROFILE.defenseType],[548,780,783,786,0]);
 const body=readStockGuardBody(780,SASUKE_GUARD_PROFILE);
 assert.equal(body.x,-11.35);assert.equal(body.y,(-454-638*65582/65536)/20);
 const fx=await bytes("zhao3-contact-fx/manifest.json");
 assert.equal(sha(fx),"1e5a591d954a8f2fbf7d0ef2cf94f7526e157ed08004b605c3c96b9ed393b586");
 for(const row of [JSON.parse(fx).art[603],JSON.parse(fx).sound[2]])assert.equal(sha(await bytes("zhao3-contact-fx/"+row.file)),row.sha256);
});
