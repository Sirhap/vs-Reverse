// Source-level signed contact and core result contract. This is not a UI
// test: the separate native browser fixture drives actual charge and wall.
import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import {setTimeout as delay} from "node:timers/promises";
// The six-resource loader enforces same-origin HTTP. Node's synchronous
// loader supplies the exact local module bytes at HTTP module URLs; no network.
// Original PNG/PCM decode and signature checks use local authorized bytes.
// Rendering and sounds are not played here; the actual browser fixture checks them.
import {registerHooks} from "node:module";
import {readFileSync} from "node:fs";
const root=new URL("../",import.meta.url),origin="http://bvn-source.test",assets=new URL("/assets/",origin);
const hooks=registerHooks({
 resolve(specifier,context,next){
   if(specifier.startsWith(origin+"/core/")||context.parentURL?.startsWith(origin+"/core/")&&specifier.startsWith("./")){
     const url=new URL(specifier,context.parentURL??origin);assert(url.href.startsWith(origin+"/core/"));return {url:url.href,shortCircuit:true};
   }
   return next(specifier,context);
 },
 load(url,context,next){if(url.startsWith(origin+"/core/"))return {format:"module",source:readFileSync(new URL(url.slice(origin.length+1),root)),shortCircuit:true};return next(url,context);}
});
const {decodeOriginalArcadeMission,createStockSingleArcade}=await import(origin+"/core/stock-arcade-mission.mjs");
const {loadOriginalLoadingCatalog}=await import(origin+"/core/original-loading-catalog.mjs");
const {createStockInitialLoading,updateStockInitialLoading}=await import(origin+"/core/stock-initial-loading-state.mjs");
const {createStockLoadingFighterExecutor}=await import(origin+"/core/stock-loading-fighter-executor.mjs");
const {loadOriginalArcadeCandidateEntry}=await import(origin+"/core/original-arcade-candidate-entry.mjs");
const {loadOriginalArcadeIchigoPacks}=await import(origin+"/core/original-arcade-ground-u.mjs");
const {loadOriginalMode21KonPacks}=await import(origin+"/core/original-mode21-kon-resources.mjs");
const {loadArcadeEnemySaiResources}=await import(origin+"/core/original-training-sai-resources.mjs");
const {loadOriginalMode40MuyecunPack}=await import(origin+"/core/original-mode40-muyecun-resources.mjs");
const {loadOriginalFightBgmTrack}=await import(origin+"/core/original-stock-fight-bgm.mjs");
const {loadOriginalNarutoJ1Fx}=await import(origin+"/core/original-naruto-j1-fx.mjs");
const {createArcadeSakuraBisha,ownsArcadeSakuraBishaFatal,ownsArcadeSakuraBishaVictim,stepArcadeSakuraBishaVictim}=await import(origin+"/core/stock-arcade-sakura-bisha-host.mjs");
const {readIchigoNarutoJ1TargetBody}=await import(origin+"/core/stock-naruto-j.mjs");
const {stockSecondJWorldRect}=await import(origin+"/core/stock-second-j.mjs");
const {createStockSeriesResult,openStockSeriesRound,settleStockNormalJKoResult}=await import(origin+"/core/stock-series-result.mjs");
test.after(()=>hooks.deregister());
async function withSignedResources(callback){
 const keep=new Map(["location","fetch","createImageBitmap","OfflineAudioContext","AudioBuffer","Path2D","OffscreenCanvas"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 let executor,resources;
 try{
   globalThis.location={origin:assets.origin,href:new URL("../index.html",assets).href};
   globalThis.fetch=async url=>{const u=new URL(url,assets);assert(u.href.startsWith(assets.href));const b=await readFile(new URL(u.pathname.slice(1),root)),r=new Response(b,{headers:{"content-type":u.pathname.endsWith("json")?"application/json":u.pathname.endsWith("png")?"image/png":u.pathname.endsWith("mp3")?"audio/mpeg":"audio/wav"}});Object.defineProperty(r,"url",{value:u.href});return r;};
   globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),bytes:p,close(){}};};
   globalThis.OffscreenCanvas=class{constructor(width,height){this.width=width;this.height=height;}getContext(){let image;return {createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},drawImage(v){image=v;},getImageData(){const decoded=spawnSync("ffmpeg",["-v","error","-i","pipe:0","-f","rawvideo","-pix_fmt","rgba","pipe:1"],{input:image.bytes,maxBuffer:8*1024*1024});assert.equal(decoded.status,0);assert.equal(decoded.stdout.length,image.width*image.height*4);return {data:new Uint8ClampedArray(decoded.stdout)};},putImageData(){}};}};
   globalThis.Path2D=class{constructor(path){this.path=path;}};
   globalThis.AudioBuffer=class{constructor({numberOfChannels,length,sampleRate}){this.numberOfChannels=numberOfChannels;this.length=length;this.sampleRate=sampleRate;this.tracks=Array.from({length:numberOfChannels},()=>new Float32Array(length));}getChannelData(i){return this.tracks[i];}copyToChannel(values,i){this.tracks[i].set(values);}};
   globalThis.OfflineAudioContext=class{
    constructor(channels,_length,rate){this.rate=rate;this.channels=channels;}
    createBuffer(numberOfChannels,length,sampleRate){return new AudioBuffer({numberOfChannels,length,sampleRate});}
    async decodeAudioData(raw){const b=Buffer.from(raw);
      if(b.toString("ascii",0,4)!=="RIFF"){const r=spawnSync("ffmpeg",["-v","error","-i","pipe:0","-f","s16le","-acodec","pcm_s16le","-ar",String(this.rate),"-ac",String(this.channels),"pipe:1"],{input:b,maxBuffer:8*1024*1024});assert.equal(r.status,0);const n=r.stdout.length/(2*this.channels),out=this.createBuffer(this.channels,n,this.rate);for(let c=0;c<this.channels;c++)for(let i=0;i<n;i++)out.getChannelData(c)[i]=r.stdout.readInt16LE(2*(i*this.channels+c))/32768;return out;}
      const ch=b.readUInt16LE(22),n=b.readUInt32LE(40)/(2*ch),r=this.createBuffer(ch,n,b.readUInt32LE(24));
      for(let c=0;c<ch;c++)for(let i=0;i<n;i++)r.getChannelData(c)[i]=b.readInt16LE(44+2*(i*ch+c))/32768;
      return r;
    }
   };
   const source=await decodeOriginalArcadeMission(await readFile(new URL("assets/stock-arcade/mission.json",root))),mission=createStockSingleArcade(source,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1},()=>.5);
   const catalog=await loadOriginalLoadingCatalog();assert(catalog);
   let now=0,boundary;
   let loading=createStockInitialLoading({fighters:["ichigo","sakura"],assists:["kon","sai"],mapId:"muyecun",fighterModel:catalog.fighterModel,mapModel:catalog.mapModel},{now,mode:20});
   function update(cb){loading=updateStockInitialLoading(loading,{now,callback:cb});for(const e of loading.events)if(e.type==="load-job")assert(executor.dispatch(e));}
   executor=createStockLoadingFighterExecutor({mode:20,mission,loadFighterPacks:async j=>j.seat===1?loadOriginalArcadeIchigoPacks(j):{candidate:await loadOriginalArcadeCandidateEntry({...j,includeReactions:true,combat:true,arcadeGuard:true})},
      loadKonPacks:loadOriginalMode21KonPacks,loadSaiPacks:loadArcadeEnemySaiResources,loadMapPack:loadOriginalMode40MuyecunPack,loadBgmTrack:loadOriginalFightBgmTrack,onCallback:update,onBoundary:b=>{boundary=b;}});
   now=1000;update(null);
   for(let i=0;i<1000&&loading.phase==="loading"&&!boundary;i++)await delay(10);
   assert.equal(loading.phase,"panel-in",JSON.stringify({phase:loading.phase,error:loading.error,boundary}));
   now+=3001;update(null);resources=executor.takeReady(loading);assert(resources);
   const effect2=await loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"});assert(effect2?.audio?.hit);
   await callback({mission,resources,receipts:executor.snapshot().receipts,effect2,source});
 }finally{executor?.dispose();if(resources)for(const p of [resources.p1,resources.p2,resources.kon])for(const v of Object.values(p??{}))v?.dispose?.();resources?.map?.dispose?.();for(const [k,d] of keep)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}
