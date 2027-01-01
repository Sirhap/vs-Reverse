import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {createStockJump} from "../core/stock-jump.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {enterIchigoAirJ,stepIchigoAirJ} from "../core/stock-ichigo-air-j.mjs";
import {enterIchigoAirU} from "../core/stock-ichigo-air-u.mjs";
import {loadOriginalNarutoAirJ,isOriginalNarutoAirJ} from "../core/original-naruto-air-j.mjs";
import {canEnterArcadeNarutoAirU} from "../core/stock-arcade-naruto-air-u.mjs";
import {loadOriginalNarutoAirU,isOriginalNarutoAirU} from "../core/original-naruto-air-u.mjs";
import {beginArcadeNarutoPlayer,stepArcadeNarutoPlayer} from "../core/stock-arcade-naruto-player.mjs";
import {decodeOriginalArcadeMission,createStockSingleArcade} from "../core/stock-arcade-mission.mjs";
import {JIANCHANG_MANIFEST_SHA256} from "../core/original-mode40-jianchang-resources.mjs";
import {winnerDigest} from "../core/original-winner-actors.mjs";

const cam={zoom:1,targetRect:{x:0,y:0,width:2047,height:600}};
const ctx={mode:40,stage:XIANSHI_STAGE,camera:cam,actionEnabled:true,ichigoAirJ:true,ichigoAirU:true,animation:false,tick:1,speedPlus:.5};
function ichigoChain(facing=1){
 const j=createStockJump("ichigo",{x:410,y:440,facing,inAir:true,phase:"rise",frame:59,vecY:-11,dampingY:.5,controllerOnFloor:false,jumping:true});
 const a={...j,id:"ichigo",slot:"p1",alive:true,active:"move",pose:"jump",move:{jumpState:j},grounded:false,qi:0};
 let actor=enterIchigoAirJ(a,{attack:true},ctx);assert.equal(actor.frame,87);
 const states=new Map([[87,actor]]);
 for(let i=1;i<=11;i++){actor=stepIchigoAirJ(actor,{attack:true},{...ctx,animation:true,tick:i+1});states.set(actor.frame,actor);}
 return {a,states,ended:actor};
}
test("Ichigo held J must not mask U on exact F94–97 source grant",()=>{
 for(const facing of [-1,1]){
  const {states}=ichigoChain(facing);
  for(let frame=94;frame<98;frame++){
   const entry=states.get(frame);assert(entry.airJSkill&&entry.airJSpent&&entry.inAir);
   const got=enterIchigoAirU(entry,{attack:true,skill:true},{...ctx,tick:20});
   assert.equal(got?.frame,103,"live J→U F"+frame+" facing "+facing);
   assert.deepEqual([got.facing,got.airJSkill,got.airJSpent,got.airHitTimes,got.jumpTimes],[facing,false,true,0,0]);
  }
 }
});
test("Ichigo early J+U, revoked, disabled, neutral J+U and direct released-J U",()=>{
 const {a,states,ended}=ichigoChain();
 for(let f=87;f<94;f++)assert.equal(enterIchigoAirU(states.get(f),{attack:true,skill:true},ctx),null);
 assert.equal(enterIchigoAirU(states.get(94),{skill:true},{...ctx,actionEnabled:false}),null);
 assert.equal(enterIchigoAirU(states.get(94),{skill:true},{...ctx,ichigoAirU:false}),null);
 assert.equal(enterIchigoAirU(states.get(94),{attack:true},ctx),null);
 assert.equal(enterIchigoAirU(states.get(94),{attack:true,skill:true,super:true},ctx),null);
 assert.equal(enterIchigoAirU(ended,{attack:true,skill:true},ctx),null);
 assert.equal(enterIchigoAirU({...states.get(94),airJSkill:false},{skill:true},ctx),null);
 assert.equal(enterIchigoAirU(a,{attack:true,skill:true},ctx),null);
 assert.equal(enterIchigoAirU(states.get(94),{skill:true},ctx)?.frame,103);
 assert.equal(enterIchigoAirU(states.get(97),{skill:true},ctx)?.frame,103);
});

