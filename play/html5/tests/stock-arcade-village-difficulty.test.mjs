// Source-only: original mission/map whole-file SHA checks still execute. The
// browser's image/audio decode APIs are mocked for Node admission only; real
// decode, input, rendering and media are asserted by the separate live test.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {decodeOriginalArcadeMission,createStockSingleArcade,noteStockArcadeResult,advanceStockArcadeStage} from "../core/stock-arcade-mission.mjs";
import {loadOriginalMode40MuyecunPack} from "../core/original-mode40-muyecun-resources.mjs";
import {ownsArcadeTieredJumpTrack} from "../core/stock-arcade-tiered-movement.mjs";
import {stepArcadeIchigoAirJ,ownsArcadeIchigoAirJ} from "../core/stock-arcade-ichigo-air-j.mjs";
import {stepArcadeIchigoFloorDash,ownsArcadeIchigoDashReceipt,ownsArcadeIchigoFloorDash} from "../core/stock-ground-dash.mjs";
import {sampleArcadeCandidateNeutral as sample} from "../core/stock-arcade-candidate-ai.mjs";

const assets=new URL("../assets/",import.meta.url);
const catalog=await decodeOriginalArcadeMission(new Uint8Array(await readFile(new URL("stock-arcade/mission.json",assets))));
assert(catalog);
async function signedStage(){
  const allowed=new Set(["muyecun/stage.json","muyecun/bg.png","muyecun/map.png","liuhunjie/village.mp3"].map(p=>new URL(p,assets).href));
  const before=new Map(["fetch","location","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
  try{
    globalThis.location={origin:assets.origin};
    globalThis.fetch=async url=>{
      assert(allowed.has(url.href),"Loading must use registered local assets only");
      const data=await readFile(url);
      const mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":"audio/mpeg";
      const r=new Response(data,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;
    };
    globalThis.createImageBitmap=async blob=>{const png=Buffer.from(await blob.arrayBuffer());return {width:png.readUInt32BE(16),height:png.readUInt32BE(20),close(){}};};
    globalThis.OfflineAudioContext=class {async decodeAudioData(){return {sampleRate:22050,numberOfChannels:2,length:661248};}};
    const map=await loadOriginalMode40MuyecunPack({id:"muyecun"});assert(map,"Signed asset digests must produce a map receipt");return map;
  }finally{
    for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];
  }
}
const map=await signedStage();
const mission=(id,level)=>createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:level,keyMode:1},()=>id==="sakura"?.5:.9);
function fixture(id,level,{gap=100,energy=100,rolls={}}={}){
  const m=mission(id,level),common={y:570,alive:true,inAir:false,actionState:0,pose:"idle",frame:1};
  assert.equal(m.p2.fighter,id);
  const cpu={...common,slot:"p2",id,actorSymbol:id==="sakura"?629:548,x:500+gap,facing:-1,energy,qi:0,isTouchBottom:true};
  const target={...common,slot:"p1",id:"ichigo",actorSymbol:642,x:500,facing:1,hitGap:0,isAllowBeHit:true};
  let i=0;return {map,mission:m,cpu,target,level,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>rolls[i++]??.999};
}
const draw=(d,key)=>d?.draws.find(r=>r.key===key);
test("signed selected village first-stage CPU uses all six original difficulty rows with no substitute selection",()=>{
  for(const id of ["sakura","sasuke"])for(let level=1;level<=6;level++){
    const d=sample(fixture(id,level,{gap:210}));
    assert.equal(d?.id,id);
    assert.equal(draw(d,"attack").threshold,[.5,1,4,6,8,10][level-1]);
    assert.equal(draw(d,"dash").threshold,[.5,1,2,5,7,9][level-1]);
    assert.equal(draw(d,"jump").threshold,level===1?.01:0);
    assert.equal(draw(d,id==="sakura"?"skill1":"zhao2").threshold,[0,.2,.5,2,1,0][level-1]);
    assert.equal(d.action,"walk","Out of range ordinary actions must not turn into hits");
  }
});
test("real source thresholds discriminate ordinary J/dash and leave a competing unsupported skill explicit",()=>{
  for(const id of ["sakura","sasuke"]){
    const low=sample(fixture(id,1,{gap:30,rolls:{1:.6}})),high=sample(fixture(id,6,{gap:30,rolls:{1:.6}}));
    assert.equal(low.inRange.attack,true);assert(!draw(low,"attack").pass);
    assert.equal(high.inRange.attack,true);assert(draw(high,"attack").pass);assert.equal(high.action,"attack");
    const dash=sample(fixture(id,6,{gap:210,energy:40,rolls:{0:.8999}}));
    assert.equal(dash.action,"dash");assert.equal(draw(dash,"dash").threshold,9);
    for(const options of [{gap:210,energy:39.99},{gap:200,energy:40},{gap:210,energy:40,rolls:{0:.9}}])
      assert.notEqual(sample(fixture(id,6,{rolls:{0:0},...options})).action,"dash");
  }
  const skill=sample(fixture("sasuke",6,{gap:30,rolls:{1:.9,2:0}}));
  assert.equal(skill.action,"skill1","Missing consumer must still be reported, not become a J");
});
test("high-level village sampler rejects forged mission/map, wrong candidate/seat/level and later stages before RNG",()=>{
  const f=fixture("sakura",6);
  const edits=[{mission:{...f.mission}},{map:{...map}},
    {mission:mission("sasuke",6)},{cpu:{...f.cpu,actorSymbol:548}},{cpu:{...f.cpu,slot:"p1"}},
    {target:{...f.target,actorSymbol:737}},{target:{...f.target,slot:"p2"}},{level:1},{level:5},{level:7},{mission:undefined},
    {mission:advanceStockArcadeStage(noteStockArcadeResult(f.mission,{winner:1}),{},()=>0)},
    {mission:createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"orihime",aiLevel:6},()=>.5)}];
  for(const delta of edits)assert.equal(sample({...f,...delta,rng:()=>assert.fail("Invalid admission consumed RNG")}),null);
});
test("signed village height accepts only original surface or a live jump; higher target changes source jump threshold",()=>{
  const f=fixture("sakura",1),floor=map.stage.floors.find(v=>v.y<570&&v.xTo-v.xFrom>30);
  assert(floor);const x=(floor.xFrom+floor.xTo)/2;
  const target={...f.target,x,y:floor.y,isTouchBottom:false,platformContact:floor};
  const above=sample({...f,target});assert(above);assert.equal(draw(above,"jump").threshold,2);
  const cpu={...f.cpu,x,y:floor.y,isTouchBottom:false,platformContact:floor};
  const below=sample({...f,cpu,target:{...f.target,isTouchBottom:true}});assert(below);assert.equal(draw(below,"jumpDown").threshold,2);
  assert.equal(sample({...f,cpu:{...cpu,platformContact:{...floor}},rng:()=>assert.fail("forged surface consumed RNG")}),null);
  assert.equal(sample({...f,target:{...target,platformContact:{...floor}},rng:()=>assert.fail("forged surface consumed RNG")}),null);
});

