// Readiness only: verify existing original source packs, not a live Arcade
// battle, receipt, actor owner or decoded browser playback.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import * as yin from "../core/original-stock-yin.mjs";
import * as aizen from "../core/original-stock-aizen.mjs";
import {enterYinFirstJ,stepYinFirstJ,readYinFirstJHitVO} from "../core/stock-yin-first-j.mjs";
import {enterAizenFirstJ,stepAizenFirstJ,readAizenFirstJHitVO} from "../core/stock-aizen-first-j.mjs";
import {readArcadeBleachSeventhNeutralGrant,readArcadeBleachEighthNeutralGrant} from "../core/stock-arcade-candidate-ai.mjs";
import * as m from "../core/stock-arcade-mission.mjs";
import {readStockArcadeOppositeStageSource,readStockArcadeOppositeWinnerSource} from "../core/stock-arcade-opposite-stage-source.mjs";
import {createStockArcadeFinalResult} from "../core/stock-arcade-final-result.mjs";
const assets=new URL("../assets/",import.meta.url);
const json=async p=>JSON.parse(await readFile(new URL(p,assets),"utf8"));
const actorProfiles=Object.freeze([
 {id:"yin",symbol:435,heavy:2,source:"6451515a84b7c1b555112bb853fafdfb6c0624d65fdd8b32c95ed1e635291607",
   readGrant:readArcadeBleachSeventhNeutralGrant,loadJ:yin.loadOriginalYinFirstJ,loadR:yin.loadOriginalYinReactions,loadM:yin.loadOriginalYinMotion,
   ownJ:yin.isOriginalYinFirstJ,ownR:yin.isOriginalYinReactions,ownM:yin.isOriginalYinMotion,
   enter:enterYinFirstJ,step:stepYinFirstJ,vo:readYinFirstJHitVO,
   index:6,map:"jingyantin",assist:"grimmjow",neutral:[23,151,156,162,171,[],[]],dash:[30,31,42,45],
   frames:[153,154],power:20,type:2,hitx:5,swing:[153,48,8064,44100],opening:[1026,1073],
   hurt:938,hurtShapes:[409,409,411,411,413,413,413,413],bounce:[966,419],down:[975,421],die:[1,15637,22050],
   win:[1106,1128,1108,434,19697,22050],terminalChildren:[1],terminalRootSymbols:[433]},
 {id:"aizen",symbol:638,heavy:3,source:"d3a9d5cb18acc3757b35eacaf6589ddb64f7c4c63bdf6f716a686e443199433c",
   readGrant:readArcadeBleachEighthNeutralGrant,loadJ:aizen.loadOriginalAizenFirstJ,loadR:aizen.loadOriginalAizenReactions,loadM:aizen.loadOriginalAizenMotion,
   ownJ:aizen.isOriginalAizenFirstJ,ownR:aizen.isOriginalAizenReactions,ownM:aizen.isOriginalAizenMotion,
   enter:enterAizenFirstJ,step:stepAizenFirstJ,vo:readAizenFirstJHitVO,
   index:7,map:"shuangji",assist:"yin",neutral:[27,177,185,191,196,[],[]],dash:[39,40,45,48],
   frames:[180,181],power:30,type:1,hitx:3,swing:[180,97,8064,44100],opening:[1550,1607],
   hurt:1464,hurtShapes:[586,586,588,588,588,588,588,588],bounce:[1492,592],down:[1501,602],die:[1,6944,22050],
   win:[1627,1672,1630,454,24910,22050],terminalChildren:[7,9],terminalRootSymbols:[382,13]}
]);
const dimensions=b=>[b.length,b.sampleRate,b.numberOfChannels];
class BufferMedia{
 constructor({length,sampleRate,numberOfChannels}){this.length=length;this.sampleRate=sampleRate;this.numberOfChannels=numberOfChannels;this.channels=Array.from({length:numberOfChannels},()=>new Float32Array(length));}
 getChannelData(i){return this.channels[i];}
}
async function withPinnedPacks(p,fn){
 const stores=Object.fromEntries(await Promise.all(["motion","j1","reactions","dash"].map(async g=>[g,await json("stock-"+p.id+"-"+g+"/manifest.json")])));
 const wavs=new Map();
 const before=new Map(["fetch","location","createImageBitmap","OfflineAudioContext","AudioBuffer","Path2D"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 let packs=[];
 try{
  globalThis.location={origin:assets.origin};
  globalThis.fetch=async url=>{
   const match=/\/stock-(yin|aizen)-(motion|j1|reactions|dash)\/([^/]+)$/.exec(url.pathname);
   assert(match&&match[1]===p.id);
   const [,,group,file]=match,manifest=stores[group];
   const named=Object.values({actor:manifest.atlas,...manifest.faces,...manifest.audio,...manifest.voices,...(manifest.shadow?{shadow:manifest.shadow}:{})}).find(v=>v.path===file);
   assert(file==="manifest.json"||named,"no unregistered media request");
   const data=await readFile(url);
   if(named){assert.equal(createHash("sha256").update(data).digest("hex"),named.sha256);
     if(file.endsWith(".wav"))wavs.set(createHash("sha256").update(data).digest("hex"),named);}
   const mime=file.endsWith(".json")?"application/json":file.endsWith(".png")?"image/png":"audio/wav";
   const r=new Response(data,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;
  };
  globalThis.createImageBitmap=async blob=>{const b=Buffer.from(await blob.arrayBuffer());return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){}}};
  globalThis.AudioBuffer=BufferMedia;
  globalThis.OfflineAudioContext=class {
   async decodeAudioData(raw){const b=Buffer.from(raw),v=wavs.get(createHash("sha256").update(b).digest("hex"));assert(v);
    assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WAVE");
    const fmt=b.indexOf("fmt "),data=b.indexOf("data");assert(fmt>=0&&data>=0);
    const nch=b.readUInt16LE(fmt+10),hz=b.readUInt32LE(fmt+12),bits=b.readUInt16LE(fmt+22);
    assert.deepEqual([nch,hz,bits,b.readUInt32LE(data+4)/(nch*2)],[v.channels,v.hz,16,v.count]);
    return new BufferMedia({numberOfChannels:nch,sampleRate:hz,length:v.count});}
  };
  globalThis.Path2D=class {moveTo(){}lineTo(){}closePath(){}};
  packs=await Promise.all([p.loadM({}),p.loadJ({}),p.loadR({}),p.id==="yin"?yin.loadOriginalYinDash({}):aizen.loadOriginalAizenDash({})]);
  assert(p.ownM(packs[0])&&p.ownJ(packs[1])&&p.ownR(packs[2]));
  assert((p.id==="yin"?yin.isOriginalYinDash:aizen.isOriginalAizenDash)(packs[3]));
  await fn(stores,...packs);
 }finally{packs.forEach(x=>x?.dispose());for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}
for(const p of actorProfiles)test(p.id+" existing signed source packs: native K1, reaction, win, AI and dash",async()=>{
 await withPinnedPacks(p,async(man,motion,j1,react,dash)=>{
  for(const g of Object.values(man)){assert.equal(g.actor,p.symbol);assert.equal(g.source,p.source);}
  assert.deepEqual(Object.keys(man.j1.rows).filter(f=>man.j1.rows[f][2]).map(Number),p.frames);
  assert.deepEqual([man.j1.audio[p.swing[0]].id,...dimensions(j1.sound(p.swing[0])).slice(0,2)],[...p.swing.slice(1)]);
  assert.deepEqual(dimensions(j1.sound(p.swing[0])),[p.swing[2],p.swing[3],1]);
  const grant=p.readGrant(p.id,"attack");assert.equal(grant.frame,p.neutral[1]);assert(grant.body.width>0&&grant.body.height>0);
  assert.equal(grant.breaks,false);
  for(const facing of [-1,1]){
   let action=p.enter({id:p.id,actorSymbol:p.symbol,x:500,y:570,facing,vecX:0,vecY:0,pose:"idle",frame:1},{attack:true},{alive:true,grounded:true});
   assert.equal(action.frame,p.neutral[1]);assert.equal(p.step(action,{worldRan:false,animation:true}),action);
   const expected={id:"k1",power:p.power,hitType:p.type,hitx:p.hitx,hity:0,hurtTime:300,hurtType:0,isBreakDef:false};
   assert.deepEqual(p.vo(j1,action),expected);assert.equal(p.vo({...j1},action),null);
   const hits=[],cues=[];let sawGrant=false,sawEnd=false;
   while(action.pose!=="idle"){
    action=p.step(action,{animation:true});
    if(j1.attackArea(action.frame,action.x,action.y,facing))hits.push(action.frame);
    if(action.soundFrame)cues.push(action.soundFrame);
    if(action.frame===p.neutral[2])sawGrant=true;
    if(action.frame===p.neutral[3]){assert.equal(action.actionState,40);sawEnd=true;}
   }
   assert.deepEqual(hits,p.frames);assert.deepEqual(cues,[p.swing[0]]);assert(sawGrant&&sawEnd);assert.equal(action.frame,1);
  }
  const symbol=(frame,layer=0)=>man.reactions.rows[frame][0][layer][p.id==="aizen"?1:0];
  assert.deepEqual(Array.from({length:8},(_,n)=>symbol(p.hurt+n)),p.hurtShapes);
  assert.deepEqual([symbol(p.bounce[0]),symbol(p.down[0])],[p.bounce[1],p.down[1]]);
  assert.equal((man.reactions.voices.die??man.reactions.voices.hurt).id,p.die[0]);
  assert.deepEqual(dimensions(react.voice("die")),[p.die[1],p.die[2],1]);
  for(let f=p.win[0];f<=p.win[1];f++)assert(man.reactions.rows[f]);
  assert.equal(man.reactions.audio[p.win[2]].id,p.win[3]);assert.deepEqual(dimensions(react.sound(p.win[2])),[p.win[4],p.win[5],1]);
  assert.deepEqual(p.terminalRootSymbols.map((_,i)=>symbol(p.win[1],i)),p.terminalRootSymbols);
  assert.deepEqual(p.terminalRootSymbols.map(s=>man.reactions.children[s].length),p.terminalChildren);
  for(let f=p.opening[0];f<=p.opening[1];f++)assert(man.motion.rows[f]);
  for(let f=p.dash[0];f<p.dash[3];f++)assert(man.dash.rows[f],"original dash visual row");
  assert(motion.face("win"));assert(dash);
 });
});
test("R7 representative Yin and final R8 Aizen retain their real original pools, 1:1, maps; source-only terminal has no genuine result receipt",async()=>{
 const catalog=await m.decodeOriginalArcadeMission(await readFile(new URL("stock-arcade/mission.json",assets)));
 let n=0,ready=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon",keyMode:1,aiLevel:1},()=>{n++;return 0;});
 for(let i=1;i<8;i++){
  ready=m.advanceStockArcadeStage(m.noteStockArcadeResult(ready,{winner:1}),{},()=>{n++;return i===6?.5:0;});
  if(i===6||i===7){const p=actorProfiles[i-6],d=readStockArcadeOppositeStageSource(ready);
   assert.deepEqual([ready.index,ready.p2.fighter,ready.p2.assister,ready.map,ready.hpRate,ready.attackRate],[p.index,p.id,p.assist,p.map,1,1]);
   assert.deepEqual(ready.enemyPool,i===6?["ulquiorra","yin"]:["aizen"]);assert(d&&d.enemyFactory.sourceSeat===2);
   assert.equal(readStockArcadeOppositeWinnerSource(ready),null,"data does not authorize actual Winner/Loading");
  }}
 const old=ready.score,final=m.noteStockArcadeResult(ready,{winner:1,score:old});
 assert.equal(n,8);assert.equal(final.phase,"congratulations");assert.equal(final.score,old);
 assert.throws(()=>m.advanceStockArcadeStage(final,{},()=>{n++;return 0}),TypeError);
 assert.equal(n,8);assert.equal(createStockArcadeFinalResult({mission:ready,receipt:{winner:1,p1Wins:2,p2Wins:0},score:old}),null);
 for(const [id,ground,floors] of [["jingyantin",570,11],["shuangji",572,3]]){
  const map=await json(id+"/stage.json"),g=map.geometry;
  assert.deepEqual([g.playerBottom,g.floors.length,g.p1pos,g.p2pos],[ground,floors,{x:374.1,y:ground-.15},{x:637.1,y:ground-.15}]);
  assert.equal(map.music.sourceMember,"assets/bgm/wind.mp3");assert.equal(map.music.sha256,"608b165a453d429d3a9542411ad81e5954032cc1b0137eb537e5d7af7e31866c");
 }
});

test("R7 source pool preserves the half-open boundary, 1:1 and the signed Jingyantin map",async()=>{
 const catalog=await m.decodeOriginalArcadeMission(await readFile(new URL("stock-arcade/mission.json",assets)));
 for(const [draw,fighter] of [[0,"ulquiorra"],[.499999,"ulquiorra"],[.5,"yin"],[.999999,"yin"]]){
  let n=0,ready=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon",keyMode:1,aiLevel:1},()=>{n++;return 0;});
  for(let i=1;i<=6;i++)ready=m.advanceStockArcadeStage(m.noteStockArcadeResult(ready,{winner:1}),{},()=>{n++;return i===6?draw:0;});
  const d=readStockArcadeOppositeStageSource(ready);
  assert.equal(n,7);
  assert.deepEqual([ready.index,ready.p2.fighter,ready.p2.assister,ready.map,ready.hpRate,ready.attackRate],[6,fighter,"grimmjow","jingyantin",1,1]);
  assert.deepEqual(ready.enemyPool,["ulquiorra","yin"]);assert(d&&d.enemyFactory.sourceSeat===2);
  assert.equal(readStockArcadeOppositeWinnerSource(ready),null,"data does not authorize actual Winner/Loading");
 }
 const map=await json("jingyantin/stage.json"),g=map.geometry;
 assert.deepEqual([g.playerBottom,g.floors.length,g.p1pos,g.p2pos],[570,11,{x:374.1,y:569.85},{x:637.1,y:569.85}]);
 assert.equal(map.music.sourceMember,"assets/bgm/wind.mp3");assert.equal(map.music.sha256,"608b165a453d429d3a9542411ad81e5954032cc1b0137eb537e5d7af7e31866c");
});

test("R7 production source role uses actual Yin Type2 K1 and original KO shape; data/copies never enroll a live R7",async()=>{
 const roles=await import("../core/stock-arcade-bleach-ordinary-round-role.mjs");
 const p=actorProfiles[0],role=roles.readStockArcadeBleachOrdinaryRoundSource("yin");
 assert(role,"R7 signed source profile required");
 assert.deepEqual([role.index,role.map,role.assist],[p.index,p.map,p.assist]);
 assert.deepEqual(role.k1,{frames:p.frames,vo:{id:"k1",power:p.power,hitType:p.type,hitx:p.hitx,hity:0,hurtTime:300,hurtType:0,isBreakDef:false}});
 assert.deepEqual(role.motion.neutral,p.neutral);assert.deepEqual(role.motion.dash,p.dash);assert.equal(role.motion.symbol,p.symbol);
 assert.deepEqual(role.death.hurtShape,p.hurtShapes);assert.deepEqual([role.death.bounce,role.death.bounceShape,role.death.down,role.death.downShape],[...p.bounce,...p.down]);
 assert.deepEqual([role.winner.start,role.winner.stop,role.winner.sound],p.win.slice(0,3));
 const catalog=await m.decodeOriginalArcadeMission(await readFile(new URL("stock-arcade/mission.json",assets)));
 let raw=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>0);
 for(let i=1;i<=6;i++)raw=m.advanceStockArcadeStage(m.noteStockArcadeResult(raw,{winner:1}),{},()=>i===6?.5:0);
 for(const v of [raw,{...raw},null]){
  assert.equal(roles.isStockArcadeYinSeventhStage(v),false);
  assert.equal(roles.readStockArcadeBleachOrdinaryRoundRole({mission:v,entry:{id:"yin"},resources:{mode:20,mission:v},receipts:[]}),null);
 }
});

test("R7 ordinary source qualification matches Type2 in both directions, rejects upper floor and copied/live-ineligible hybrids",async()=>{
 const R=await import("../core/stock-arcade-bleach-ordinary-round-role.mjs");
 const {readStockArcadeSeventhIntroIdleFrame}=await import("../core/stock-first-round-intro.mjs");
 assert.equal(readStockArcadeSeventhIntroIdleFrame("yin"),1073);assert.equal(readStockArcadeSeventhIntroIdleFrame("ulquiorra"),null);
 const {readStockFirstJHitVO}=await import("../core/stock-first-j.mjs");
 const role=R.readStockArcadeBleachOrdinaryRoundSource("yin"),stage=(await json("jingyantin/stage.json")).geometry;
 const base={actionState:0,pose:"idle",active:"move",actionLabel:"站立",frame:1,cachedBodyFrame:1,y:570,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,attackRate:1,canBeHit:true,hitGap:0,hp:20};
 const p1={...base,id:"naruto",slot:"p1",actorSymbol:737,heavy:3,x:450,facing:1},p2={...base,id:"yin",slot:"p2",actorSymbol:435,heavy:2,x:480,facing:-1};
 for(const seat of [1,2]){
  const vo=seat===1?readStockFirstJHitVO("naruto"):role.k1.vo,frame=seat===1?132:153,a={...(seat===1?p1:p2),hp:500,frame,cachedBodyFrame:frame,actionState:10,actionLabel:"砍1",active:seat===1?"attack":"candidate-j"},b=seat===1?p2:p1;
  const hit={attacker:seat===1?"naruto":"p2",target:seat===1?"yin":"p1",frame,hitVO:vo,power:vo.power,pushX:vo.hitx*a.facing,hitType:vo.hitType,hurtVelocity:{x:vo.hitx*a.facing,y:0},hpBefore:20,hpAfter:0,hitRect:{x:450,y:500,width:20,height:20}};
  const req={role,mode:20,stage,attacker:a,victim:b,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
  assert.deepEqual(R.qualifyStockArcadeBleachOrdinaryGroundK1(req),{seat,pushX:vo.hitx*a.facing});
  for(const bad of [{...req,role:{...role}},{...req,stage:{...stage,id:"shuangji"}},{...req,attacker:{...a,actorSymbol:373}},
    {...req,victim:{...b,isTouchSide:true}},{...req,victim:{...b,y:443.2,isTouchBottom:false}},{...req,simultaneous:true},
    {...req,isTimerOver:true},{...req,hit:{...hit,hitVO:{...vo,hitType:1}}}])assert.equal(R.qualifyStockArcadeBleachOrdinaryGroundK1(bad),null);
 }
});

test("R8 production source role uses actual Aizen Type1 K1 and original KO shape; data/copies never enroll a live R8",async()=>{
 const roles=await import("../core/stock-arcade-bleach-ordinary-round-role.mjs");
 const p=actorProfiles[1],role=roles.readStockArcadeBleachOrdinaryRoundSource("aizen");
 assert(role,"R8 signed source profile required");
 assert.deepEqual([role.index,role.map,role.assist],[p.index,p.map,p.assist]);
 assert.deepEqual(role.k1,{frames:p.frames,vo:{id:"k1",power:p.power,hitType:p.type,hitx:p.hitx,hity:0,hurtTime:300,hurtType:0,isBreakDef:false}});
 assert.deepEqual(role.motion.neutral,p.neutral);assert.deepEqual(role.motion.dash,p.dash);assert.equal(role.motion.symbol,p.symbol);
 assert.deepEqual(role.death.hurtShape,p.hurtShapes);assert.deepEqual([role.death.bounce,role.death.bounceShape,role.death.down,role.death.downShape],[...p.bounce,...p.down]);
 assert.deepEqual([role.winner.start,role.winner.stop,role.winner.sound],p.win.slice(0,3));
 const catalog=await m.decodeOriginalArcadeMission(await readFile(new URL("stock-arcade/mission.json",assets)));
 let raw=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>0);
 for(let i=1;i<=7;i++)raw=m.advanceStockArcadeStage(m.noteStockArcadeResult(raw,{winner:1}),{},()=>0);
 for(const v of [raw,{...raw},null]){
  assert.equal(roles.isStockArcadeAizenEighthStage(v),false);
  assert.equal(roles.readStockArcadeBleachOrdinaryRoundRole({mission:v,entry:{id:"aizen"},resources:{mode:20,mission:v},receipts:[]}),null);
 }
});

test("R8 ordinary source qualification matches Type1 in both directions, rejects upper floor and copied/live-ineligible hybrids",async()=>{
 const R=await import("../core/stock-arcade-bleach-ordinary-round-role.mjs");
 const {readStockFirstJHitVO}=await import("../core/stock-first-j.mjs");
 const role=R.readStockArcadeBleachOrdinaryRoundSource("aizen"),stage=(await json("shuangji/stage.json")).geometry;
 const base={actionState:0,pose:"idle",active:"move",actionLabel:"站立",frame:1,cachedBodyFrame:1,y:572,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,attackRate:1,canBeHit:true,hitGap:0,hp:20};
 const p1={...base,id:"naruto",slot:"p1",actorSymbol:737,heavy:3,x:450,facing:1},p2={...base,id:"aizen",slot:"p2",actorSymbol:638,heavy:3,x:480,facing:-1};
 for(const seat of [1,2]){
  const vo=seat===1?readStockFirstJHitVO("naruto"):role.k1.vo,frame=seat===1?132:180,a={...(seat===1?p1:p2),hp:500,frame,cachedBodyFrame:frame,actionState:10,actionLabel:"砍1",active:seat===1?"attack":"candidate-j"},b=seat===1?p2:p1;
  const hit={attacker:seat===1?"naruto":"p2",target:seat===1?"aizen":"p1",frame,hitVO:vo,power:vo.power,pushX:vo.hitx*a.facing,hitType:vo.hitType,hurtVelocity:{x:vo.hitx*a.facing,y:0},hpBefore:20,hpAfter:0,hitRect:{x:450,y:500,width:20,height:20}};
  const req={role,mode:20,stage,attacker:a,victim:b,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
  assert.deepEqual(R.qualifyStockArcadeBleachOrdinaryGroundK1(req),{seat,pushX:vo.hitx*a.facing});
  for(const bad of [{...req,role:{...role}},{...req,stage:{...stage,id:"jingyantin"}},{...req,attacker:{...a,actorSymbol:373}},
    {...req,victim:{...b,isTouchSide:true}},{...req,victim:{...b,y:443.2,isTouchBottom:false}},{...req,simultaneous:true},
    {...req,isTimerOver:true},{...req,hit:{...hit,hitVO:{...vo,hitType:vo.hitType===1?2:1}}}])assert.equal(R.qualifyStockArcadeBleachOrdinaryGroundK1(bad),null);
 }
});