// The source-level test verifies genuine mission and original J SHA pins.
// Node adapters expose byte dimensions/PCM header only, not audio/video playback;
// formal in-browser media and real input must be validated separately.
const previous=Object.fromEntries(["location","fetch","createImageBitmap","OfflineAudioContext","OffscreenCanvas"].map(key=>[key,globalThis[key]]));
test.after(()=>{for(const [key,value] of Object.entries(previous)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}});
globalThis.location={origin:"null"};
globalThis.fetch=async url=>{
 const u=new URL(url);assert.equal(u.protocol,"file:");assert(fileURLToPath(u).startsWith(fileURLToPath(new URL("../assets/",import.meta.url))));
 const bytes=await readFile(u), ext=u.pathname.split(".").at(-1);
 const r=new Response(bytes,{headers:{"Content-Type":({json:"application/json",png:"image/png",wav:"audio/wav",mp3:"audio/mpeg"})[ext]}});
 Object.defineProperty(r,"url",{value:u.href});return r;
};
globalThis.createImageBitmap=async blob=>{
 const b=Buffer.from(await blob.arrayBuffer());assert.equal(b.subarray(1,4).toString(),"PNG");
 return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){}};
};
globalThis.OfflineAudioContext=class{
 async decodeAudioData(arrayBuffer){
  const b=Buffer.from(arrayBuffer);assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WAVE");
  let fmt,data;for(let i=12;i+8<=b.length;){const n=b.readUInt32LE(i+4),tag=b.toString("ascii",i,i+4);if(tag==="fmt ")fmt=i+8;if(tag==="data")data=n;i+=8+n+(n&1);}
  assert(fmt&&data);const channels=b.readUInt16LE(fmt+2),rate=b.readUInt32LE(fmt+4),align=b.readUInt16LE(fmt+12);
  return {numberOfChannels:channels,sampleRate:rate,length:data/align};
 }
};
// The U loader also prepares an optional tinted image. For these logic-only
// tests the byte digest and native dimensions are checked; rendering is not
// executed or claimed here.
globalThis.OffscreenCanvas=class{
 constructor(width,height){this.width=width;this.height=height;}
 getContext(){const {width,height}=this;return {drawImage(){},getImageData(){return {data:new Uint8ClampedArray(width*height*4)};},putImageData(){}};}
};
async function narutoChain(facing=1){
 const raw=await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url));
 const mission=createStockSingleArcade(await decodeOriginalArcadeMission(raw),{comicType:1,p1:"naruto",assist:"kon"},()=>0);
 const stageBytes=await readFile(new URL("../assets/jianchang/stage.json",import.meta.url));assert.equal(await winnerDigest(stageBytes),JIANCHANG_MANIFEST_SHA256);
 const stage=JSON.parse(stageBytes).geometry,pack=await loadOriginalNarutoAirJ(),uPack=await loadOriginalNarutoAirU();assert(isOriginalNarutoAirJ(pack));assert(isOriginalNarutoAirU(uPack));
 let a=beginArcadeNarutoPlayer(mission,{slot:"p1",x:facing===1?stage.p1pos.x:stage.p2pos.x,y:stage.playerBottom,facing});
 const opponent={id:mission.p2.fighter,slot:"p2",x:facing===1?stage.p2pos.x:stage.p1pos.x,y:stage.playerBottom,actionState:0,alive:true};
 let tick=0;const step=input=>{tick++;const r=stepArcadeNarutoPlayer(a,mission,opponent,input,{mode:20,stage,camera:cam,tick,animation:tick%2===0,actionEnabled:true,speedPlus:.5,narutoAirJ:pack,narutoAirU:uPack});assert(r&&!r.boundary,JSON.stringify(r?.boundary));a=r.actor;return a;};
 for(let i=0;i<60&&a.y>stage.playerBottom-65;i++)step(i===0?{jump:true}:{});
 assert(a.inAir&&a.y<stage.playerBottom-65,JSON.stringify({frame:a.frame,y:a.y}));
 const neutral=a;step({attack:true});assert.equal(a.active,"naruto-air-j");
 const states=new Map([[a.frame,a]]);
 while(a.frame<95){step({attack:true});states.set(a.frame,a);}
 while(a.frame===95){step({attack:true});}
 const ended=a;
 return {states,mission,pack,uPack,ended,neutral,readFrom:(actor,input,animation=false)=>stepArcadeNarutoPlayer(actor,mission,opponent,input,
  {mode:20,stage,camera:cam,tick:tick+1,animation,actionEnabled:true,speedPlus:.5,narutoAirJ:pack,narutoAirU:uPack})};
}
test("Naruto held J must not mask U on exact signed F92–95 source grant",async()=>{
 for(const facing of [-1,1]){
  const {states,mission,pack,uPack,readFrom}=await narutoChain(facing);
  try{
   for(let frame=92;frame<=95;frame++){
    const entry=states.get(frame);assert(entry.inAir);
    assert.equal(canEnterArcadeNarutoAirU(entry,{attack:true,skill:true},true,mission),true,"live J→U F"+frame+" facing "+facing);
    const result=readFrom(entry,{attack:true,skill:true});
    assert.equal(result.boundary,null);assert.equal(result.actor.frame,108);
    assert.deepEqual([result.actor.facing,result.actor.airJSpent,result.actor.airJState,result.actor.airUState.airHitTimes,result.actor.airUState.jumpTimes],[facing,true,null,0,0]);
   }
  }finally{pack.dispose();uPack.dispose();}
 }
});
test("Naruto rejects early, disabled, missing U, false mission and allows released-J on exact grant",async()=>{
 const {states,mission,pack,uPack,ended,neutral}=await narutoChain();
 try{
 assert.equal(canEnterArcadeNarutoAirU(states.get(91),{attack:true,skill:true},true,mission),false);
 assert.equal(canEnterArcadeNarutoAirU(states.get(92),{attack:true,skill:true},false,mission),false);
 assert.equal(canEnterArcadeNarutoAirU(states.get(92),{attack:true},true,mission),false);
 assert.equal(canEnterArcadeNarutoAirU(states.get(92),{skill:true},true,{}),false);
 assert.equal(canEnterArcadeNarutoAirU(states.get(92),{skill:true},true,mission),true);
 assert.equal(canEnterArcadeNarutoAirU(states.get(95),{skill:true},true,mission),true);
 assert.equal(canEnterArcadeNarutoAirU(ended,{attack:true,skill:true},true,mission),false);
 assert.equal(canEnterArcadeNarutoAirU(neutral,{attack:true,skill:true},true,mission),false);
 for(const chord of ["super","dash","assist","jump"])assert.equal(canEnterArcadeNarutoAirU(states.get(92),{attack:true,skill:true,[chord]:true},true,mission),false);
 }finally{pack.dispose();uPack.dispose();}
});