test("actual signed Sakura Type5 fatal receipt reaches series core exactly once, wrong mission or copied receipt rejected",async()=>withSignedResources(({mission,resources,receipts,effect2,source})=>{
 const {stage}=resources.map,e=resources.p2.candidate,host=createArcadeSakuraBisha({resources,receipts,effect2,play:()=>{},playVoice:()=>{},rng:()=>.5});assert(host);
 const actor=(id,x,slot,face,hp,qi)=>({id,actorSymbol:id==="ichigo"?642:629,slot,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:slot==="p1",isAllowBeHit:true,active:"move",pose:"idle",actionState:0,frame:1,cachedBodyFrame:1,hitGap:0,x,y:570,facing:face,hp,qi,hpMax:1000,energy:100,energyMax:100,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,isFighter:true,defenseRate:1,flatDefense:0,steel:false,defending:false,hurtOverride:false});
 let a=actor("sakura",43.1,"p2",-1,1000,102),v=actor("ichigo",10,"p1",1,280,57.6),outerTick=0;
 const tick=()=>({animation:true,camera:{zoom:1,targetRect:{x:0,y:0,width:800,height:600}},stage,mode:20,arcadeMission:mission,actionEnabled:true,outerTick:++outerTick});
 a=host.enter(a,v,{action:"bisha"},tick(),a.x);assert(a);
 const contactRows=[];let fatal;
 for(let i=0;i<150&&!fatal;i++){
   const t=tick();
   if(ownsArcadeSakuraBishaVictim(v,mission))v=stepArcadeSakuraBishaVictim(v,t,mission);
   const body=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);
   a=host.step(a,v,t,a.x,body);
   assert(a);
   const b=body&&{x:body.left,y:body.top,width:body.right-body.left,height:body.bottom-body.top};
   const c=host.contact(a,v,b,t,{round:1});
   if(c){assert(!c.boundary,c.boundary);contactRows.push(c.hit);v=c.p1;a=c.p2;fatal=c.ko;}
 }
 assert.deepEqual(contactRows.map(h=>[h.id,h.frame,h.hpAfter]),[["bs1",604,250],["bs1",608,220],["bs1",612,190],["bs",616,0]]);
 assert(ownsArcadeSakuraBishaFatal(fatal,mission,e));assert(!ownsArcadeSakuraBishaFatal({...fatal},mission,e));
 const ready=openStockSeriesRound(createStockSeriesResult({mode:20,mission,candidateEntry:e})).state;
 assert.equal(settleStockNormalJKoResult(ready,{...fatal}).state,ready);
 const other=createStockSingleArcade(source,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1},()=>.5);
 const otherReady=openStockSeriesRound(createStockSeriesResult({mode:20,mission:other,candidateEntry:e})).state;
 assert.equal(settleStockNormalJKoResult(otherReady,fatal).state,otherReady);
 const result=settleStockNormalJKoResult(ready,fatal);
 assert.deepEqual(result.state.result,{cause:"ko",winner:2,loser:1,draw:false});
 assert.equal(result.state.p2Wins,1);assert.equal(result.state.p1Wins,0);assert.equal(result.state.allowLoseHP,false);
 assert.equal(settleStockNormalJKoResult(result.state,fatal).state,result.state);
}));