test("a signed village map and mission cannot substitute for original Mode20 fighter, art and battle receipts",()=>{
  const f=fixture("sakura",1),a=Object.freeze({...f.target,active:"move",grounded:true,isTouchBottom:true,energy:100,energyOverLoad:false,vecX:0,vecY:0,hitGap:0});
  const c={mode:20,stage:map.stage,arcadeMission:f.mission,camera:{zoom:1,targetRect:{x:0,width:800}},animation:true};
  const empty=Object.freeze({mode:20,map,mission:f.mission,p1:{arcadeDashArt:{},arcadeDashFx:{}}});
  assert.equal(stepArcadeIchigoFloorDash(a,{dash:true},c,{resources:empty,receipts:[]}),null);
  assert.equal(stepArcadeIchigoFloorDash(a,{dash:true},{...c,mode:40},{resources:empty,receipts:[]}),null);
  assert.equal(a.energy,100);assert.equal(a.frame,1);
  const fake=Object.freeze({frame:46,phase:"brake",events:[]});
  assert.equal(ownsArcadeIchigoDashReceipt(fake,empty),false);
  assert.equal(ownsArcadeIchigoFloorDash({...a,active:"dash",frame:46,arcadeIchigoDash:fake},empty),false);
});

test("an original signed village map or a lookalike jump cannot grant a Mode20 Air J",()=>{
 const f=fixture("sakura",1),track={jumpState:{fighter:"ichigo",frame:59,actionState:14,phase:"rise",jumpDelay:0}};
 const a={...f.target,active:"jump",pose:"jump",frame:59,inAir:true,actionState:14,jumpTrack:track};
 const resources={mode:20,map,mission:f.mission,p1:{arcadeAirJ:{}}},c={mode:20,stage:map.stage,arcadeMission:f.mission};
 assert.equal(ownsArcadeTieredJumpTrack(track,a,map),false);
 assert.equal(stepArcadeIchigoAirJ(a,{attack:true},c,{resources,receipts:[]}),null);
 assert.equal(ownsArcadeIchigoAirJ({...a,active:"ichigo-air-j",arcadeAirJ:{},frame:91},resources),false);
});