// Original TIME OVER occurs before actor rendering, with current HP already
// leased by the clock. This source integration test uses the signed first-stage
// loading receipt and bdmn, not a browser entry or fabricated hit receipt.
test("Sakura ordinary grounded wall pursuit completes its old movement on TIME OVER",async()=>withSignedResources(async({mission,resources,receipts})=>{
 const {canFinishArcadeCandidateTimeout}=await import(origin+"/core/stock-arcade-candidate-ground.mjs");
 const {createBattleClock,ownsBattleTimeout}=await import(origin+"/core/battle-clock.mjs");
 const {stepLocalDuel}=await import(origin+"/core/local-duel-state.mjs");
 const {createBattleCamera}=await import(origin+"/core/game-camera.mjs");
 const {resolveStagePosition}=await import(origin+"/core/xianshi-stage.mjs");
 const {advanceStockWalkPosition,stepStockWalk}=await import(origin+"/core/stock-walk.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const stage=resources.map.stage,e=resources.p2.candidate;
 const body=a=>{
   if(a.cachedBodyFrame!==a.frame)return null;
   if(a.id==="sakura")return e.movement.body(a);
   const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(a.frame),a);
   return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};
 };
 const actor=(id,x,slot,facing,wall=false)=>({id,actorSymbol:id==="ichigo"?642:629,slot,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:wall,isAllowBeHit:true,active:"move",pose:slot==="p1"?"walk":"idle",actionLabel:slot==="p1"?"走":"站立",actionState:0,frame:slot==="p1"?20:1,cachedBodyFrame:slot==="p1"?20:1,child:slot==="p1"?0:7,hitGap:0,x,y:570,facing,hp:slot==="p1"?280:1000,hpMax:1000,vecX:slot==="p1"?6*facing:0,vecY:0,vec2X:0,vec2Y:0,isFighter:true,idleFacingTicks:0,isCross:false});
 const states=(face,separation=21.3)=>{
   const wall=face===1?stage.right-10:stage.left+10;
   const p1=actor("ichigo",wall-face*separation,"p1",face),p2=actor("sakura",wall,"p2",-face,true);
   const clock=createBattleClock({fightTime:1});
   for(let i=0;i<61;i++)assert.equal(clock.tick({p1Hp:280,p2Hp:1000}).timeOver,null);
   return {mode:20,arcadeMission:mission,phase:"battle",tick:61,outerTick:61,p1,p2,stage,camera:createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom}),clock,freeze:0,result:null};
 };
 const options={body,resources,receipts};
 const admits=s=>canFinishArcadeCandidateTimeout(s,options);
 for(const face of [1,-1])for(const separation of [21.3,19.3]){
   const s=states(face,separation),seen=[];
   assert(admits(s),"signed old walk into actual Sakura idle wall");
   const world={
     continueOrdinaryTimeout:admits,
     stepActor(a,b,k,t){
       assert.equal(t.actionEnabled,false);assert(!k.left&&!k.right&&!k.attack&&!k.jump);
       const fixed=resolveStagePosition(a,{stage,camera:{zoom:t.camera.zoom,autoZoomMin:1,screenRect:t.camera.targetRect}});
       const v=stepStockWalk(advanceStockWalkPosition(fixed),{...k,animate:t.animation,targetX:b.x});
       seen.push(a.slot);return {...v,cachedBodyFrame:t.animation?v.frame:a.cachedBodyFrame,child:a.pose==="walk"?3:a.child};
     },
     pushBodies(a,b){seen.push("body");const prop=v=>({...v,fighterId:v.id,body:body(v),destroyed:false,heavy:v.id==="ichigo"?3:2,speedPlus:.5});const p=resolveStockVillageBodyPush(prop(a),prop(b),{renderHit:true,gameSpeedPlus:.5},e);assert.equal(!!p,separation===19.3,"original <=2px branch stays put; >2px pushes only the off-wall fighter");return p?{p1:{...a,x:p.xA},p2:{...b,x:p.xB}}:{p1:a,p2:b};},
     resolveContacts(){assert.fail("ordinary TIME locks hits");},beforeContacts(){assert.fail("ordinary TIME locks extra contacts");},
     stepGroundProjectiles(){assert.fail("ordinary TIME locks projectiles");},stepBishaProjectiles(){assert.fail("ordinary TIME locks supers");}
   };
   const n=stepLocalDuel(s,[{right:true,left:true,attack:true,jump:true},{attack:true}],world);
   assert.deepEqual(seen,["p1","p2","body"]);
   assert.equal(n.phase,"time-over");assert.equal(n.ordinaryTimeoutWorld,true);assert(ownsBattleTimeout(s.clock,n.result));
   assert.deepEqual(n.result.outcome,{winner:2,loser:1,draw:false});assert.deepEqual([n.p1.hp,n.p2.hp],[280,1000]);
   assert.deepEqual([n.p1.frame,n.p2.frame,n.p1.vecX,n.p2.vecX],[1,1,0,0]);
   assert.equal(n.p1.renderX,s.p1.x+3*face);assert.equal(n.p1.x,n.p1.renderX-(separation===19.3?1.25*face:0));assert.equal(n.p2.x,s.p2.x);
 }
 const s=states(1),a=s.p1,b=s.p2;
 for(const bad of [
   {...s,mode:21},{...s,arcadeMission:{...mission}},{...s,stage:{...stage}},
   {...s,p1:{...a,actionState:21}},{...s,p1:{...a,vec2X:1}},{...s,p1:{...a,vec2Y:1}},{...s,p1:{...a,isCross:true}},
   {...s,p1:{...a,vecX:-6,facing:-1}},{...s,p1:{...a,vecX:0}},{...s,p1:{...a,cachedBodyFrame:null}},
   {...s,p2:{...b,isTouchSide:false}},{...s,p2:{...b,x:b.x-5}},{...s,p2:{...b,pose:"walk",frame:20,cachedBodyFrame:20,child:0,vecX:-6}},
   {...s,p2:{...b,id:"sasuke",actorSymbol:548}},{...s,p2:{...b,hurt:{}}},{...s,p2:{...b,inAir:true}},{...s,p2:{...b,vecY:-1}},
 ])assert.equal(admits(bad),false);
 assert.equal(canFinishArcadeCandidateTimeout(s,{...options,receipts:[...receipts].reverse()}),false);
 assert.equal(canFinishArcadeCandidateTimeout(s,{...options,pending:true}),false);
 // Preserve the old off-wall clear walking path independently of the new rule.
 assert(admits({...s,p1:{...a,x:300},p2:{...b,x:600,isTouchSide:false}}));
}));
