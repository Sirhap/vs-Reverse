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
async function withSignedResources(callback,candidate="sakura"){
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
   const source=await decodeOriginalArcadeMission(await readFile(new URL("assets/stock-arcade/mission.json",root))),mission=createStockSingleArcade(source,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1},()=>candidate==="sakura"?.5:.9);
   const catalog=await loadOriginalLoadingCatalog();assert(catalog);
   let now=0,boundary;
   let loading=createStockInitialLoading({fighters:["ichigo",candidate],assists:["kon","sai"],mapId:"muyecun",fighterModel:catalog.fighterModel,mapModel:catalog.mapModel},{now,mode:20});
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



// Genuine original T1534 F608 fatal: same cast already paid F604 light,
// warm #642 F781 ground right wall, both face +1. This is signed component
// geometry, not a browser replay or direct construction of a KO.
test("same signed Sakura bs1 second window F608 issues ordinary hurt death and one KO at the right wall",async()=>withSignedResources(async({mission,resources,receipts,effect2,source})=>{
 const {stage}=resources.map,e=resources.p2.candidate;
 const {createLocalKoRuntime}=await import(origin+"/core/local-duel-ko-runtime.mjs");
 const {loadOriginalGroundKoFx}=await import(origin+"/core/original-ground-ko-fx.mjs");
 const {loadOriginalGroundKoArt}=await import(origin+"/core/original-ground-ko-art.mjs");
 const [fx,cardArt]=await Promise.all([loadOriginalGroundKoFx(),loadOriginalGroundKoArt()]);assert(fx&&cardArt);
 for(const facing of [1,-1]){
 const cues=[],host=createArcadeSakuraBisha({resources,receipts,effect2,play:v=>cues.push(v),playVoice:()=>assert.fail("No live fly voice"),rng:()=>.5});assert(host);
 const actor=(id,x,slot,hp,qi)=>({id,actorSymbol:id==="ichigo"?642:629,slot,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:slot==="p1",isAllowBeHit:true,active:"move",pose:"idle",actionState:0,frame:1,cachedBodyFrame:1,hitGap:0,x,y:570,facing:1,hp,qi,hpMax:500,energy:100,energyMax:100,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,isFighter:true,defenseRate:1,flatDefense:0,steel:false,defending:false,hurtOverride:false});
 let a={...actor("sakura",facing===1?956.9:43.1,"p2",18,136.4),facing},v=actor("ichigo",facing===1?990:10,"p1",40,68),outerTick=0;
 const tick=()=>({animation:true,camera:{zoom:1,targetRect:{x:0,y:0,width:800,height:600}},stage,mode:20,arcadeMission:mission,actionEnabled:true,outerTick:++outerTick});
 const bodyFor=a=>{const b=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(a.frame),a);return b&&{x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top};};
 a=host.enter(a,v,{action:"bisha"},tick(),a.x);assert(a);
 const rows=[];let fatal,prefatal;
 for(let i=0;i<150&&!fatal;i++){
   const t=tick();if(ownsArcadeSakuraBishaVictim(v,mission))v=stepArcadeSakuraBishaVictim(v,t,mission);
   const body=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);
   a=host.step(a,v,t,a.x,body);assert(a);
   const b=bodyFor(v);
   if(a.frame===608&&v.hp===10&&v.hitGap===0){
     prefatal=v;
     for(const bad of [{...v,sakuraBishaVictim:{}},{...v,isTouchSide:false},{...v,allowLoseHP:false},{...v,steel:true},{...v,defending:true}]){
       assert(host.contact(a,bad,b,t,{round:1})?.boundary);
     }
     assert(host.contact(a,v,b,{...t,timeoutHpLocked:true},{round:1})?.boundary);
     assert(host.contact(a,v,b,t,{competing:true,round:1})?.boundary);
     assert(host.contact(a,v,b,{...t,actionEnabled:false},{round:1})?.boundary);
     assert(host.contact(a,v,b,t)?.boundary);
     assert.equal(host.contact(a,v,{x:-1000,y:0,width:1,height:1},t,{round:1}),null);
   }
   const c=host.contact(a,v,b,t,{round:1});
   if(c){assert(!c.boundary,c.boundary);rows.push(c.hit);v=c.p1;a=c.p2;fatal=c.ko;}
 }
 assert.deepEqual(rows.map(h=>[h.id,h.frame,h.hpAfter]),[["bs1",604,10],["bs1",608,0]]);
 assert(ownsArcadeSakuraBishaFatal(fatal,mission,e));assert(!ownsArcadeSakuraBishaFatal({...fatal},mission,e));
 assert.equal(fatal.actor.actionState,21);assert.equal(fatal.actor.frame,777);assert.equal(fatal.actor.facing,1);
 assert(Math.abs(fatal.actor.qi-72.8)<1e-9);assert(Math.abs(a.qi-36.4)<1e-9);assert.equal(fatal.actor.currentHurtDamage,60);
 assert.deepEqual([Math.abs(fatal.actor.vecX),fatal.actor.vecY,fatal.actor.hitGap],[0,0,4]);assert.equal(fatal.actor.allowLoseHP,false);
 assert.equal(cues.filter(c=>c===effect2.audio.hit).length,2,"Type4 original sound exactly twice");
 assert(prefatal);assert.equal(host.contact(a,prefatal,bodyFor(prefatal),tick(),{round:1}),null,"fatal cast cannot issue a second KO");
 const ready=openStockSeriesRound(createStockSeriesResult({mode:20,mission,candidateEntry:e})).state;
 assert.equal(settleStockNormalJKoResult(ready,{...fatal}).state,ready);
 const result=settleStockNormalJKoResult(ready,fatal);
 assert.deepEqual(result.state.result,{cause:"ko",winner:2,loser:1,draw:false});
 assert.equal(result.state.p2Wins,1);assert.equal(result.state.p1Wins,0);assert.equal(result.state.allowLoseHP,false);
 assert.equal(settleStockNormalJKoResult(result.state,fatal).state,result.state);
 const ids=[],delays=[],probes=[],locked=[],lockedFreeze=[],camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}},media=resources.p1.arcadeGroundU;
 const rt=createLocalKoRuntime({fx,cardArt,candidateEntry:e,enhancedBackground:e.arcadeSakuraBishaBackground,
   audio:{play:id=>ids.push(id)},playCandidateBuffer:()=>{},random:()=>.5,schedule:(cb,ms)=>delays.push({cb,ms}),
   arcadeGetsuga:{contactMedia:{readImpact:media.readImpact,readFloor:(kind,age)=>media.readFloor(kind==="normal-floor"?543:261,age)},audio:{play:id=>ids.push(id)}},
   advanceCandidateWinner(w,l,t0){return w.frame===1?w:host.step(w,l,t0,w.x,null);},
   afterSakuraBishaKoRender(w,d,tick){
     if(host.lockedContactBoundary(w,d,d.actor,bodyFor(d.actor))){
       probes.push([w.frame,d.actor.frame,d.actor.hp]);
       const body=bodyFor(d.actor),t={tick,round:1};
       assert.equal(host.lockedContact(w,{...d},d.actor,body,t),null);
       for(const victim of [{...d.actor,hp:1},{...d.actor,allowLoseHP:true},{...d.actor,zhao3Victim:{}},{...d.actor,hitGap:1},{...d.actor,cachedBodyFrame:null}])
         assert(!host.lockedContact(w,d,victim,body,t)?.death);
       for(const victim of [{...d.actor,isTouchSide:false},{...d.actor,actorSymbol:548},{...d.actor,facing:-d.actor.facing},{...d.actor,steel:true}])
         assert.equal(host.lockedContact(w,d,victim,body,t)?.boundary,"sakura-bisha-locked-contact-boundary");
       assert.equal(host.lockedContact(w,d,d.actor,body,{tick,round:2})?.boundary,"sakura-bisha-locked-contact-boundary");
       assert.equal(host.lockedContact(w,d,d.actor,{x:-1000,y:0,width:1,height:1},t),null);
       const c=host.lockedContact?.(w,d,d.actor,body,t);
       assert(c?.death,"authentic already-dead window must be resolved, not a source stop");
       assert.equal(host.lockedContact(w,d,d.actor,body,{tick:tick+1,round:1})?.boundary,"sakura-bisha-locked-contact-boundary");
       assert(ownsArcadeSakuraBishaFatal(c.death,mission,e));assert.equal(c.death.result,d.result);assert.equal(c.death.hit,d.hit);
       assert.equal(c.death.actor.hp,0);assert.equal(c.death.actor.alive,false);assert.equal(c.death.actor.allowLoseHP,false);
       locked.push(c.hit);lockedFreeze.push(c.freeze);return c;
     }
   }});
 let battle={phase:"ko-result",mode:20,ko:fatal,stage,arcadeMission:mission,p1:v,p2:a,contacts:[fatal.hit],outerTick:outerTick+1,tick:100,freeze:3,camera};
 rt.begin(battle,{animation:true});rt.begin(battle,{animation:true});
 assert.deepEqual(ids,[2218]);assert.deepEqual(delays.map(v=>v.ms),[500]);
 assert.deepEqual(rt.witness().announcer,{soundId:2217,status:"unavailable",scheduled:false});
 assert.deepEqual(rt.witness().fatalFx.effects.map(e=>e.source),[217],"not Type5");
 const draws=[];assert(rt.backgroundVisible()&&rt.drawBack({drawImage(...args){draws.push(args.slice(1));}}));
 assert.deepEqual(draws[0],[0,0,800,600,0,0,800,600]);
 const advance=animation=>{battle={...battle,outerTick:battle.outerTick+1};const n=rt.advance(battle,{animation},camera);battle=n.state;return n;};
 for(let i=0;i<30;i++){assert.equal(advance(i%2===1).worldRan,false);assert.equal(battle.p2.frame,608);}
 delays[0].cb();assert.equal(rt.witness().announcer.scheduled,true);assert(!ids.includes(2216)&&!ids.includes(2217));
 let resumed=false;
 for(let i=0;i<700&&(battle.p1.actionState!==30||battle.p2.frame!==1);i++){
   const n=advance(i%2===1);if(n.cardCompleted)resumed=true;if(!resumed)assert.equal(battle.p2.frame,608);
 }
 assert(resumed);assert.deepEqual(probes,[[612,781,0],[616,781,0]]);
 assert.deepEqual(locked.map(h=>[h.id,h.frame,h.kind,h.hpLocked,h.hpBefore,h.hpAfter]),[["bs1",612,"hit",true,0,0],["bs",616,"hit",true,0,0]]);
 assert.deepEqual(lockedFreeze,[3,24]);
 assert.deepEqual(locked.map(h=>[Math.abs(h.hurtVelocity.x),h.hurtVelocity.y,Math.abs(h.recoil)]),[[0,0,0],[10,-10,14]]);
 assert.equal(locked[1].hurtVelocity.x,10*facing);assert.equal(locked[1].recoil,-14*facing);assert(Math.abs(locked[1].recoilDamping-.9)<1e-9);
 assert.equal(battle.p1.hp,0);assert.equal(battle.p1.actionState,30);assert.equal(battle.p1.frame,814);assert.equal(battle.p2.frame,1);
 assert(Math.abs(battle.p1.qi-(72.8+2.4+16))<1e-9);assert(Math.abs(battle.p2.qi-36.4)<1e-9);
 assert.deepEqual(ids,[2218,4,6,16,22]);assert.equal(cues.filter(c=>c===effect2.audio.hit).length,3);
 assert.equal(battle.p1.currentHurtDamage,290);
 assert(!ids.includes(2216)&&!ids.includes(2217));
 rt.reset();assert.equal(rt.witness(),null);
 }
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


// Source component test: authentic same strike crosses the original J2
// second wall window and J3, not a browser/AI or injected actual fight.
test("signed Sasuke J2 second-window wall hurt permits exactly one original Type6 J3 rehit",async()=>withSignedResources(async({mission,resources,receipts,source})=>{
 const {openArcadeCandidateStrike,ownsArcadeSasukeJ3Strike}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {beginArcadeCandidateHurt,readArcadeSasukeJ3WallRehit}=await import(origin+"/core/stock-arcade-candidate-hurt.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const stage=resources.map.stage,entry=resources.p2.candidate;
 assert.equal(mission.p2.fighter,"sasuke");
 for(const [facing,priorFrame,retire] of [[-1,198,false],[1,198,false],[-1,192,false],[-1,198,true]]){
   const wall=facing<0?stage.left+10:stage.right-10;
   const actor=(id,x,face,slot,hp)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:face,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:slot==="p1",vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
   const seed=actor("sasuke",wall-facing*20,facing,"p2",420),target=actor("ichigo",wall,-facing,"p1",450);
   const strike=openArcadeCandidateStrike({mission,entry,resources,receipts,seat:2,attacker:seed,input:{attack:true},enabled:true,preempted:false});assert(strike);
   const step=(input={},animationTick=true)=>assert(strike.step({worldRan:true,animationTick,constrainedX:wall-facing*20,input}));
   while(strike.read().frame<172)step();
   step({attack:true},false);while(strike.read().frame<priorFrame)step();
   const owner=()=>({...seed,...strike.read(),pose:strike.read().actionLabel==="砍2"?"j2":"j3",active:"attack",strike,cachedBodyFrame:strike.read().frame});
   const priorOwner=owner(),flags=sampleWall=>({hitEnabled:true,simultaneous:false,earlierContact:false,sampleWall,attackerX:owner().x});
   const prior=strike.contact(target,flags(322));assert(prior);assert.deepEqual([prior.sourceAction,prior.window,prior.wall,prior.hpAfter],["sasuke-j2",priorFrame,true,420]);
   const h=beginArcadeCandidateHurt({resources,receipts,hit:prior,entry,mission,victim:target,attacker:priorOwner,sampleWall:322});assert(h);
   for(let i=0;i<26;i++)h.step({worldRan:true,animation:i%2===1,constrainedX:wall});
   while(strike.read().frame<205)step();
   step({attack:true},false);while(strike.read().frame<230)step();
   const a=owner(),v={...target,...h.read(),pose:"hurt",active:"hurt",actionLabel:"被打",hurt:h};
   assert(ownsArcadeSasukeJ3Strike(strike,mission,230));
   assert.deepEqual([v.frame,v.age,v.hitGap,v.isAllowBeHit,v.hp],[784,13,0,true,420]);
   const hit=strike.contact(v,flags(350));assert(hit);
   assert.deepEqual([hit.sourceAction,hit.frame,hit.wall,hit.power,hit.hpAfter,hit.hitVO.hitType],["sasuke-j3",230,true,80,340,6]);
   const opts={resources,receipts,hit,entry,mission,victim:v,attacker:a,sampleWall:350};
   if(retire)h.retire();
   const recoil=readArcadeSasukeJ3WallRehit(opts);
   if(priorFrame!==198||retire){assert.equal(recoil,null,"authentic wrong J2 window or retired prior cannot authorize wall J3");assert.equal(beginArcadeCandidateHurt(opts),null);h.retire();strike.retire();continue;}
   assert(recoil,"source original same-strike warm second-window J2 hurt should allow J3 wall");
   assert.equal(recoil.x,-8*facing*1.4);assert.equal(recoil.dampingX,.3*.5*6);
   for(const bad of [
      {...opts,hit:{...hit}},{...opts,mission:{...mission}},{...opts,receipts:[...receipts].reverse()},
      {...opts,sampleWall:349},{...opts,attacker:{...a,strike:{...strike}}},{...opts,victim:{...v}},
      {...opts,victim:{...v,hitGap:1}},{...opts,victim:{...v,hurt:{...h}}},{...opts,victim:{...v,isTouchSide:false}},
      {...opts,victim:{...v,inAir:true}},{...opts,victim:{...v,hp:80}},{...opts,victim:{...v,x:wall-facing*7}}
   ])assert.equal(readArcadeSasukeJ3WallRehit(bad),null);
   const renewed=beginArcadeCandidateHurt(opts);assert(renewed);assert.deepEqual([renewed.read().frame,renewed.read().age,renewed.read().hitGap,renewed.read().hp,renewed.read().vecX],[777,0,4,340,8*facing]);
   assert.equal(beginArcadeCandidateHurt(opts),null);assert.equal(readArcadeSasukeJ3WallRehit(opts),null);
   step();assert.equal(strike.contact({...v,hp:340},flags(351)),null);assert.equal(stockHitEffectFreezeFrames(6),24);
   h.retire();renewed.retire();strike.retire();
 }
},"sasuke"));

// True candidate controller receipts and original body physics; the signed
// browser lane independently establishes the real-input first-stage route.
test("same original Sakura first W+J hit authorizes the genuine second airborne wall contact",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const {openArcadeSakuraSpecialStrike,ownsArcadeSakuraSpecialWallHit,beginArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const stage=resources.map.stage,entry=resources.p2.candidate,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const actor=(id,x,face,slot,hp)=>({id,actorSymbol:id==="sakura"?629:642,slot,x,y:570,facing:face,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true});
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 const orient=(d,x)=>d<0?x:1000-x;
 const make=(d,x=73.11666666666666)=>{
   const seed=actor("sakura",orient(d,x),d,"p2",140),strike=openArcadeSakuraSpecialStrike({resources,receipts,mission,entry,attacker:seed,command:{action:"skill2"},enabled:true});
   assert(strike);let owner={...seed,...strike.read(),skill2:strike};
   const advance=animation=>{owner={...owner,...strike.step(owner,t(animation)),cachedBodyFrame:animation?strike.read().frame:owner.cachedBodyFrame};return owner;};
   return {strike,advance,read:()=>owner,replace:v=>{owner=v;}};
 };
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=(v,owner,strike)=>{
   const r=strike.body(),s=strike.read(),a=body(v);
   const b=r&&{x:r.left+owner.x-s.x,y:r.top+owner.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
   const props=(a,b,heavy)=>({...a,body:a.cachedBodyFrame===a.frame?b:null,heavy,fighterId:a.id,destroyed:false,isCross:false,speedPlus:.5});
   const p=resolveStockVillageBodyPush(props(v,a,3),props(owner,b,2),{renderHit:true,gameSpeedPlus:.5},entry);
   return p?{v:{...v,x:p.xA},owner:{...owner,x:p.xB}}:{v,owner};
 };
 for(const d of [-1,1]){
   const h=make(d);for(let i=0;h.read().frame<315;i++)h.advance(i%2===1);
   const target=actor("ichigo",orient(d,37),-d,"p1",180),first=h.strike.contact(target,h.read());assert(first);
   assert.deepEqual([first.window,first.wall,first.power,first.hpAfter],[315,false,30,150]);
   let v=beginArcadeSakuraLift({hit:first,mission,entry,victim:target});assert(v);
   assert.deepEqual([v.vecX,v.vecY,v.suigetsuHurtHold],[6*d,-7,15]);
   for(let i=0;h.read().frame<323;i++){
     const animation=i%2===1;v=stepSuigetsuVictim(v,t(animation));const p=push(v,h.advance(animation),h.strike);v=p.v;h.replace(p.owner);
   }
   assert.equal(h.read().frame,323);assert.deepEqual([v.frame,v.hurtAge,v.hitGap,v.inAir,v.isTouchSide,v.hp],[784,8,0,true,true,150]);
   const second=h.strike.contact(v,h.read());assert(second,"original signed F323 body intersection");
   assert.deepEqual([second.window,second.wall,second.power,second.hpAfter],[323,true,30,120]);
   assert(ownsArcadeSakuraSpecialWallHit(second,mission,entry,v,h.read()),"same authentic first window must authorize second true wall");
   assert.equal(second.recoil,-6*d*1.4);assert.equal(second.recoilDamping,.3*.5*6);
   assert.equal(ownsArcadeSakuraSpecialWallHit({...second},mission,entry,v,h.read()),false);
   assert.equal(ownsArcadeSakuraSpecialWallHit(second,{...mission},entry,v,h.read()),false);
   assert.equal(ownsArcadeSakuraSpecialWallHit(second,mission,entry,{...v},h.read()),false);
   assert.equal(ownsArcadeSakuraSpecialWallHit(second,mission,entry,v,{...h.read(),skill2:{}}),false);
   const other=make(d,57);while(other.read().frame<323)other.advance(true);
   const otherOwner={...other.read(),x:h.read().x,y:h.read().y},otherHit=other.strike.contact(v,otherOwner);
   assert(otherHit,"a different real signed cast can physically overlap the same old lift");
   assert.deepEqual([otherHit.window,otherHit.wall],[323,true]);
   assert.equal(ownsArcadeSakuraSpecialWallHit(otherHit,mission,entry,v,otherOwner),false);
   assert.equal(beginArcadeSakuraLift({hit:otherHit,mission,entry,victim:v}),null);
   other.strike.retire();
   const lift=beginArcadeSakuraLift({hit:second,mission,entry,victim:v});assert(lift);
   assert.deepEqual([lift.hp,lift.frame,lift.hitGap,lift.vecX,lift.vecY,lift.suigetsuHurtHold],[120,777,4,6*d,-4,15]);
   assert.equal(beginArcadeSakuraLift({hit:second,mission,entry,victim:v}),null);
   assert.equal(h.strike.contact({...v,hp:120},h.read()),null);
   assert.equal(stockHitEffectFreezeFrames(second.hitVO.hitType),3);
   const firstWall=make(d,24);while(firstWall.read().frame<315)firstWall.advance(true);
   const wallTarget={...actor("ichigo",orient(d,10),-d,"p1",180),isTouchSide:true};
   const denied=firstWall.strike.contact(wallTarget,firstWall.read());assert(denied,"real first-window wall contact");
   assert.deepEqual([denied.window,denied.wall],[315,true]);
   assert.equal(ownsArcadeSakuraSpecialWallHit(denied,mission,entry,wallTarget,firstWall.read()),false);
   assert.equal(beginArcadeSakuraLift({hit:denied,mission,entry,victim:wallTarget}),null);
   firstWall.strike.retire();h.strike.retire();
 }
}));

// Exact source signed first-stage P2 foothold; actual UI/AI replay is separate.
test("ordinary Sasuke signed Mode20 W+J actor and first light contacts use original source, not a replacement",async()=>withSignedResources(async({resources,receipts,mission,source})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage;
 const {isOriginalSasukeUpJ}=await import(origin+"/core/original-stock-sasuke-up-j.mjs");
 assert(isOriginalSasukeUpJ(entry.arcadeSasukeUpJ),"Mode20 P2 needs its own signed source W+J pack");
 const {openArcadeSasukeUpJStrike,ownsArcadeSasukeUpJ}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {beginArcadeCandidateHurt}=await import(origin+"/core/stock-arcade-candidate-hurt.mjs");
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const seed=(id,x,d,slot,hp=400)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:d,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,qi:0,energy:100});
 const open=(a,opts={})=>openArcadeSasukeUpJStrike({resources,receipts,mission,entry,attacker:a,command:{action:"skill2"},enabled:true,...opts});
 for(const d of [-1,1]){
   const x=d<0?54.195:945.805,a=seed("sasuke",x,d,"p2",340),lane=open(a);assert(lane);assert.equal(lane.read().frame,306);
   assert.equal(open({...a,cachedBodyFrame:null}),null);assert.equal(open({...a,pose:"walk",frame:12,cachedBodyFrame:12,vecX:8*d}),null);
   assert.equal(open({...a,inAir:true}),null);assert.equal(open(a,{enabled:false}),null);assert.equal(open(a,{receipts:[...receipts].reverse()}),null);
   const actor=()=>({...a,...lane.read(),active:"sasuke-up-j",sasukeUpJ:lane,cachedBodyFrame:lane.read().frame});
   const t=animation=>({stage,camera,animation,actionEnabled:true,outerTick:100});
   assert(ownsArcadeSasukeUpJ(actor(),mission));
   assert(!ownsArcadeSasukeUpJ({...actor(),sasukeUpJ:{...lane}},mission));
   assert.equal(sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu:actor(),target:seed("ichigo",a.x+d*29,-d,"p1"),moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.999}).action,"sasuke-up-j-active");
   const motions=[],sounds=[],gains=[],hits=[];
   const hitWindow=new Map([[312,312],[313,312],[320,320],[321,320],[329,329],[330,329],[331,331],[332,331],[341,341],[342,341],[343,341]]);
   while(lane.read().frame<355){
    const old=lane.read(),n=lane.step(actor(),t(true),old.x);assert(n);
    if(n.qiDelta)gains.push([n.frame,n.qiDelta]);if(n.soundIds.length)sounds.push([n.frame,[...n.soundIds]]);
    if([309,319,327,340].includes(n.frame))motions.push([n.frame,n.vecX,n.dampingX]);
    if(!hitWindow.has(n.frame))continue;
    const w=d<0?stage.left+10:stage.right-10,wall=hitWindow.get(n.frame)===312;
    const owner={...actor(),x:wall?w-d*19:500},v={...seed("ichigo",wall?w:500+d*15,-d,"p1"),isTouchSide:wall};
    const hit=lane.contact(v,owner);if(!hits.some(h=>h.window===hitWindow.get(n.frame))){assert(hit,"first marker has real signed intersection F"+n.frame);hits.push(hit);
      if(hit.hitVO.hurtType===0){assert.equal(hit.hpAfter,370);assert.equal(stockHitEffectFreezeFrames(hit.hitVO.hitType),3);if(wall){assert.equal(hit.recoil,-d*1.4);assert.equal(hit.recoilDamping,.3*.5*6);}
       const renewed=beginArcadeCandidateHurt({resources,receipts,mission,entry,victim:v,hit});assert(renewed);assert.deepEqual([renewed.read().hp,renewed.read().frame,renewed.read().vecX,renewed.read().hitGap],[370,777,d,4]);assert.equal(beginArcadeCandidateHurt({resources,receipts,mission,entry,victim:v,hit}),null);renewed.retire();
      }else{assert.equal(hit.power,80);assert.equal(hit.hitVO.hitType,9);assert.equal(stockHitEffectFreezeFrames(9),24);assert.equal(beginArcadeCandidateHurt({resources,receipts,mission,entry,victim:v,hit}),null);}
    }else assert.equal(hit,null,"same signed marker cannot be paid twice");
   }
   assert.deepEqual(gains,[[307,10]]);assert.deepEqual(motions,[[309,13.6*d,2.4],[319,13.6*d,2.4],[327,-13.6*d,4],[340,13.6*d,1.6]]);
   assert.deepEqual(sounds,[[312,[155,53]],[320,[50,53]],[329,[155,53]],[339,[115]],[340,[118]]]);assert.deepEqual(hits.map(h=>[h.window,h.power]),[[312,30],[320,30],[329,30],[331,30],[341,80]]);
   assert.equal(lane.step(actor(),t(true),lane.read().x).frame,1);lane.retire();assert(!ownsArcadeSasukeUpJ(actor(),mission));
 }
},"sasuke"));

test("same cast of original Sasuke W+J three light contacts authorizes only the living warm signed wall or nonwall Type9 finish",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage;
 const {openArcadeSasukeUpJStrike}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {beginArcadeCandidateHurt}=await import(origin+"/core/stock-arcade-candidate-hurt.mjs");
 const {beginArcadeSasukeUpJFly,ownsArcadeSasukeUpJFly,stepArcadeSasukeUpJFly}=await import(origin+"/core/stock-arcade-sasuke-up-j-fly.mjs");
 const {isOriginalStockShockImpact}=await import(origin+"/core/original-stock-shock-impact.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 assert(isOriginalStockShockImpact(entry.arcadeSasukeUpJShock));assert.equal(entry.arcadeSasukeUpJShock.voice.length,17792);
 const camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const actor=(id,x,d,slot,hp)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:d,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,qi:0,energy:100,isFighter:true,isApplyG:true,gravity:4});
 for(const [d,wallFinish,wrongSurface=false] of [[-1,true],[1,true],[-1,false],[1,false],[-1,false,true],[1,true,true]]){
   const wall=wallFinish?(d<0?stage.left+10:stage.right-10):500;
   const a=actor("sasuke",wall-d*43,d,"p2",420),lane=openArcadeSasukeUpJStrike({resources,receipts,mission,entry,attacker:a,command:{action:"skill2"},enabled:true});assert(lane);
   const owner=(dist=19)=>({...a,...lane.read(),x:wall-d*dist,active:"sasuke-up-j",sasukeUpJ:lane,cachedBodyFrame:lane.read().frame,actionState:11});
   const move=frame=>{while(lane.read().frame<frame)lane.step(owner(),{animation:true,worldRan:true,outerTick:lane.read().frame+1},lane.read().x);};
   let v=actor("ichigo",wall-d*18,-d,"p1",500),h=null;
   for(const [frame,dist,steps] of [[312,37,0],[320,19,8],[329,19,9]]){
     move(frame);
     if(h){for(let i=0;i<steps;i++)h.step({worldRan:true,animation:true,constrainedX:wall-h.read().vecX*.5});v={...v,...h.read(),active:"hurt",pose:"hurt",actionLabel:"被打",hurt:h,isTouchSide:wallFinish};}
     const o=owner(dist),hit=lane.contact(v,o,frame);assert(hit,"actual signed F"+frame+" contact");assert.equal(hit.window,frame);
     const n=beginArcadeCandidateHurt({resources,receipts,mission,entry,victim:v,attacker:o,hit,sampleWall:frame});assert(n);h?.retire();h=n;
     v={...v,...h.read(),active:"hurt",pose:"hurt",actionLabel:"被打",hurt:h};
   }
   move(341);for(let i=0;i<12;i++)h.step({worldRan:true,animation:true,constrainedX:wall-h.read().vecX*.5});
   const finalWall=wrongSurface?!wallFinish:wallFinish,finalX=wrongSurface?(finalWall?(d<0?stage.left+10:stage.right-10):500):wall;
   v={...v,...h.read(),x:finalX,isTouchSide:finalWall};const o={...owner(29.275),x:finalX-d*29.275},hit=lane.contact(v,o,341);assert(hit,"signed Type9 intersection");
   assert.deepEqual([hit.window,hit.power,hit.wall,hit.recoil,hit.recoilDamping,hit.hpBefore,hit.hpAfter],[341,80,finalWall,finalWall?-14*d:null,finalWall ? .3*.5*6 : undefined,410,330]);
   const opt={resources,receipts,mission,entry,victim:v,attacker:o,hit,sampleWall:341};
   if(wrongSurface){assert.equal(beginArcadeSasukeUpJFly(opt),null,"actual mixed-surface last window still not authorized");h.retire();lane.retire();continue;}
   for(const bad of [{...opt,hit:{...hit}},{...opt,victim:{...v}},{...opt,attacker:{...o,sasukeUpJ:{...lane}}},{...opt,sampleWall:342},{...opt,receipts:[...receipts].reverse()},{...opt,timeoutHpLocked:true},{...opt,mission:{...mission}}])assert.equal(beginArcadeSasukeUpJFly(bad),null);
   const other=openArcadeSasukeUpJStrike({resources,receipts,mission,entry,attacker:a,command:{action:"skill2"},enabled:true});assert(other);
   const otherOwner=()=>({...o,...other.read(),x:o.x,active:"sasuke-up-j",sasukeUpJ:other,cachedBodyFrame:other.read().frame});
   while(other.read().frame<341)other.step(otherOwner(),{animation:true,worldRan:true},other.read().x);
   const different=other.contact(v,otherOwner(),341);assert(different,"different original live cast really overlaps old warm body");
   assert.equal(beginArcadeSasukeUpJFly({...opt,hit:different,attacker:otherOwner()}),null);
   other.retire();
   const fly=beginArcadeSasukeUpJFly(opt);assert(fly,"signed Type9 "+(wallFinish?"wall":"nonwall")+" living finish");assert.equal(beginArcadeSasukeUpJFly(opt),null);
   assert.deepEqual([fly.frame,fly.actionState,fly.hp,fly.hitGap,fly.vecX,fly.vecY,fly.currentHurtDamage],[777,22,330,4,10*d,0,170]);
   assert(ownsArcadeSasukeUpJFly(fly,mission));assert(!ownsArcadeSasukeUpJFly({...fly,sasukeUpJFly:{}},mission));
   assert.equal(stockHitEffectFreezeFrames(9),24);
   h.retire();lane.retire();let cur=fly,frames=[],events=[];
   for(let i=0;i<200&&ownsArcadeSasukeUpJFly(cur,mission);i++){cur=stepArcadeSasukeUpJFly(cur,{stage,camera,animation:i%2===1,speedPlus:.5});assert(cur);frames.push(cur.frame);events.push(...cur.zhao3Events);}
   assert.equal(cur.frame,1);assert.equal(cur.active,"move");assert.equal(cur.hp,330);assert.equal(cur.currentHurtDamage,0);assert.equal(cur.sasukeUpJFly,null);
   for(const n of [790,795,805,814,823])assert(frames.includes(n),"source recovery F"+n);
   assert(events.some(x=>x.type==="normal-floor"&&x.symbol===543&&x.soundId===16));
   assert(events.some(x=>x.type==="low-floor"&&x.symbol===261&&x.soundId===22));
 }
},"sasuke"));

test("signed Sasuke J2 two same-facing right-wall hurt windows allow only same-strike Type6 J3 rear rehit",async()=>withSignedResources(async({mission,resources,receipts})=>{
 const {openArcadeCandidateStrike}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {beginArcadeCandidateHurt,readArcadeSasukeJ3WallRehit}=await import(origin+"/core/stock-arcade-candidate-hurt.mjs");
 const stage=resources.map.stage,entry=resources.p2.candidate,wall=stage.right-10;
 const actor=(id,x,slot,hp)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:1,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:slot==="p1",vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
 for(const scenario of ["good","no-first-j2","retired"]){
   const seed=actor("sasuke",wall-14,"p2",420),target=actor("ichigo",wall,"p1",480);
   const strike=openArcadeCandidateStrike({mission,entry,resources,receipts,seat:2,attacker:seed,input:{attack:true},enabled:true,preempted:false});assert(strike);
   const step=(input={},animationTick=true)=>assert(strike.step({worldRan:true,animationTick,constrainedX:wall-14,input}));
   const go=f=>{while(strike.read().frame<f)step();};
   const owner=(x=wall-14)=>({...seed,...strike.read(),x,pose:({砍1:"j1",砍2:"j2",砍3:"j3"})[strike.read().actionLabel],active:"attack",strike,cachedBodyFrame:strike.read().frame});
   const pay=(v,tick,x)=>{const a=owner(x);const hit=strike.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false,sampleWall:tick,attackerX:a.x});assert(hit,"original F"+a.frame+" same-facing wall geometry");const h=beginArcadeCandidateHurt({resources,receipts,hit,entry,mission,victim:v,attacker:a,sampleWall:tick});assert(h);return {h,hit};};
   const warm=(v,h,count)=>{for(let i=0;i<count;i++)h.step({worldRan:true,animation:true,constrainedX:wall-h.read().vecX*.5});return {...v,...h.read(),pose:"hurt",active:"hurt",actionLabel:"被打",hurt:h};};
   go(167);const one=pay(target,298,wall-8);assert.deepEqual([one.hit.hpAfter,one.hit.wall,one.hit.recoil],[460,true,-5.6]);
   go(172);step({attack:true},false);go(192);
   let v=warm(target,one.h,8),h=one.h;
   if(scenario!=="no-first-j2"){const first=pay(v,318,wall-13);assert.deepEqual([first.hit.window,first.hit.hpAfter,first.hit.wall],[192,430,true]);h.retire();h=first.h;v=warm(v,h,5);}
   go(198);
   const second=pay(v,332,wall-11);assert.deepEqual([second.hit.window,second.hit.hpAfter,second.hit.wall],[198,scenario==="no-first-j2"?430:400,true]);h.retire();h=second.h;
   go(205);step({attack:true},false);go(230);v=warm(v,h,17);
   const a=owner(wall-10.165),hit=strike.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false,sampleWall:368,attackerX:a.x});
   assert(hit,"original F230 same-facing wall geometry");assert.deepEqual([v.frame,v.age,v.hitGap,v.hp,hit.power,hit.wall,hit.hitVO.hitType],[784,17,0,scenario==="no-first-j2"?430:400,80,true,6]);
   const args={resources,receipts,mission,entry,victim:v,attacker:a,hit,sampleWall:368};
   if(scenario==="retired")h.retire();
   if(scenario!=="good"){assert.equal(readArcadeSasukeJ3WallRehit(args),null);assert.equal(beginArcadeCandidateHurt(args),null);h.retire();strike.retire();continue;}
   const r=readArcadeSasukeJ3WallRehit(args);assert(r,"same-facing original consecutive right-wall windows authorize true J3");
   assert.equal(r.x,-11.2);assert.equal(r.dampingX,.3*.5*6);
   for(const bad of [{...args,hit:{...hit}},{...args,victim:{...v,facing:-1}},{...args,victim:{...v,defending:true}},{...args,victim:{...v,hitGap:1}},{...args,victim:{...v,isTouchSide:false}},{...args,victim:{...v,hp:80}},{...args,victim:{...v,hurt:{...h}}},{...args,attacker:{...a,strike:{...strike}}},{...args,sampleWall:367},{...args,receipts:[...receipts].reverse()}])assert.equal(readArcadeSasukeJ3WallRehit(bad),null);
   const renewed=beginArcadeCandidateHurt(args);assert(renewed);
   assert.deepEqual([renewed.read().hp,renewed.read().frame,renewed.read().hitGap,renewed.read().vecX],[320,777,4,8]);
   assert.equal(beginArcadeCandidateHurt(args),null);h.retire();renewed.retire();strike.retire();
 }
},"sasuke"));

// Independent source reconstruction of the natural leftward open/open/wall
// sequence. The two J2 hits must have been really paid by this same strike.
test("signed Sasuke two open J2 windows authorize same-strike J3 after the target reaches genuine left wall",async()=>withSignedResources(async({mission,resources,receipts})=>{
 const {openArcadeCandidateStrike}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {beginArcadeCandidateHurt,readArcadeSasukeJ3WallRehit}=await import(origin+"/core/stock-arcade-candidate-hurt.mjs");
 const {resolveStagePosition}=await import(origin+"/core/xianshi-stage.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const stage=resources.map.stage,entry=resources.p2.candidate,wall=stage.left+10;
 const actor=(id,x,slot,hp)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:slot==="p2"?-1:1,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
 for(const scenario of ["good","no-first-j2","retired"]){
   const seed=actor("sasuke",102.39,"p2",380),target=actor("ichigo",76,"p1",420);
   const strike=openArcadeCandidateStrike({mission,entry,resources,receipts,seat:2,attacker:seed,input:{attack:true},enabled:true,preempted:false});assert(strike);
   const step=(input={},animationTick=true)=>assert(strike.step({worldRan:true,animationTick,constrainedX:seed.x,input}));
   const go=f=>{while(strike.read().frame<f)step();};
   const owner=x=>({...seed,...strike.read(),x,pose:({砍1:"j1",砍2:"j2",砍3:"j3"})[strike.read().actionLabel],active:"attack",strike,cachedBodyFrame:strike.read().frame});
   const pay=(v,tick,x)=>{const a=owner(x),hit=strike.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false,sampleWall:tick,attackerX:a.x});assert(hit,"original F"+a.frame+" source geometry");const h=beginArcadeCandidateHurt({resources,receipts,hit,entry,mission,victim:v,attacker:a,sampleWall:tick});assert(h);return {h,hit};};
   const warm=(v,h,count)=>{for(let i=0;i<count;i++){const r=h.read(),fixed=resolveStagePosition({...v,...r},{stage});v={...v,...fixed,...h.step({worldRan:true,animation:i%2===1,constrainedX:fixed.x})};}return {...v,pose:"hurt",active:"hurt",actionLabel:"被打",hurt:h};};
   go(167);const one=pay(target,720,96);assert.deepEqual([one.hit.hpAfter,one.hit.wall,one.hit.recoil],[400,false,null]);
   go(172);step({attack:true},false);go(192);
   let v=warm(target,one.h,20),h=one.h;
   assert.equal(v.isTouchSide,false);assert.equal(v.frame,784);
   if(scenario!=="no-first-j2"){const first=pay(v,744,v.x+28.85);assert.deepEqual([first.hit.window,first.hit.hpAfter,first.hit.wall],[192,370,false]);h.retire();h=first.h;v=warm(v,h,12);}
   go(198);
   const second=pay(v,758,v.x+28.4);assert.deepEqual([second.hit.window,second.hit.hpAfter,second.hit.wall],[198,scenario==="no-first-j2"?370:340,false]);h.retire();h=second.h;
   go(205);step({attack:true},false);go(230);v=warm(v,h,22);
   assert.deepEqual([v.frame,v.age,v.hitGap,v.hp,v.isTouchSide],[784,11,0,scenario==="no-first-j2"?370:340,true]);
   assert(Math.abs(v.x-wall)<=3);
   const a=owner(v.x+6.5),hit=strike.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false,sampleWall:782,attackerX:a.x});
   assert(hit,"original F230 genuine left-wall geometry");assert.deepEqual([hit.power,hit.wall,hit.hitVO.hitType],[80,true,6]);
   const args={resources,receipts,mission,entry,victim:v,attacker:a,hit,sampleWall:782};
   if(scenario==="retired")h.retire();
   if(scenario!=="good"){assert.equal(readArcadeSasukeJ3WallRehit(args),null);assert.equal(beginArcadeCandidateHurt(args),null);h.retire();strike.retire();continue;}
   const r=readArcadeSasukeJ3WallRehit(args);assert(r,"both actual nonwall J2 payments from same cast must authorize original left-wall J3");
   assert.equal(r.x,11.2);assert.equal(r.dampingX,.3*.5*6);assert.equal(stockHitEffectFreezeFrames(6),24);
   for(const bad of [{...args,hit:{...hit}},{...args,victim:{...v,facing:-1}},{...args,victim:{...v,defending:true}},{...args,victim:{...v,hitGap:1}},{...args,victim:{...v,isTouchSide:false}},{...args,victim:{...v,hp:80}},{...args,victim:{...v,hurt:{...h}}},{...args,attacker:{...a,strike:{...strike}}},{...args,sampleWall:781},{...args,receipts:[...receipts].reverse()}])assert.equal(readArcadeSasukeJ3WallRehit(bad),null);
   const renewed=beginArcadeCandidateHurt(args);assert(renewed);assert.deepEqual([renewed.read().hp,renewed.read().frame,renewed.read().hitGap,renewed.read().vecX],[260,777,4,-8]);assert.equal(beginArcadeCandidateHurt(args),null);
   h.retire();renewed.retire();strike.retire();
 }
},"sasuke"));

test("signed ordinary Sasuke ground I pays 100 once, holds only caster, and checker is not damage and original nonwall living bs pays once",async()=>withSignedResources(async({resources,receipts,mission,source})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage;
 const {isOriginalSasukeGroundBisha}=await import(origin+"/core/original-stock-sasuke-ground-bisha.mjs");
 assert(isOriginalSasukeGroundBisha(entry.arcadeSasukeBisha),"Mode20 own original #548 ground I missing");
 const {createArcadeSasukeBisha,ownsArcadeSasukeBisha,ownsArcadeSasukeBishaVictim,stepArcadeSasukeBishaVictim,ownsArcadeSasukeBishaFatal,advanceArcadeSasukeBishaFatal}=await import(origin+"/core/stock-arcade-sasuke-bisha-host.mjs");
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const body=a=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(a.frame),a);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const actor=(id,x,d,slot,hp,qi)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:d,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,qi,energy:100});
 const t=(animation=true,outerTick=1)=>({animation,outerTick,actionEnabled:true,stage,camera,speedPlus:.5,mode:20,arcadeMission:mission});
 for(const [d,hp] of [[-1,40],[-1,830],[1,830]]){
   const p=actor("sasuke",500,d,"p2",18,134.8),v=actor("ichigo",500+d*34,-d,"p1",hp,125.2),sounds=[];
   const host=createArcadeSasukeBisha({resources,receipts,play:b=>sounds.push([b.length,b.sampleRate,b.numberOfChannels])});assert(host);
   assert.equal(createArcadeSasukeBisha({resources,receipts:[...receipts].reverse(),play:()=>{}}),null);
   for(const a of [{...p,qi:99},{...p,cachedBodyFrame:null},{...p,inAir:true},{...p,slot:"p1"},{...p,steel:true}])assert.equal(host.enter(a,v,{action:"bisha"},t(),a.x),null);
   assert.equal(host.enter(p,v,{action:"skill2"},t(),p.x),null);
   assert.equal(host.enter(p,v,{action:"bisha"},{...t(),actionEnabled:false},p.x),null);
   let a=host.enter(p,v,{action:"bisha"},t(),p.x);assert(a);assert.equal(a.frame,538);assert.equal(a.qi,34.80000000000001);assert(ownsArcadeSasukeBisha(a,mission));assert(!ownsArcadeSasukeBisha({...a,sasukeBishaState:{...a.sasukeBishaState}},mission));
   assert.equal(sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu:a,target:v,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.999}).action,"sasuke-bisha-active");
   let wall=0,previousFatal=null;const step=(animation=true,target=v,targetBody=body(target))=>{host.advanceFx(animation,a);a=host.step(a,target,t(animation,++wall),a.x,targetBody);assert(a);return a;};
   while(a.frame<541)step();
   assert(host.cinematic());assert.deepEqual(sounds,[[13248,11025,1]]);assert.equal(host.body(a),null);
   const x=a.x;for(let i=0;i<16;i++){step();assert(host.cinematic());assert.equal(a.x,x);assert.equal(a.qi,34.80000000000001);}
   step();assert.equal(a.frame,558);assert(!host.cinematic());assert(a.sasukeBishaState.checker);assert.equal(a.vecX,d*24);assert.equal(host.contact(a,v,body(v),t()),null);
   while(a.frame<577)step();assert.equal(a.sasukeBishaState.actionLabel,"必杀2");assert(sounds.some(s=>s[0]===6696));
   if(hp<=300){
     const bads=[{...v,isTouchSide:true},{...v,defending:true},{...v,steel:true},{...v,inAir:true}];
     for(const bad of bads)assert(host.contact(a,bad,body(bad),t(),{round:1})?.boundary);
     assert(host.contact(a,v,body(v),{...t(),timeoutHpLocked:true},{round:1})?.boundary);
     assert(host.contact(a,v,body(v),t(),{competing:true,round:1})?.boundary);
     assert(host.contact(a,v,body(v),{...t(),actionEnabled:false},{round:1})?.boundary);
     assert(host.contact(a,v,body(v),t())?.boundary);
     assert(host.contact(a,v,body(v),{...t(),arcadeMission:{}},{round:1})?.boundary);
     const missing=createArcadeSasukeBisha({resources,receipts,play:()=>{},enhancedBackground:{...entry.arcadeSasukeBishaBackground}});assert(missing);
     let unsigned=missing.enter(p,v,{action:"bisha"},t(),p.x);assert(unsigned);
     while(unsigned.frame<577){unsigned=missing.step(unsigned,v,t(),unsigned.x,body(v));assert(unsigned);}
     assert.equal(missing.contact(unsigned,v,body(v),t(),{round:1})?.boundary,"sasuke-bisha-fatal-boundary");missing.clear();
     const c=host.contact(a,v,body(v),t(),{round:1});assert(c?.ko,"signed lethal original Type9 must issue private receipt");previousFatal=c.ko;
     assert.deepEqual([c.hit.kind,c.hit.hitVO.power,c.hit.hitType,c.hit.frame,c.hit.hpBefore,c.hit.hpAfter,c.hit.wall,c.hit.recoil,c.hit.hurtVelocity.x,c.hit.hurtVelocity.y,c.freeze],["ko",300,9,577,hp,0,false,null,15*d,0,24]);
     assert.deepEqual([c.p1.hp,c.p1.qi,c.p1.alive,c.p1.allowLoseHP,c.p1.frame,c.p1.actionState,c.p1.currentHurtDamage],[0,145.2,false,false,777,22,300]);
     assert.equal(c.p2.qi,a.qi);assert(ownsArcadeSasukeBishaFatal(c.ko,mission,entry));assert(!ownsArcadeSasukeBishaFatal({...c.ko},mission,entry));
     assert(!ownsArcadeSasukeBishaVictim(c.p1,mission));
     assert.equal(host.contact(a,v,body(v),t(),{round:1})?.boundary,"sasuke-bisha-rehit-boundary");
     const ready=openStockSeriesRound(createStockSeriesResult({mode:20,mission,candidateEntry:entry})).state;
     assert.equal(settleStockNormalJKoResult(ready,{...c.ko}).state,ready);
     const result=settleStockNormalJKoResult(ready,c.ko);
     assert.deepEqual(result.state.result,{cause:"ko",winner:2,loser:1,draw:false});assert.equal(result.state.p2Wins,1);
     assert.equal(settleStockNormalJKoResult(result.state,c.ko).state,result.state);
     let death=c.ko;const frames=[],events=[];
     for(let i=0;i<200&&death.actionState!==30;i++){const q=advanceArcadeSasukeBishaFatal(death,{animationTick:i%2===1,speedPlus:.5,camera});death=q.state;frames.push(death.frame);events.push(...q.events);}
     assert.equal(death.actionState,30);assert.equal(death.actor.hp,0);assert(!death.actor.alive);for(const frame of [790,795,805,814])assert(frames.includes(frame));assert(!frames.includes(823));
     assert.deepEqual(events.map(v=>v.symbolId),[543,261]);
     const {loadOriginalGroundKoFx}=await import(origin+"/core/original-ground-ko-fx.mjs");
     const {loadOriginalGroundKoArt}=await import(origin+"/core/original-ground-ko-art.mjs");
     const {createLocalKoRuntime}=await import(origin+"/core/local-duel-ko-runtime.mjs");
     const [fx,cardArt]=await Promise.all([loadOriginalGroundKoFx(),loadOriginalGroundKoArt()]);assert(fx?.audio?.[2218]&&cardArt);
     const ids=[],buffers=[],delays=[],draws=[];let now=0;
     const media=resources.p1.arcadeGroundU;
     const rt=createLocalKoRuntime({fx,cardArt,candidateEntry:entry,enhancedBackground:entry.arcadeSasukeBishaBackground,
       audio:{play:id=>ids.push(id)},playCandidateBuffer:b=>buffers.push(b.length),random:()=>.5,schedule:(cb,ms)=>delays.push({cb,ms}),now:()=>now,
       arcadeGetsuga:{contactMedia:{readImpact:media.readImpact,readFloor:(kind,age)=>media.readFloor(kind==="normal-floor"?543:261,age)},audio:{play:id=>ids.push(id)}},
       advanceCandidateWinner(w,l,t0){if(w.frame===1)return w;a=host.step(w,l,t0,w.x,null);return a;}});
     let battle={phase:"ko-result",mode:20,ko:c.ko,stage,arcadeMission:mission,p1:c.p1,p2:c.p2,contacts:[c.hit],outerTick:100,tick:100,freeze:24,camera};
     rt.begin(battle,{animation:true});rt.begin(battle,{animation:true});
     assert.deepEqual(ids,[4,2218]);assert.deepEqual(buffers,[17792]);assert.deepEqual(delays.map(v=>v.ms),[500]);
     assert.deepEqual(rt.witness().announcer,{soundId:2217,status:"unavailable",scheduled:false});
     assert.deepEqual(rt.witness().fatalFx.effects.map(e=>e.source),[701,217]);
     const ctx={drawImage(image,sx,sy,sw,sh,x,y,w,h){draws.push([sx,sy,sw,sh,x,y,w,h]);}};
     assert(rt.backgroundVisible()&&rt.drawBack(ctx));assert.equal(rt.witness().enhancedBackground.frame,1);
     assert.deepEqual(draws.at(-1),[0,0,800,600,0,0,800,600]);
     const bgAges=new Map([[0,1]]);
     const advance=(animation)=>{now+=1000/60;battle={...battle,outerTick:battle.outerTick+1};const n=rt.advance(battle,{animation},camera);battle=n.state;const bg=rt.witness().enhancedBackground;if(bg)bgAges.set(bg.age,bg.frame);return n;};
     for(let i=0;i<30;i++)assert.equal(advance(i%2===1).worldRan,false);
     delays[0].cb();assert.equal(rt.witness().sourceFrame,145);assert.equal(rt.witness().announcer.scheduled,true);assert(!ids.includes(2216)&&!ids.includes(2217));
     let resumed=false,backgroundRemoved=false;const before=sounds.length,seen=new Set();
     for(let i=0;i<500&&(battle.p1.actionState!==30||battle.p2.frame!==1||rt.backgroundVisible()||rt.witness().shock.attached);i++){
       const n=advance(i%2===1),w=rt.witness();seen.add(battle.p1.frame);if(n.cardCompleted)resumed=true;
       if(!rt.backgroundVisible())backgroundRemoved=true;
       if(!resumed)assert.equal(battle.p2.frame,577);
     }
     assert(resumed&&backgroundRemoved);
     assert.deepEqual([...bgAges],Array.from({length:61},(_,age)=>[age,Math.max(0,age-1)%4+1]));
     assert.equal(battle.p1.actionState,30);assert.equal(battle.p1.hp,0);assert.equal(battle.p2.frame,1);
     for(const frame of [790,795,805,814])assert(seen.has(frame));assert(!seen.has(823));assert.deepEqual(ids,[4,2218,16,22]);
     assert.equal(sounds.filter(v=>v[0]===11291).length,1);assert(sounds.length>before);assert(!ids.includes(2216)&&!ids.includes(2217));
     assert.equal(rt.witness().shock.attached,null);rt.reset();assert.equal(rt.witness(),null);assert(!rt.backgroundVisible());
   }else{
     for(const bad of [{...v,isTouchSide:true},{...v,defending:true},{...v,steel:true},{...v,inAir:true}]){
       assert.equal(host.contact(a,bad,body(bad),t())?.boundary,"sasuke-bisha-contact-boundary");
     }
     assert.equal(host.contact(a,v,body(v),{...t(),timeoutHpLocked:true})?.boundary,"sasuke-bisha-contact-boundary");
     assert.equal(host.contact(a,v,body(v),t(),{competing:true})?.boundary,"sasuke-bisha-contact-boundary");
     const hit=host.contact(a,v,body(v),t());assert(hit?.hit,"authentic living nonwall bs must debit HP");
     assert.deepEqual([hit.hit.sourceAction,hit.hit.id,hit.hit.frame,hit.hit.hpBefore,hit.hit.hpAfter,hit.hit.wall,hit.hit.recoil,hit.hit.hurtVelocity.x,hit.hit.hurtVelocity.y,hit.freeze],["sasuke-bisha","bs",577,hp,hp-300,false,null,15*d,0,24]);
     assert.deepEqual([hit.p1.hp,hit.p1.qi,hit.p1.currentHurtDamage,hit.p1.actionState,hit.p1.frame,hit.p1.hitGap],[hp-300,145.2,300,22,777,4]);
     assert.equal(hit.p2.qi,a.qi);assert.equal(hit.p2.vec2X,a.vec2X);
     assert(ownsArcadeSasukeBishaVictim(hit.p1,mission));assert(!ownsArcadeSasukeBishaVictim({...hit.p1,sasukeBishaVictim:{}},mission));
     assert.equal(host.contact(a,v,body(v),t())?.boundary,"sasuke-bisha-rehit-boundary");
     let z=hit.p1,frames=[],denied=false;
     for(let i=0;i<200&&ownsArcadeSasukeBishaVictim(z,mission);i++){
       z=stepArcadeSasukeBishaVictim(z,{...t(i%2===1),worldRan:true,dashJump:true},mission);assert(z);
       if(z.breakfallWitness?.window){denied=true;assert.equal(z.breakfallWitness.admitted,false);assert.equal(z.breakfallWitness.damage,300);}
       frames.push(z.frame);
     }
     assert(denied);assert.equal(z.active,"move");assert.equal(z.frame,1);assert.equal(z.hp,hp-300);
     assert.equal(z.sasukeBishaVictim,null);assert.equal(z.currentHurtDamage,0);
     for(const f of [790,795,805,814,823])assert(frames.includes(f));
     const before=sounds.length;step();assert.equal(a.frame,578);assert.equal(sounds.length,before+1);assert.deepEqual(sounds.at(-1),[11291,22050,1]);
   }
   assert.equal(a.qi,34.80000000000001);assert.equal(host.read().events.filter(e=>e.type==="checker").length,1);
   host.clear();assert(!ownsArcadeSasukeBisha(a,mission));if(previousFatal)assert(!ownsArcadeSasukeBishaFatal(previousFatal,mission,entry));
   a=host.enter(p,v,{action:"bisha"},t(),p.x);assert(a);
   for(let i=0;i<45&&a.frame!==1;i++)step(true,v,null);
   assert.equal(a.frame,1);assert.equal(a.active,"move");assert.equal(a.qi,34.80000000000001);assert(!host.cinematic());
   assert.equal(host.read().events.filter(e=>e.type==="checker").length,0,"no signed checker means no branch");
   assert.equal(host.contact(a,v,body(v),t()),null);host.clear();
 }
},"sasuke"));

test("signed warm Sakura F911 defense can spend its own sampled 招2 once, without retaining the guard",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const e=resources.p2.candidate,stage=resources.map.stage;
 const {createArcadeEnemyGuard}=await import(origin+"/core/stock-arcade-player-guard.mjs");
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {openArcadeSakuraSpecialStrike,ownsArcadeSakuraSpecial}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {beginSakuraZhao2}=await import(origin+"/core/stock-sakura-zhao2.mjs");
 const guard=createArcadeEnemyGuard(resources,e,()=>{},receipts);assert(guard);
 const actor=(id,x,d,slot)=>({id,actorSymbol:id==="sakura"?629:642,slot,x,y:570,facing:d,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionState:0,actionLabel:"站立",
  hp:500,hpMax:500,hitGap:0,isAllowBeHit:true,canBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,qi:0,energy:80,energyMax:100,energyCooldown:8,energyOverLoad:false,attackRate:1});
 const t={mode:20,arcadeMission:mission,stage,actionEnabled:true,animation:true,speedPlus:.5,camera:{zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}}};
 const player=actor("ichigo",446.1,-1,"p1"),defender=actor("sakura",413.6,1,"p2");
 const key={action:"defense",defense:true};let a=defender;
 for(let i=0;i<3;i++)a=guard.step(a,key,t);
 assert.equal(a.frame,911);assert.equal(a.cachedBodyFrame,911);assert.equal(a.defenseActive,true);assert.equal(a.defenseHold,0);assert.equal(a.defenseHiting,false);
 const choose=(cpu=a,target=player,roll=.001)=>{let i=0;const tape=[.95,.95,roll];return sampleArcadeCandidateNeutral({mission,map:resources.map,cpu,target,level:1,moveFrame:0,otherTargets:0,defenseWasHeld:true,rng:()=>tape[i++]??.95});};
 const cmd=choose();assert.equal(cmd.action,"zhao2");assert.equal(cmd.draws.find(x=>x.key==="zhao2").threshold,.1);
 const begin=(v=a,k=cmd,enabled=true)=>openArcadeSakuraSpecialStrike({resources,receipts,mission,entry:e,attacker:v,command:k,enabled});
 assert.equal(beginSakuraZhao2(a,cmd,{enabled:true}),null);
 // A raw/copy command or old/cold/locked defense cannot consume the actual sample.
 assert.equal(begin(a,{...cmd}),null);assert.equal(begin(a,cmd,false),null);
 for(const bad of [{...a,frame:910,cachedBodyFrame:910},{...a,cachedBodyFrame:null},{...a,defenseHiting:true},{...a,defenseHold:1},{...a,energy:a.energy-1},{...a,x:a.x+.5},{...a,isTouchSide:true},{...a,defenseActive:false},{...a,actorSymbol:548}])assert.equal(begin(bad),null);
 const strike=begin();assert(strike,"authentic F911 guard selected original 招2");
 let s=strike.read();assert.equal(s.frame,411);assert.equal(s.actionState,11);assert.equal(s.active,"sakura-zhao2");
 assert.equal(s.defenseActive,false);assert.equal(s.defending,false);assert.equal(s.isDefensing,false);assert.equal(s.defenseHiting,false);
 assert.equal(s.vecX,0);assert.equal(s.vecY,0);assert.equal(s.steel,false);assert.equal(s.isAllowBeHit,true);assert.equal(s.energy,a.energy);assert.equal(s.qi,a.qi);
 assert.equal(begin(),null,"a sampled guard grant is one-use");
 let frames=[],soundIds=[],qi=0;for(let i=0;i<25&&s.frame!==1;i++){
    assert.equal(strike.contact(player,{...s,skill2:strike,cachedBodyFrame:s.frame})?.window,undefined); // no hit marker until original window
    s=strike.step({...s,skill2:strike,cachedBodyFrame:s.frame},t);assert(s);frames.push([s.frame,s.steel]);soundIds.push(...s.sounds);qi+=s.qiDelta;
    if(s.frame===425)break;
 }
 assert.equal(qi,10);assert.deepEqual(soundIds,[270,137,72]);assert.equal(frames.find(x=>x[0]===415)[1],false);assert.equal(frames.find(x=>x[0]===416)[1],true);
 const own={...s,id:"sakura",slot:"p2",actorSymbol:629,skill2:strike,cachedBodyFrame:s.frame};
 assert(ownsArcadeSakuraSpecial(own,mission));assert(strike.body());
 const hit=strike.contact(player,own); // geometry alone decides; don't move real actors to force a hit
 if(hit){assert.equal(hit.window,425);assert.equal(hit.hitVO.power,60);assert.equal(hit.hitVO.hitType,3);assert.equal(strike.contact(player,own),null);}
 while(s.frame!==1)s=strike.step({...s,skill2:strike,cachedBodyFrame:s.frame},t);
 assert.equal(s.steel,false);assert.equal(s.defenseActive,false);assert.equal(s.actionState,0);strike.retire();
},"sakura"));

test("same signed guard-to-zhao2 F415 can be interrupted once by original nonwall warm Ichigo F131 J1",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const e=resources.p2.candidate,stage=resources.map.stage;
 const {createArcadeEnemyGuard}=await import(origin+"/core/stock-arcade-player-guard.mjs");
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {openArcadeSakuraSpecialStrike,openArcadeCandidateStrike,ownsArcadeSakuraSpecial}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {beginArcadeCandidateHurt,isArcadeSakuraInterruptedHurt}=await import(origin+"/core/stock-arcade-candidate-hurt.mjs");
 const guard=createArcadeEnemyGuard(resources,e,()=>{},receipts);assert(guard);
 const actor=(id,x,d,slot)=>({id,actorSymbol:id==="sakura"?629:642,slot,x,y:570,facing:d,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionState:0,actionLabel:"站立",
  hp:500,hpMax:500,hitGap:0,isAllowBeHit:true,canBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,qi:0,energy:80,energyMax:100,energyCooldown:8,energyOverLoad:false,attackRate:1});
 const t={mode:20,arcadeMission:mission,stage,actionEnabled:true,animation:true,speedPlus:.5,camera:{zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}}};
 const player=actor("ichigo",446.1,-1,"p1"),defender=actor("sakura",413.6,1,"p2");
 const key={action:"defense",defense:true};let a=defender;
 for(let i=0;i<3;i++)a=guard.step(a,key,t);
 const choose=(cpu,target,resumePrior)=>{let i=0;const tape=[.95,.95,.001];return sampleArcadeCandidateNeutral({mission,map:resources.map,cpu,target,level:1,moveFrame:0,otherTargets:0,defenseWasHeld:true,resumePrior,rng:()=>tape[i++]??.95});};
 const cmd=choose(a,player);assert.equal(cmd.action,"zhao2");
 const special=openArcadeSakuraSpecialStrike({resources,receipts,mission,entry:e,attacker:a,command:cmd,enabled:true});assert(special);
 const j=openArcadeCandidateStrike({resources,receipts,mission,entry:e,seat:1,attacker:player,input:{attack:true},enabled:true,preempted:false});assert(j);
 let p=j.read(),s=special.read(),qi=0;
 for(let i=0;i<4;i++){assert(j.step({worldRan:true,animationTick:true}));p=j.read();s=special.step({...s,skill2:special,cachedBodyFrame:s.frame},t);qi+=s.qiDelta;}
 assert.equal(p.frame,131);assert.equal(s.frame,415);assert.equal(s.steel,false);assert.equal(s.fromGuard,true);assert.equal(qi,10);
 const owner={...player,...p,active:"attack",pose:"attack",strike:j,cachedBodyFrame:131};
 const victim={...a,...s,skill2:special,cachedBodyFrame:415,qi:10};
 assert(ownsArcadeSakuraSpecial(victim,mission));assert(j.unsupportedSakuraSpecial(victim,owner.x));assert.equal(special.contact(owner,victim),null);
 const flags={hitEnabled:true,simultaneous:false,earlierContact:false,attackerX:owner.x,sampleWall:60,sakuraZhao2Interruption:true};
 for(const bad of [{...victim,skill2:{}},{...victim,frame:414,cachedBodyFrame:414},{...victim,frame:416,cachedBodyFrame:416,steel:true},{...victim,isTouchSide:true},{...victim,hp:40},{...victim,cachedBodyFrame:null},{...victim,facing:owner.facing},{...victim,defending:true}])assert.equal(j.contact(bad,flags),null);
 assert.equal(j.contact(victim,{...flags,simultaneous:true}),null);
 assert.equal(j.contact(victim,{...flags,earlierContact:true}),null);
 assert.equal(j.contact(victim,{...flags,sakuraZhao2Interruption:false}),null);
 const hit=j.contact(victim,flags);assert(hit,"original F131 J1 must settle actual nonwall F415 guard-startup overlap");
 assert.deepEqual([hit.sourceAction,hit.interruptedFrame,hit.frame,hit.hpBefore,hit.hpAfter,hit.wall,hit.recoil,hit.hitVO.id,hit.hitVO.hitType,hit.power],["sakura-zhao2-interruption",415,131,500,460,false,null,"k1",1,40]);
 assert.equal(hit.pushX,-3);assert.equal(hit.hurtTime,300);
 const args={resources,receipts,mission,entry:e,victim,attacker:owner};
 assert.equal(beginArcadeCandidateHurt({...args,hit:{...hit}}),null);
 const hurt=beginArcadeCandidateHurt({...args,hit});assert(hurt);
 assert.equal(beginArcadeCandidateHurt({...args,hit}),null);
 assert(special.retireGuardStartup());assert(!special.retireGuardStartup());assert(!ownsArcadeSakuraSpecial(victim,mission));
 assert.equal(special.step(victim,t),null);
 let h=hurt.read(),v={...victim,...h,skill2:null,hurt,retainedGrant:"sakura-zhao2-guard-startup",retainedGrantFrame:415,pose:"hurt",active:"hurt",actionLabel:"被打",canBeHit:false};
 assert.deepEqual([h.frame,h.hp,h.hitGap,h.cachedBodyFrame,h.vecX],[932,460,4,null,-3]);
 assert(isArcadeSakuraInterruptedHurt(v,mission));assert(!isArcadeSakuraInterruptedHurt({...v,hurt:{}},mission));
 const pIdle={...player,x:446.1,renderX:446.1};
 assert.equal(choose(v,pIdle).action,"hurt");
 const frames=new Set();for(let i=0;i<13;i++){
   const prior=v;h=hurt.step({animation:true,worldRan:true});v={...prior,...h,pose:h.actionState===21?"hurt":"idle",active:h.actionState===21?"hurt":"move",canBeHit:h.isAllowBeHit};frames.add(h.frame);
   assert(isArcadeSakuraInterruptedHurt(v,mission));const c=choose(v,pIdle,prior);assert(c);assert.equal(c.action,"hurt");assert(!c.draws.some(q=>["skill1","skill2","zhao1","zhao2","zhao3","attack"].includes(q.key)));
 }
 assert.deepEqual([v.frame,v.cachedBodyFrame,v.isAllowBeHit,v.justHurtResume],[1,null,false,true]);assert(frames.has(939));
 h=hurt.step({animation:true,worldRan:true});assert.deepEqual([h.frame,h.cachedBodyFrame,h.finished,h.isAllowBeHit],[1,1,true,true]);hurt.retire();assert(!isArcadeSakuraInterruptedHurt(v,mission));
},"sakura"));

test("ordinary Sakura W+J second source window can kill the same signed nonwall airborne hurt target",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const {openArcadeSakuraSpecialStrike,ownsArcadeSakuraSpecialWallHit,beginArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const stage=resources.map.stage,entry=resources.p2.candidate,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const actor=(id,x,face,slot,hp)=>({id,actorSymbol:id==="sakura"?629:642,slot,x,y:570,facing:face,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true});
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 const orient=(d,x)=>d<0?x:1000-x;
 const make=(d,x=73.11666666666666)=>{
   const seed=actor("sakura",orient(d,x),d,"p2",140),strike=openArcadeSakuraSpecialStrike({resources,receipts,mission,entry,attacker:seed,command:{action:"skill2"},enabled:true});
   assert(strike);let owner={...seed,...strike.read(),skill2:strike};
   const advance=animation=>{owner={...owner,...strike.step(owner,t(animation)),cachedBodyFrame:animation?strike.read().frame:owner.cachedBodyFrame};return owner;};
   return {strike,advance,read:()=>owner,replace:v=>{owner=v;}};
 };
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=(v,owner,strike)=>{
   const r=strike.body(),s=strike.read(),a=body(v);
   const b=r&&{x:r.left+owner.x-s.x,y:r.top+owner.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
   const props=(a,b,heavy)=>({...a,body:a.cachedBodyFrame===a.frame?b:null,heavy,fighterId:a.id,destroyed:false,isCross:false,speedPlus:.5});
   const p=resolveStockVillageBodyPush(props(v,a,3),props(owner,b,2),{renderHit:true,gameSpeedPlus:.5},entry);
   return p?{v:{...v,x:p.xA},owner:{...owner,x:p.xB}}:{v,owner};
 };
 const {beginArcadeCandidateGroundKo,ownsStockNormalJKo,advanceStockGroundJDeath,stepStockSakuraSkill2KoHurtWorld}=await import(origin+"/core/stock-normal-j-ko.mjs");
 const h=make(-1,105.11666666666666);for(let i=0;h.read().frame<315;i++)h.advance(i%2===1);
 const target=actor("ichigo",69,1,"p1",60),first=h.strike.contact(target,h.read());assert(first);
 let v=beginArcadeSakuraLift({hit:first,mission,entry,victim:target});assert(v);assert.equal(v.hp,30);
 for(let i=0;h.read().frame<323;i++){
   const animation=i%2===1;v=stepSuigetsuVictim(v,t(animation));
   const p=push(v,h.advance(animation),h.strike);v=p.v;h.replace(p.owner);
 }
 const owner=h.read();assert.deepEqual([v.frame,v.hurtAge,v.hitGap,v.inAir,v.isTouchSide,v.hp],[784,8,0,true,false,30]);
 const hit=h.strike.contact(v,owner);assert(hit);assert.deepEqual([hit.window,hit.wall,hit.power,hit.hpAfter],[323,false,30,0]);
 const opts={mission,entry,resources,receipts,hit,victim:v,attacker:owner,autoEndRoundAble:true,endLocked:false,isTimerOver:false,allowLoseHPBefore:true};
 for(const bad of [
  {...opts,hit:{...hit}},{...opts,attacker:{...owner,skill2:{...h.strike}}},{...opts,victim:{...v}},
  {...opts,victim:{...v,hitGap:1}},{...opts,victim:{...v,isTouchSide:true}},{...opts,victim:{...v,sakuraLift:{}}},
  {...opts,autoEndRoundAble:false},{...opts,endLocked:true},{...opts,isTimerOver:true},{...opts,allowLoseHPBefore:false},
  {...opts,mission:{...mission}},{...opts,receipts:[]}
 ])assert.equal(beginArcadeCandidateGroundKo(bad),null);
 const d=beginArcadeCandidateGroundKo(opts);assert(d,"real second nonwall source hit must issue ordinary KO");
 assert(ownsStockNormalJKo(d,20,mission,entry));assert.deepEqual([d.hurtVelocity.x,d.hurtVelocity.y,d.initialHold,d.landOn],[-6,-4,15,16]);
 assert.equal(beginArcadeCandidateGroundKo(opts),null);
 assert(!ownsStockNormalJKo({...d},20,mission,entry));
 let state=d,a={...v,hp:0,alive:false,isAlive:false,active:"hurt",pose:"ko-hurt",frame:777,actionState:21,cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,
   vecX:-6,vecY:-4,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,isApplyG:true};
 assert.equal(stepStockSakuraSkill2KoHurtWorld({...state},a,{stage,camera}),null);
 const frames=[],events=[];
 for(let world=1;world<=40;world++){
   if(state.phase==="beaten"){a=stepStockSakuraSkill2KoHurtWorld(state,a,{stage,camera});assert(a);}
   const n=advanceStockGroundJDeath(state,{animationTick:world%2===0,grounded:!a.inAir});
   state=n.state;a={...a,frame:state.frame,actionState:state.actionState};events.push(...n.events);
   frames.push([world,state.frame,state.phase,a.y]);
 }
 assert.equal(frames[0][3],v.y-2);assert.deepEqual(frames.find(r=>r[0]===32).slice(1),[805,"bounce",570]);
 assert.equal(state.phase,"dead");assert.equal(state.frame,814);
 assert.deepEqual(events.filter(e=>["death-voice","floor-impact"].includes(e.type)).map(e=>e.type),["floor-impact","death-voice"]);
 assert.equal(events.find(e=>e.type==="death-voice").soundId,4);
 const series=createStockSeriesResult({mode:20,mission,candidateEntry:entry});
 // Existing private receipt is recognized through the ordinary-KO result API.
 assert(ownsStockNormalJKo(state,20,mission,entry));
}));

test("ordinary Sakura W+J final source window re-hurts the already dead same-cast nonwall target without second KO",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const {openArcadeSakuraSpecialStrike,ownsArcadeSakuraSpecialWallHit,beginArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const stage=resources.map.stage,entry=resources.p2.candidate,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const actor=(id,x,face,slot,hp)=>({id,actorSymbol:id==="sakura"?629:642,slot,x,y:570,facing:face,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true});
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 const orient=(d,x)=>d<0?x:1000-x;
 const make=(d,x=73.11666666666666)=>{
   const seed=actor("sakura",orient(d,x),d,"p2",140),strike=openArcadeSakuraSpecialStrike({resources,receipts,mission,entry,attacker:seed,command:{action:"skill2"},enabled:true});
   assert(strike);let owner={...seed,...strike.read(),skill2:strike};
   const advance=animation=>{owner={...owner,...strike.step(owner,t(animation)),cachedBodyFrame:animation?strike.read().frame:owner.cachedBodyFrame};return owner;};
   return {strike,advance,read:()=>owner,replace:v=>{owner=v;}};
 };
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=(v,owner,strike)=>{
   const r=strike.body(),s=strike.read(),a=body(v);
   const b=r&&{x:r.left+owner.x-s.x,y:r.top+owner.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
   const props=(a,b,heavy)=>({...a,body:a.cachedBodyFrame===a.frame?b:null,heavy,fighterId:a.id,destroyed:false,isCross:false,speedPlus:.5});
   const p=resolveStockVillageBodyPush(props(v,a,3),props(owner,b,2),{renderHit:true,gameSpeedPlus:.5},entry);
   return p?{v:{...v,x:p.xA},owner:{...owner,x:p.xB}}:{v,owner};
 };
 const kernel=await import(origin+"/core/stock-normal-j-ko.mjs"),{beginArcadeCandidateGroundKo,ownsStockNormalJKo,advanceStockGroundJDeath,stepStockSakuraSkill2KoHurtWorld}=kernel;
 const h=make(-1,251.11666666666666);for(let i=0;h.read().frame<315;i++)h.advance(i%2===1);
 const target=actor("ichigo",215,1,"p1",60),first=h.strike.contact(target,h.read());assert(first);
 let v=beginArcadeSakuraLift({hit:first,mission,entry,victim:target});assert(v);assert.equal(v.hp,30);
 for(let i=0;h.read().frame<323;i++){
   const animation=i%2===1;v=stepSuigetsuVictim(v,t(animation));
   const p=push(v,h.advance(animation),h.strike);v=p.v;h.replace(p.owner);
 }
 assert.deepEqual([v.frame,v.hurtAge,v.hitGap,v.inAir,v.isTouchSide,v.hp],[784,8,0,true,false,30]);
 const middle=h.strike.contact(v,h.read());assert(middle);
 const d=beginArcadeCandidateGroundKo({mission,entry,resources,receipts,hit:middle,victim:v,attacker:h.read(),autoEndRoundAble:true,endLocked:false,isTimerOver:false,allowLoseHPBefore:true});
 assert(d);let state=d,a={...v,hp:0,alive:false,isAlive:false,active:"hurt",pose:"ko-hurt",frame:777,actionState:21,cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,
   vecX:-6,vecY:-4,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,isApplyG:true};
 for(let world=1;h.read().frame<329;world++){
   const animation=world%2===0;const stepped=stepStockSakuraSkill2KoHurtWorld(state,a,{stage,camera});assert(stepped);
   state=advanceStockGroundJDeath(state,{animationTick:animation,grounded:!stepped.inAir}).state;
   a={...stepped,frame:state.frame,actionState:state.actionState,grounded:!stepped.inAir,hitGap:Math.max(0,4-state.age),isAllowBeHit:state.age>=4,canBeHit:state.age>=4,cachedBodyFrame:animation?state.frame:a.cachedBodyFrame};
   const p=push(a,h.advance(animation),h.strike);a=p.v;h.replace(p.owner);
 }
 assert.deepEqual([state.age,state.frame,a.frame,a.hitGap,a.isAllowBeHit,a.inAir,a.isTouchSide],[6,783,783,0,true,true,false]);
 const owner=h.read(),hit=h.strike.lockedFatalFollowup(a,owner);assert(hit,"true F329 source rectangle");
 assert.equal(hit.hitVO.power,60);
 for(const [badDeath,badHit,badOwner,badTarget] of [
   [{...state},hit,owner,a],[state,{...hit},owner,a],[state,hit,{...owner},a],
   [state,hit,owner,{...a}],[state,hit,owner,{...a,alive:true}],[state,hit,owner,{...a,hp:1}],
   [state,hit,owner,{...a,isTouchSide:true}],[state,hit,{...owner,skill2:{}},a],
   [state,hit,owner,{...a,hitGap:1}],[state,hit,owner,{...a,isAllowBeHit:false}],
   [d,hit,owner,a]
 ])assert.equal(kernel.refreshStockSakuraSkill2LockedHurt(badDeath,badHit,badOwner,badTarget),null);
 const refreshed=kernel.refreshStockSakuraSkill2LockedHurt?.(state,hit,owner,a);
 assert(refreshed,"original warm corpse F329 must reset ordinary hurt, not create second KO");
 assert(ownsStockNormalJKo(refreshed,20,mission,entry));assert.equal(refreshed.result,d.result);
 assert.deepEqual([refreshed.frame,refreshed.age,refreshed.initialHold,refreshed.landOn,refreshed.hurtVelocity.x,refreshed.hurtVelocity.y],[777,0,18,19,-4,-8]);
 assert.equal(kernel.refreshStockSakuraSkill2LockedHurt(state,hit,owner,a),null);
 assert.equal(h.strike.lockedFatalFollowup(a,owner),null);
 assert.equal(stockHitEffectFreezeFrames(hit.hitVO.hitType),24);
 const originY=a.y;state=refreshed;a={...a,frame:777,cachedBodyFrame:null,actionState:21,hitGap:4,isAllowBeHit:false,canBeHit:false,vecX:-4,vecY:-8,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0};
 const events=[],frames=[];
 for(let world=1;world<=46;world++){
   if(state.phase==="beaten"){a=stepStockSakuraSkill2KoHurtWorld(state,a,{stage,camera});assert(a);}
   const animation=world%2===0,n=advanceStockGroundJDeath(state,{animationTick:animation,grounded:!a.inAir});state=n.state;events.push(...n.events);
   a={...a,frame:state.frame,actionState:state.actionState,cachedBodyFrame:state.phase==="beaten"?(animation?state.frame:a.cachedBodyFrame):null};
   frames.push([world,state.frame,state.phase,a.y]);
 }
 assert.equal(frames[0][3],originY-4);
 assert.deepEqual(frames.find(r=>r[0]===38).slice(1),[805,"bounce",570]);
 assert.equal(state.phase,"dead");assert.equal(state.frame,814);assert.equal(state.result,d.result);
 assert.equal(a.hp,0);assert.equal(a.alive,false);
 assert.deepEqual(events.filter(e=>["death-voice","floor-impact"].includes(e.type)).map(e=>e.type),["floor-impact","death-voice"]);
}));

test("ordinary Sasuke W+U uses the original signed Mode20 source and first actual marker only",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}},module=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 const seed=(id,x,facing,slot)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp:500,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:0,energy:100});
 const owner=seed("sasuke",250,-1,"p2"),victim=seed("ichigo",180,1,"p1"),cmd={action:"zhao3"},opts={resources,receipts,mission,entry,attacker:owner,command:cmd,enabled:true,camera};
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {beginArcadeSakuraLift,ownsArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {isOriginalSasukeUpU}=await import(origin+"/core/original-stock-sasuke-up-u.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 assert(isOriginalSasukeUpU(entry.arcadeSasukeUpU));
 for(const bad of [{...opts,receipts:[]},{...opts,enabled:false},{...opts,mission:{...mission}},{...opts,attacker:{...owner,pose:"walk",frame:10}},
  {...opts,attacker:{...owner,actorSymbol:602}},{...opts,attacker:{...owner,cachedBodyFrame:null}},{...opts,command:{action:"zhao2"}}])assert.equal(module.openArcadeSasukeZhao3(bad),null);
 const lane=module.openArcadeSasukeZhao3?.(opts);assert(lane,"signed ordinary #548 zhao3 must be loaded and executable on Mode20");
 let a={...owner,...lane.read(),active:"sasuke-zhao3",sasukeZhao3:lane},v=victim;
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=()=>{const r=lane.body(),s=lane.read(),q=body(v),b=r&&{x:r.left+a.x-s.x,y:r.top+a.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
   const props=(x,b,heavy)=>({...x,body:x.cachedBodyFrame===x.frame?b:null,heavy,fighterId:x.id,destroyed:false,isCross:false,speedPlus:.5});
   const p=resolveStockVillageBodyPush(props(v,q,3),props(a,b,3),{renderHit:true,gameSpeedPlus:.5},entry);if(p){v={...v,x:p.xA};a={...a,x:p.xB};}};
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 const cues=[],frames=[];let hit=null,received=null,second=null;
 for(let i=0;a.frame<469;i++){
   const animation=i%2===1;if(received)v=stepSuigetsuVictim(v,t(animation));
   const n=lane.step(a,t(animation));assert(n);a={...a,...n,active:"sasuke-zhao3",cachedBodyFrame:animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir};push();
   if(animation){cues.push(...n.soundIds);frames.push([n.frame,n.qiDelta,n.vecX,n.vecY,n.dampingX,n.shadow]);
     if(n.frame===458){const sample=sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu:a,target:v,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.999});assert.equal(sample?.action,"sasuke-zhao3-active");}}
   const sample=lane.sample(a,v,body(v));if(!sample)continue;
   if(sample.boundary){second=sample;break;}
   assert(!hit);hit=sample;assert.equal(hit.hitVO.id,"zh3");assert.equal(hit.power,50);
   assert.equal(beginArcadeSakuraLift({hit:{...hit},mission,entry,victim:v}),null);
   const prior=v;v=beginArcadeSakuraLift({hit,mission,entry,victim:v});assert(v);assert(ownsArcadeSakuraLift(v,mission));received=v;
   assert.deepEqual([v.hp,v.frame,v.vecX,v.vecY,v.suigetsuHurtHold,v.hitGap],[450,777,-7,-13,24,4]);
   assert.equal(beginArcadeSakuraLift({hit,mission,entry,victim:prior}),null);
 }
 assert(hit,"original first F460/461 signed rectangle");assert.equal(hit.wall,false);assert.equal(hit.recoil,null);assert.deepEqual(hit.hurtVelocity,{x:-7,y:-13});
 assert.deepEqual(frames.find(r=>r[0]===455),[455,5,0,0,0,false]);assert.deepEqual(frames.find(r=>r[0]===456),[456,0,-13.6,-8,0,true]);
 assert.equal(frames.find(r=>r[0]===465)[4],.4);assert.deepEqual(cues.slice(0,2),[155,53]);assert.equal(v.hp,450);
 assert.equal(second?.boundary,"sasuke-zhao3-followup-boundary");
 lane.retire();assert(!module.ownsArcadeSasukeZhao3(a,mission));
} ,"sasuke"));

test("same signed ordinary Sasuke W+U first contact admits the real F468 warm airborne wall fly",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}},module=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 const seed=(id,x,facing,slot)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp:500,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:0,energy:100});
 const owner=seed("sasuke",100.935,-1,"p2"),victim={...seed("ichigo",52.615,1,"p1"),hp:480},cmd={action:"zhao3"},opts={resources,receipts,mission,entry,attacker:owner,command:cmd,enabled:true,camera};
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {beginArcadeSakuraLift,ownsArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {isOriginalSasukeUpU}=await import(origin+"/core/original-stock-sasuke-up-u.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 assert(isOriginalSasukeUpU(entry.arcadeSasukeUpU));
 for(const bad of [{...opts,receipts:[]},{...opts,enabled:false},{...opts,mission:{...mission}},{...opts,attacker:{...owner,pose:"walk",frame:10}},
  {...opts,attacker:{...owner,actorSymbol:602}},{...opts,attacker:{...owner,cachedBodyFrame:null}},{...opts,command:{action:"zhao2"}}])assert.equal(module.openArcadeSasukeZhao3(bad),null);
 const lane=module.openArcadeSasukeZhao3?.(opts);assert(lane,"signed ordinary #548 zhao3 must be loaded and executable on Mode20");
 let a={...owner,...lane.read(),active:"sasuke-zhao3",sasukeZhao3:lane},v=victim;
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=()=>{const r=lane.body(),s=lane.read(),q=body(v),b=r&&{x:r.left+a.x-s.x,y:r.top+a.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
   const props=(x,b,heavy)=>({...x,body:x.cachedBodyFrame===x.frame?b:null,heavy,fighterId:x.id,destroyed:false,isCross:false,speedPlus:.5});
   const p=resolveStockVillageBodyPush(props(v,q,3),props(a,b,3),{renderHit:true,gameSpeedPlus:.5},entry);if(p){v={...v,x:p.xA};a={...a,x:p.xB};}};
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 let first=null,second=null;
 for(let i=0;a.frame<468;i++){
   const animation=i%2===1;if(first)v=stepSuigetsuVictim(v,t(animation));
   const n=lane.step(a,t(animation));assert(n);a={...a,...n,active:"sasuke-zhao3",cachedBodyFrame:animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir};push();
   const sample=lane.sample(a,v,body(v));if(!sample)continue;
   if(first){second=sample;break;}
   assert.equal(sample.hitVO?.id,"zh3");first=sample;v=beginArcadeSakuraLift({hit:first,mission,entry,victim:v});assert(v);
 }
 assert(first);assert.equal(first.wall,false);assert(second,"real second original marker");
 assert.deepEqual([v.frame,v.hurtAge,v.suigetsuHurtHold,v.hitGap,v.inAir,v.isTouchSide,v.hp],[784,8,24,0,true,true,430]);
 assert.equal(second?.hitVO?.id,"zh31","same true original F468 geometry must admit the signed terminal fly");
 assert.equal(second.hpAfter,370);assert.equal(second.recoil,14);assert.equal(second.recoilDamping,.3*.5*6);assert.deepEqual(second.hurtVelocity,{x:-10,y:-8});
 assert.equal(v.currentHurtDamage,50);const opts2={hit:second,mission,entry,victim:v,attacker:a};
 for(const bad of [{...opts2,hit:{...second}},{...opts2,victim:{...v}},{...opts2,attacker:{...a}},
  {...opts2,victim:{...v,sakuraLift:{}}},{...opts2,attacker:{...a,sasukeZhao3:{}}},{...opts2,victim:{...v,currentHurtDamage:0}},
  {...opts2,victim:{...v,isTouchSide:false}},{...opts2,mission:{...mission}}])assert.equal(module.beginArcadeSasukeZhao3Fly(bad),null);
 const q=module.beginArcadeSasukeZhao3Fly(opts2);assert(q);assert(module.ownsArcadeSasukeZhao1Fly(q,mission));
 assert.deepEqual([q.hp,q.frame,q.actionState,q.vecX,q.vecY,q.currentHurtDamage,q.hitGap],[370,777,22,-10,-8,110,4]);
 assert.equal(q.zhao3Events[0].soundId,2);assert.equal(module.beginArcadeSasukeZhao3Fly(opts2),null);
 assert.equal(lane.sample(a,v,body(v)),null);assert(!ownsArcadeSakuraLift(v,mission));
 const seen=new Set(),events=[];let fly=q;
 for(let i=0;i<360&&module.ownsArcadeSasukeZhao1Fly(fly,mission);i++){
   fly=module.stepArcadeSasukeZhao1Fly(fly,t(i%2===1));assert(fly);seen.add(fly.frame);
   if(i%2===1)events.push(...(fly.zhao3Events??[]));
 }
 assert.deepEqual([790,795,805,814,823,1].map(f=>seen.has(f)),[true,true,true,true,true,true]);
 assert.equal(fly.hp,370);assert.equal(fly.currentHurtDamage,0);assert.equal(fly.active,"move");
 assert.equal(events.filter(e=>e.type==="normal-floor"&&e.soundId===16).length,1);
 assert.equal(events.filter(e=>e.type==="low-floor"&&e.soundId===22).length,1);
} ,"sasuke"));

test("original warm Sakura W+J F313 startup is interrupted by the genuine nonwall Ichigo F131 J1",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const e=resources.p2.candidate,stage=resources.map.stage;
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {openArcadeSakuraSpecialStrike,openArcadeCandidateStrike,ownsArcadeSakuraSpecial}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {beginArcadeCandidateHurt,isArcadeSakuraInterruptedHurt}=await import(origin+"/core/stock-arcade-candidate-hurt.mjs");
 const actor=(id,x,d,slot,hp)=>({id,actorSymbol:id==="sakura"?629:642,slot,x,y:570,facing:d,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionState:0,actionLabel:"站立",
  hp,hpMax:500,hitGap:0,isAllowBeHit:true,canBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,qi:0,energy:80,energyMax:100,energyCooldown:0,energyOverLoad:false,attackRate:1});
 const t={mode:20,arcadeMission:mission,stage,actionEnabled:true,animation:true,speedPlus:.5,camera:{zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}}};
 const player=actor("ichigo",58.3,1,"p1",230),defender=actor("sakura",96.15,-1,"p2",220);
 const special=openArcadeSakuraSpecialStrike({resources,receipts,mission,entry:e,attacker:defender,command:{action:"skill2"},enabled:true});assert(special);
 const j=openArcadeCandidateStrike({resources,receipts,mission,entry:e,seat:1,attacker:player,input:{attack:true},enabled:true,preempted:false});assert(j);
 let p=j.read(),s=special.read(),qi=0;
 for(let i=0;i<4;i++){assert(j.step({worldRan:true,animationTick:true}));p=j.read();s=special.step({...s,skill2:special,cachedBodyFrame:s.frame},t);qi+=s.qiDelta;}
 assert.deepEqual([p.frame,s.frame,s.steel,s.shadow,s.vecX,qi],[131,313,false,true,-6,10]);
 const owner={...player,...p,active:"attack",pose:"attack",strike:j,cachedBodyFrame:131};
 const victim={...defender,...s,skill2:special,cachedBodyFrame:313,qi:10};
 assert(ownsArcadeSakuraSpecial(victim,mission));assert(j.unsupportedSakuraSpecial(victim,owner.x));assert.equal(special.contact(owner,victim),null);
 const flags={hitEnabled:true,simultaneous:false,earlierContact:false,attackerX:owner.x,sampleWall:702,sakuraSkill2Interruption:true};
 for(const bad of [{...victim,skill2:{}},{...victim,frame:312,cachedBodyFrame:312},{...victim,frame:315,cachedBodyFrame:315},{...victim,isTouchSide:true},
   {...victim,hp:40},{...victim,cachedBodyFrame:null},{...victim,facing:owner.facing},{...victim,defending:true},{...victim,steel:true},{...victim,vecX:0}])assert.equal(j.contact(bad,flags),null);
 assert.equal(j.contact(victim,{...flags,simultaneous:true}),null);assert.equal(j.contact(victim,{...flags,earlierContact:true}),null);
 assert.equal(j.contact(victim,{...flags,sakuraZhao2Interruption:true}),null);assert.equal(j.contact(victim,{...flags,sakuraSkill2Interruption:false}),null);
 const hit=j.contact(victim,flags);assert(hit,"original F131 J1 must settle the actual nonwall F313 body overlap");
 assert.deepEqual([hit.sourceAction,hit.interruptedFrame,hit.frame,hit.hpBefore,hit.hpAfter,hit.wall,hit.recoil,hit.hitVO.id,hit.hitVO.hitType,hit.power],["sakura-skill2-interruption",313,131,220,180,false,null,"k1",1,40]);
 assert.equal(hit.pushX,3);assert.equal(hit.hurtTime,300);
 const args={resources,receipts,mission,entry:e,victim,attacker:owner};
 assert.equal(beginArcadeCandidateHurt({...args,hit:{...hit}}),null);
 const hurt=beginArcadeCandidateHurt({...args,hit});assert(hurt);assert.equal(beginArcadeCandidateHurt({...args,hit}),null);
 assert(special.retireSkill2Startup());assert(!special.retireSkill2Startup());assert(!ownsArcadeSakuraSpecial(victim,mission));
 assert.equal(special.step(victim,t),null);
 let h=hurt.read(),v={...victim,...h,skill2:null,hurt,retainedGrant:"sakura-skill2-startup",retainedGrantFrame:313,pose:"hurt",active:"hurt",actionLabel:"被打",canBeHit:false};
 assert.deepEqual([h.frame,h.hp,h.hitGap,h.cachedBodyFrame,h.vecX],[932,180,4,null,3]);
 assert(isArcadeSakuraInterruptedHurt(v,mission));assert(!isArcadeSakuraInterruptedHurt({...v,hurt:{}},mission));
 const choose=(cpu,prior)=>sampleArcadeCandidateNeutral({mission,map:resources.map,cpu,target:player,level:1,moveFrame:0,otherTargets:0,defenseWasHeld:false,resumePrior:prior,rng:()=>.95});
 const frames=new Set();for(let i=0;i<13;i++){
   const prior=v;h=hurt.step({animation:true,worldRan:true});v={...prior,...h,pose:h.actionState===21?"hurt":"idle",active:h.actionState===21?"hurt":"move",canBeHit:h.isAllowBeHit};frames.add(h.frame);
   assert(isArcadeSakuraInterruptedHurt(v,mission));const c=choose(v,prior);assert(c);assert.equal(c.action,"hurt");assert(!c.draws.some(q=>["skill1","skill2","zhao1","zhao2","zhao3","attack"].includes(q.key)));
 }
 assert.deepEqual([v.frame,v.cachedBodyFrame,v.isAllowBeHit,v.justHurtResume],[1,null,false,true]);assert(frames.has(939));
 h=hurt.step({animation:true,worldRan:true});assert.deepEqual([h.frame,h.cachedBodyFrame,h.finished,h.isAllowBeHit],[1,1,true,true]);hurt.retire();assert(!isArcadeSakuraInterruptedHurt(v,mission));
},"sakura"));

test("real signed Sakura W+J receipt enters F63 air J and pays original tk rear nonwall once",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const {openArcadeSakuraSpecialStrike,beginArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {isOriginalStockSakuraAirJ}=await import(origin+"/core/original-stock-sakura-air-j.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const stage=resources.map.stage,entry=resources.p2.candidate,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 assert(isOriginalStockSakuraAirJ(entry.sakuraAirJ));assert(!isOriginalStockSakuraAirJ({...entry.sakuraAirJ}));
 const snd=entry.sakuraAirJ.sound(45),raw=entry.sakuraSkill2.audio[45];assert.deepEqual([snd.length,snd.sampleRate,snd.numberOfChannels],[5286,44100,1]);
 assert.deepEqual(snd.getChannelData(0),raw.getChannelData(0).subarray(0,5286));
 const actor=(id,x,face,slot,hp)=>({id,actorSymbol:id==="sakura"?629:642,slot,x,y:570,facing:face,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true});
 const t=(animation,actionEnabled=true)=>({stage,camera,animation,actionEnabled,speedPlus:.5});
 for(const paidFinal of [true,false]){
 let a=actor("sakura",73.11666666666666,-1,"p2",420),v=actor("ichigo",37,1,"p1",500);
 const lane=openArcadeSakuraSpecialStrike({resources,receipts,mission,entry,attacker:a,command:{action:"skill2"},enabled:true});assert(lane);
 a={...a,...lane.read(),skill2:lane};
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=()=>{const r=lane.body(),s=lane.read(),p=body(v),q=r&&{x:r.left+a.x-s.x,y:r.top+a.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
   const prop=(x,b,heavy)=>({...x,body:x.cachedBodyFrame===x.frame?b:null,heavy,fighterId:x.id,destroyed:false,isCross:false,speedPlus:.5});
   const n=resolveStockVillageBodyPush(prop(v,p,3),prop(a,q,2),{renderHit:true,gameSpeedPlus:.5},entry);if(n){v={...v,x:n.xA};a={...a,x:n.xB};}};
 const step=(animation,command=null)=>{if(v.sakuraLift)v=stepSuigetsuVictim(v,t(animation));const n=lane.step(a,t(animation),command);assert(n);a={...a,...n,cachedBodyFrame:animation?n.frame:a.cachedBodyFrame};push();};
 let i=0,hit;
 for(const frame of [315,323,329]){
   while(a.frame<frame)step(i++%2===1);
   hit=lane.contact(v,a);assert(hit,"signed source marker "+frame);
   if(frame===329&&!paidFinal)break;
   const hurt=beginArcadeSakuraLift({mission,entry,hit,victim:v});assert(hurt);v=hurt;
   if(hit.recoil!=null)a={...a,vec2X:hit.recoil,damping2X:hit.recoilDamping};
 }
 assert.equal(v.hp,paidFinal?380:440);
 while(a.frame!==63)step(i++%2===1);
 assert.equal(a.cachedBodyFrame,63);assert(a.inAir);assert.equal(a.actionState,0);
 for(const bad of [{...a,cachedBodyFrame:null},{...a,skill2:{}},{...a,pose:"attack"},{...a,frame:62},{...a,facing:1},{...a,inAir:false}])assert.equal(lane.step(bad,t(true),{action:"attackAIR"}),null);
 step(true,{action:"attackAIR"});assert.deepEqual([a.frame,a.actionState,a.actionLabel],[80,10,"跳砍"]);
 while(a.frame<85)step(i++%2===1);
 // This is a source component target, not an actual browser trace; the
 // warm idle successor is source-authentic after the prior hit has recovered.
 const target={...actor("ichigo",18.75,1,"p1",380),isTouchSide:false};
 const realOwner=a;
 if(!paidFinal){assert.equal(lane.contact(target,realOwner)?.boundary,"sakura-air-j-contact-boundary");lane.retire();continue;}
 assert.equal(lane.contact({...target,hitGap:4},realOwner),null);
 assert.equal(lane.contact({...target,isAllowBeHit:false},realOwner),null);
 assert.equal(lane.contact({...target,steel:true},realOwner)?.boundary,"sakura-air-j-contact-boundary");
 assert.equal(lane.contact({...target,isTouchSide:true},realOwner)?.boundary,"sakura-air-j-contact-boundary");
 assert.equal(lane.contact(target,{...realOwner,isTouchSide:false})?.boundary,"sakura-air-j-contact-boundary");
 assert.equal(lane.contact({...target,hp:40},realOwner)?.boundary,"sakura-air-j-contact-boundary");
 assert.equal(lane.contact(target,{...realOwner,skill2:{}})?.boundary,"sakura-air-j-contact-boundary");
 const airHit=lane.contact(target,realOwner);assert(airHit&&!airHit.boundary,JSON.stringify({airHit,owner:{x:a.x,y:a.y,frame:a.frame,side:a.isTouchSide}}));
 assert.deepEqual([airHit.sourceAction,airHit.window,airHit.hitVO.id,airHit.power,airHit.hpAfter,airHit.recoil,airHit.recoilDamping],["sakura-air-j",85,"tk",40,340,null,undefined]);
 assert.equal(stockHitEffectFreezeFrames(airHit.hitVO.hitType),3);
 assert.equal(beginArcadeSakuraLift({mission,entry,hit:{...airHit},victim:target}),null);
 const next=beginArcadeSakuraLift({mission,entry,hit:airHit,victim:target});assert(next);
 assert.deepEqual([next.hp,next.frame,next.vecX,next.vecY,next.suigetsuHurtHold,next.hitGap],[340,777,-4,8,18,4]);
 assert.equal(beginArcadeSakuraLift({mission,entry,hit:airHit,victim:target}),null);
 assert.equal(lane.contact(target,realOwner),null);lane.retire();
 }
}));

test("same-direction warm walking Sasuke accepts only his real sampled W+J after old velocity once",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const stage=resources.map.stage,entry=resources.p2.candidate;
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {openArcadeSasukeUpJStrike,ownsArcadeSasukeUpJ}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const actor=(id,x,facing,slot,frame,vecX)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX,vecY:0,vec2X:0,vec2Y:0,frame,child:0,cachedBodyFrame:frame,pose:"walk",active:"move",actionLabel:"走",actionState:0,hp:id==="sasuke"?420:480,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,qi:id==="sasuke"?9.8:15.2,energy:100});
 for(const d of [1,-1]){
   const orient=x=>d===1?x:1000-x;
   const a=actor("sasuke",orient(634.975),d,"p2",15,8*d),target=actor("ichigo",orient(685.175),d,"p1",12,6*d);
   const draw=(cpu=a,v=target)=>{let i=0;return sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu,target:v,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++i===3?.001:.999});};
   const command=draw();assert.equal(command.action,"skill2");assert.equal(command.inRange.skill2,true);assert(command.draws.find(r=>r.key==="skill2")?.pass);
   const currentTarget={...target,x:target.x+3*d};
   const options={resources,receipts,mission,entry,attacker:a,position:a,target:currentTarget,command,enabled:true};
   for(const bad of [{...options,command:{...command}},{...options,command:{action:"skill2"}},{...options,enabled:false},{...options,attacker:{...a,cachedBodyFrame:null}},{...options,attacker:{...a,frame:23}},{...options,attacker:{...a,actorSymbol:602}},{...options,attacker:{...a,x:a.x+d}},{...options,attacker:{...a,vecX:0}},{...options,attacker:{...a,vec2X:1}},{...options,target:{...currentTarget,facing:-d}},{...options,target:{...currentTarget,x:a.x-d*50}},{...options,target:{...currentTarget,cachedBodyFrame:null}}])assert.equal(openArcadeSasukeUpJStrike(bad),null);
   const lane=openArcadeSasukeUpJStrike(options);assert(lane,"true stock CPU walk grant was rejected");
   const init=lane.read();assert.deepEqual([init.frame,init.actionState,init.vecX,init.vecY,init.dampingX,init.x],[306,11,0,0,0,a.x+4*d]);
   assert.equal(openArcadeSasukeUpJStrike(options),null);
   const current=()=>({...a,...lane.read(),active:"sasuke-up-j",sasukeUpJ:lane,cachedBodyFrame:lane.read().frame});
   assert(ownsArcadeSasukeUpJ(current(),mission));
   const t=animation=>({stage,camera,animation,actionEnabled:true});
   const cues=[],frames=[],gains=[];let x=lane.read().x;
   for(let i=0;i<120&&lane.read().frame!==1;i++){
      const old=lane.read(),n=lane.step(current(),t(i%2===1),old.x);assert(n);frames.push(n.frame);cues.push(...n.soundIds);if(n.qiDelta)gains.push(n.qiDelta);
      if(n.frame>=306&&n.frame<309)assert.equal(n.x,x,"old walk cannot be charged again after original F306");
   }
   assert.deepEqual(gains,[10]);assert.deepEqual(cues,[155,53,50,53,155,53,115,118]);
   assert(frames.includes(312)&&frames.includes(341)&&frames.includes(355));assert.equal(lane.read().frame,1);lane.retire();
 }
},"sasuke"));

test("same-direction warm walking Sasuke accepts one true zhao3 draw and pays old movement before F454",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const stage=resources.map.stage,entry=resources.p2.candidate;
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {openArcadeSasukeZhao3,ownsArcadeSasukeZhao3}=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 const {openArcadeSasukeUpJStrike}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const actor=(id,x,facing,slot,frame,vecX)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,frame,child:0,cachedBodyFrame:frame,pose:"walk",active:"move",actionLabel:"走",actionState:0,hp:id==="sasuke"?420:500,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:id==="sasuke"?6.4:13.6,energy:100});
 for(const d of [1,-1]){
   const orient=x=>d===1?x:1000-x;
   const a=actor("sasuke",orient(503.7),d,"p2",10,8*d),target=actor("ichigo",orient(545.3),d,"p1",12,6*d);
   const draw=(which,cpu=a,v=target)=>{let i=0;return sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu,target:v,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++i===which?.001:.999});};
   const command=draw(5);assert.equal(command.action,"zhao3");assert.equal(command.inRange.zhao3,true);assert(command.draws.find(r=>r.key==="zhao3")?.pass);
   const currentTarget={...target,x:target.x+3*d};
   const options={resources,receipts,mission,entry,attacker:a,target:currentTarget,command,enabled:true,camera};
   for(const bad of [{...options,command:{...command}},{...options,command:{action:"zhao3"}},{...options,command:draw(3)},{...options,enabled:false},{...options,attacker:{...a,cachedBodyFrame:null}},{...options,attacker:{...a,frame:23}},{...options,attacker:{...a,actorSymbol:602}},{...options,attacker:{...a,x:a.x+d}},{...options,attacker:{...a,vecX:0}},{...options,attacker:{...a,vec2X:1}},{...options,target:{...currentTarget,facing:-d}},{...options,target:{...currentTarget,x:a.x-d*41}},{...options,target:{...currentTarget,cachedBodyFrame:null}}])assert.equal(openArcadeSasukeZhao3(bad),null);
   assert.equal(openArcadeSasukeUpJStrike(options),null,"a zhao3 sample cannot mint W+J");
   const lane=openArcadeSasukeZhao3(options);assert(lane,"true stock CPU walk zhao3 grant was rejected");
   const init=lane.read();assert.deepEqual([init.frame,init.actionState,init.vecX,init.vecY,init.dampingX,init.x],[454,11,0,0,0,a.x+4*d]);
   assert.equal(openArcadeSasukeZhao3(options),null);
   let owner={...a,...lane.read(),active:"sasuke-zhao3",sasukeZhao3:lane,cachedBodyFrame:lane.read().frame,grounded:!lane.read().inAir};
   assert(ownsArcadeSasukeZhao3(owner,mission));
   const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
   const frames=[],cues=[],gains=[];let sawBoundary=false;
   for(let i=0;i<90&&owner.pose==="attack";i++){
      const anim=i%2===1,n=lane.step(owner,t(anim));assert(n);owner={...owner,...n,active:"sasuke-zhao3",cachedBodyFrame:anim?n.frame:owner.cachedBodyFrame,grounded:!n.inAir};
      if(n.frame===455)assert.equal(n.x,init.x,"old walk cannot be charged again after F454");
      if(anim){frames.push(n.frame);cues.push(...n.soundIds);if(n.qiDelta)gains.push(n.qiDelta);}
      if(anim&&n.frame===460){
        const v={...currentTarget,x:owner.x+15*d,pose:"idle",frame:1,cachedBodyFrame:1,actionLabel:"站立",vecX:0,vecY:0};
        const rect=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);
        const box={x:rect.left,y:rect.top,width:rect.right-rect.left,height:rect.bottom-rect.top};
        assert.equal(lane.sample(owner,v,box)?.boundary,"sasuke-zhao3-contact-boundary");sawBoundary=true;
      }
   }
   assert(sawBoundary);assert.deepEqual(gains,[5]);assert.deepEqual(cues,[155,53,62,53]);
   assert(frames.includes(460)&&frames.includes(468)&&frames.includes(476));assert(["handoff","idle"].includes(owner.pose));lane.retire();
 }
},"sasuke"));

test("same signed walking Sasuke W+U pays the real F468 nonwall airborne terminal once",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}},module=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {beginArcadeSakuraLift,ownsArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const seed=(id,x,facing,slot)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,hp:id==="sasuke"?420:500,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:0,energy:100});
 for(const walking of [true,false]){
 const owner=walking?{...seed("sasuke",446.2,1,"p2"),pose:"walk",frame:16,cachedBodyFrame:16,actionLabel:"走",vecX:8,qi:6.4}:seed("sasuke",450.2,1,"p2");
 const target={...seed("ichigo",507.8,1,"p1"),pose:"walk",frame:22,cachedBodyFrame:22,actionLabel:"走",vecX:6,qi:13.6};
 let draw=0;const command=walking?sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu:owner,target,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++draw===5?.001:.999}):{action:"zhao3"};assert.equal(command.action,"zhao3");
 const lane=module.openArcadeSasukeZhao3({resources,receipts,mission,entry,attacker:owner,target:{...target,x:510.8},command,enabled:true,camera});assert(lane);
 let a={...owner,...lane.read(),active:"sasuke-zhao3",sasukeZhao3:lane},v=seed("ichigo",513.8,-1,"p1");
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=()=>{const r=lane.body(),s=lane.read(),q=body(v),b=r&&{x:r.left+a.x-s.x,y:r.top+a.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
  const props=(x,b,heavy)=>({...x,body:x.cachedBodyFrame===x.frame?b:null,heavy,fighterId:x.id,destroyed:false,isCross:false,speedPlus:.5});
  const p=resolveStockVillageBodyPush(props(v,q,3),props(a,b,3),{renderHit:true,gameSpeedPlus:.5},entry);if(p){v={...v,x:p.xA};a={...a,x:p.xB};}};
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 let first=null,second=null;
 const cues=[];
 for(let i=0;a.frame<468;i++){
  const animation=i%2===1;if(first)v=stepSuigetsuVictim(v,t(animation));
  const n=lane.step(a,t(animation));assert(n);a={...a,...n,active:"sasuke-zhao3",cachedBodyFrame:animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir};push();if(animation)cues.push(...n.soundIds);
  const sample=lane.sample(a,v,body(v));if(!sample)continue;
  if(first){second=sample;break;}
  assert.equal(sample.hitVO?.id,"zh3");assert.deepEqual([sample.frame,sample.wall,sample.hpAfter,sample.hurtVelocity.x,sample.hurtVelocity.y],[460,false,450,7,-13]);
  first=sample;v=beginArcadeSakuraLift({hit:first,mission,entry,victim:v});assert(v);
 }
 assert(first);assert(second,"actual F468 source rect");assert.deepEqual([v.frame,v.hurtAge,v.suigetsuHurtHold,v.hitGap,v.inAir,v.isTouchSide,v.hp,v.facing,a.facing,a.inAir],[784,8,24,0,true,false,450,-1,1,true]);
 if(!walking){assert.equal(second?.boundary,"sasuke-zhao3-followup-boundary");lane.retire();continue;}
 assert.equal(second?.hitVO?.id,"zh31","same paid source and real nonwall F468 must admit terminal fly");
 for(const [badOwner,badVictim] of [[{...a,isTouchSide:true},v],[{...a,facing:-1},v],[a,{...v,isTouchSide:true}],[a,{...v,facing:1}],[a,{...v,hurtAge:7}],[a,{...v,hitGap:1}],[a,{...v,isAllowBeHit:false}],[a,{...v,hp:60}],[a,{...v,currentHurtDamage:0}],[a,{...v,sakuraLift:{}}]]){
  const result=lane.sample(badOwner,badVictim,body(badVictim));assert(!result||result.boundary,"wrong surface/hurt source must not pay terminal");
 }
 assert.deepEqual([second.hpAfter,second.wall,second.recoil,second.recoilDamping,second.hurtVelocity.x,second.hurtVelocity.y],[390,false,null,undefined,10,-8]);
 assert.deepEqual(cues,[155,53,62,53]);
 const args={hit:second,mission,entry,victim:v,attacker:a};
 for(const bad of [{...args,hit:{...second}},{...args,victim:{...v}},{...args,attacker:{...a}},{...args,mission:{...mission}},{...args,victim:{...v,sakuraLift:{}}},{...args,attacker:{...a,sasukeZhao3:{}}}])assert.equal(module.beginArcadeSasukeZhao3Fly(bad),null);
 const q=module.beginArcadeSasukeZhao3Fly(args);assert(q);assert(module.ownsArcadeSasukeZhao1Fly(q,mission));assert.deepEqual([q.hp,q.frame,q.actionState,q.vecX,q.vecY,q.currentHurtDamage,q.hitGap],[390,777,22,10,-8,110,4]);
 assert.equal(module.beginArcadeSasukeZhao3Fly(args),null);assert.equal(lane.sample(a,v,body(v)),null);assert(!ownsArcadeSakuraLift(v,mission));
 let fly=q;const seen=new Set(),events=[];
 for(let i=0;i<360&&module.ownsArcadeSasukeZhao1Fly(fly,mission);i++){
   fly=module.stepArcadeSasukeZhao1Fly(fly,t(i%2===1));assert(fly);seen.add(fly.frame);if(i%2===1)events.push(...(fly.zhao3Events??[]));
 }
 assert.deepEqual([790,795,805,814,823,1].map(f=>seen.has(f)),[true,true,true,true,true,true]);assert.deepEqual([fly.hp,fly.currentHurtDamage,fly.active],[390,0,"move"]);
 assert.equal(events.filter(e=>e.type==="normal-floor"&&e.soundId===16).length,1);assert.equal(events.filter(e=>e.type==="low-floor"&&e.soundId===22).length,1);
 lane.retire();
 }
},"sasuke"));

test("same signed walking Sasuke W+U F460 hits a true nonwall same-direction retreat without turning victim",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}},module=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {beginArcadeSakuraLift,ownsArcadeSakuraLift,ownsArcadeSasukeZhao3FirstLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const actor=(id,x,slot,frame,vecX)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:-1,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame,child:0,cachedBodyFrame:frame,pose:"walk",active:"move",actionLabel:"走",actionState:0,hp:id==="sasuke"?340:400,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:id==="sasuke"?34.8:35.2,energy:100});
 for(const walking of [true,false]){
 const src=walking?actor("sasuke",179.8,"p2",18,-8):{...actor("sasuke",175.8,"p2",1,0),pose:"idle",actionLabel:"站立"},target=actor("ichigo",131.85,"p1",22,-6);
 let draw=0;const command=walking?sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu:src,target,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++draw===5?.001:.999}):{action:"zhao3"};assert.equal(command.action,"zhao3");
 let v={...target,x:128.85};
 const lane=module.openArcadeSasukeZhao3({resources,receipts,mission,entry,attacker:src,target:v,command,enabled:true,camera});assert(lane);
 let a={...src,...lane.read(),active:"sasuke-zhao3",sasukeZhao3:lane,cachedBodyFrame:src.frame};
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=()=>{const r=lane.body(),s=lane.read(),q=body(v),b=r&&{x:r.left+a.x-s.x,y:r.top+a.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
  const props=(x,b,heavy)=>({...x,body:x.cachedBodyFrame===x.frame?b:null,heavy,fighterId:x.id,destroyed:false,isCross:false,speedPlus:.5});
  const p=resolveStockVillageBodyPush(props(v,q,3),props(a,b,3),{renderHit:true,gameSpeedPlus:.5},entry);if(p){v={...v,x:p.xA};a={...a,x:p.xB};}};
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 for(let i=0;a.frame<460;i++){
  const animation=i%2===0,frame=animation?(v.frame===25?10:v.frame+1):v.frame;
  v={...v,x:v.x-3,frame,cachedBodyFrame:animation?frame:v.cachedBodyFrame};
  const n=lane.step(a,t(animation));assert(n);a={...a,...n,active:"sasuke-zhao3",cachedBodyFrame:animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir};push();
 }
 assert.deepEqual([a.frame,a.facing,a.inAir,a.isTouchSide,v.frame,v.facing,v.isTouchSide],[460,-1,true,false,12,-1,false]);
 const hit=lane.sample(a,v,body(v));if(!walking){assert.equal(hit?.boundary,"sasuke-zhao3-contact-boundary");lane.retire();continue;}assert.equal(hit?.hitVO?.id,"zh3","same direction authentic walking target marker must be paid");
 assert.deepEqual([hit.frame,hit.hpAfter,hit.wall,hit.recoil,hit.hurtVelocity.x,hit.hurtVelocity.y],[460,350,false,null,-7,-13]);
 for(const [badOwner,badVictim] of [[{...a,isTouchSide:true},v],[{...a,facing:1},v],[a,{...v,isTouchSide:true}],[a,{...v,vecX:0}],[a,{...v,pose:"idle",frame:1,cachedBodyFrame:1,vecX:0}],[a,{...v,hp:50}],[a,{...v,steel:true}],[a,{...v,isAllowBeHit:false}],[a,{...v,hitGap:1}]]){const bad=lane.sample(badOwner,badVictim,body(badVictim));assert(!bad||bad.boundary,"wrong surface/state should not mint same-direction hit");}
 assert.equal(stockHitEffectFreezeFrames(hit.hitVO.hitType),24);
 assert.equal(beginArcadeSakuraLift({hit:{...hit},mission,entry,victim:v}),null);
 const hurt=beginArcadeSakuraLift({hit,mission,entry,victim:v});assert(hurt);
 assert.deepEqual([hurt.hp,hurt.facing,hurt.frame,hurt.actionState,hurt.vecX,hurt.vecY,hurt.suigetsuHurtHold,hurt.hitGap,hurt.currentHurtDamage],[350,-1,777,21,-7,-13,24,4,50]);
 assert(ownsArcadeSakuraLift(hurt,mission));assert(ownsArcadeSasukeZhao3FirstLift(hurt,mission,entry,a));
 assert.equal(beginArcadeSakuraLift({hit,mission,entry,victim:v}),null);
 assert.equal(lane.sample(a,v,body(v)),null);lane.retire();
 }
},"sasuke"));

test("same signed leftward retreat W+U first hurt authorizes F468 true open fly with original forced facing",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}},module=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {beginArcadeSakuraLift,ownsArcadeSakuraLift,ownsArcadeSasukeZhao3FirstLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const actor=(id,x,slot,frame,vecX)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:-1,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame,child:0,cachedBodyFrame:frame,pose:"walk",active:"move",actionLabel:"走",actionState:0,hp:id==="sasuke"?420:480,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:id==="sasuke"?9.8:15.2,energy:100});
 const src=actor("sasuke",236.2,"p2",14,-8),target=actor("ichigo",197.35,"p1",11,-6);
 let draw=0;const command=sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu:src,target,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++draw===5?.001:.999});assert.equal(command.action,"zhao3");
 let v={...target,x:194.35};
 const lane=module.openArcadeSasukeZhao3({resources,receipts,mission,entry,attacker:src,target:v,command,enabled:true,camera});assert(lane);
 let a={...src,...lane.read(),active:"sasuke-zhao3",sasukeZhao3:lane,cachedBodyFrame:src.frame};
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=()=>{const r=lane.body(),s=lane.read(),q=body(v),b=r&&{x:r.left+a.x-s.x,y:r.top+a.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
  const props=(x,b,heavy)=>({...x,body:x.cachedBodyFrame===x.frame?b:null,heavy,fighterId:x.id,destroyed:false,isCross:false,speedPlus:.5});
  const p=resolveStockVillageBodyPush(props(v,q,3),props(a,b,3),{renderHit:true,gameSpeedPlus:.5},entry);if(p){v={...v,x:p.xA};a={...a,x:p.xB};}};
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 let first=null,second=null;
 const cues=[];
 for(let i=0;a.frame<468;i++){
  const animation=i%2===0;
  if(first)v=stepSuigetsuVictim(v,t(animation));
  else{const frame=animation?(v.frame===25?10:v.frame+1):v.frame;v={...v,x:v.x-3,frame,cachedBodyFrame:animation?frame:v.cachedBodyFrame};}
  const n=lane.step(a,t(animation));assert(n);a={...a,...n,active:"sasuke-zhao3",cachedBodyFrame:animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir};push();if(animation)cues.push(...n.soundIds);
  const sample=lane.sample(a,v,body(v));if(!sample)continue;
  if(first){second=sample;break;}
  assert.equal(sample.hitVO?.id,"zh3");assert.deepEqual([sample.frame,sample.hpAfter,sample.wall,sample.hurtVelocity.x,sample.hurtVelocity.y],[460,430,false,-7,-13]);
  first=sample;v=beginArcadeSakuraLift({hit:first,mission,entry,victim:v});assert(v);assert.equal(v.facing,-1);
 }
 assert(first);assert(second,"actual source F468 signed rectangle");
 assert.deepEqual([v.frame,v.hurtAge,v.suigetsuHurtHold,v.hitGap,v.inAir,v.isTouchSide,v.hp,v.facing,a.facing,a.inAir],[784,8,24,0,true,false,430,-1,-1,true]);
 assert.equal(second?.hitVO?.id,"zh31","same paid leftward rear and true open F468 must admit terminal fly");
 assert.deepEqual([second.hpAfter,second.wall,second.recoil,second.recoilDamping,second.hurtVelocity.x,second.hurtVelocity.y],[370,false,null,undefined,-10,-8]);
 assert.equal(stockHitEffectFreezeFrames(second.hitVO.hitType),24);assert.deepEqual(cues,[155,53,62,53]);
 for(const [badOwner,badVictim] of [[{...a,isTouchSide:true},v],[{...a,facing:1},v],[a,{...v,isTouchSide:true}],[a,{...v,facing:1}],[a,{...v,hurtAge:7}],[a,{...v,hitGap:1}],[a,{...v,hp:60}],[a,{...v,currentHurtDamage:0}],[a,{...v,sakuraLift:{}}]]){
  const result=lane.sample(badOwner,badVictim,body(badVictim));assert(!result||result.boundary,"invalid current source/wall/direction cannot pay terminal");
 }
 const args={hit:second,mission,entry,victim:v,attacker:a};
 for(const bad of [{...args,hit:{...second}},{...args,victim:{...v}},{...args,attacker:{...a}},{...args,mission:{...mission}},{...args,victim:{...v,sakuraLift:{}}},{...args,attacker:{...a,sasukeZhao3:{}}}])assert.equal(module.beginArcadeSasukeZhao3Fly(bad),null);
 assert(ownsArcadeSasukeZhao3FirstLift(v,mission,entry,a));
 assert(!ownsArcadeSasukeZhao3FirstLift({...v,facing:1},mission,entry,a));
 const q=module.beginArcadeSasukeZhao3Fly(args);assert(q);assert(module.ownsArcadeSasukeZhao1Fly(q,mission));assert.deepEqual([q.hp,q.frame,q.actionState,q.facing,q.vecX,q.vecY,q.currentHurtDamage,q.hitGap],[370,777,22,1,-10,-8,110,4]);assert.equal(q.zhao3Events[0].soundId,2);
 assert.equal(module.beginArcadeSasukeZhao3Fly(args),null);assert.equal(lane.sample(a,v,body(v)),null);assert(!ownsArcadeSakuraLift(v,mission));
 let fly=q;const seen=new Set(),events=[];
 for(let i=0;i<360&&module.ownsArcadeSasukeZhao1Fly(fly,mission);i++){fly=module.stepArcadeSasukeZhao1Fly(fly,t(i%2===1));assert(fly);seen.add(fly.frame);if(i%2===1)events.push(...(fly.zhao3Events??[]));}
 assert.deepEqual([790,795,805,814,823,1].map(f=>seen.has(f)),[true,true,true,true,true,true]);assert.deepEqual([fly.hp,fly.currentHurtDamage,fly.active],[370,0,"move"]);
 assert.equal(events.filter(e=>e.type==="normal-floor"&&e.soundId===16).length,1);assert.equal(events.filter(e=>e.type==="low-floor"&&e.soundId===22).length,1);
 lane.retire();
},"sasuke"));


test("real opposite-direction opening walks authorize only sampled Sasuke zhao3 and each actual old step",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const stage=resources.map.stage,entry=resources.p2.candidate;
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {openArcadeSasukeZhao3}=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 const {openArcadeSasukeUpJStrike}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const actor=(id,x,facing,frame)=>({id,actorSymbol:id==="sasuke"?548:642,slot:id==="sasuke"?"p2":"p1",x,y:570,facing,alive:true,
   grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,vecX:(id==="sasuke"?8:6)*facing,vecY:0,vec2X:0,vec2Y:0,
   dampingX:0,dampingY:0,frame,child:0,cachedBodyFrame:frame,pose:"walk",active:"move",actionLabel:"走",actionState:0,
   hp:500,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,
   gravity:4,isFighter:true,isApplyG:true,qi:0,energy:100});
 for(const d of [-1,1]){
   const mx=x=>d===-1?x:1000-x;
   // Natural T18 CPU owner x577.1 and T19 player x425.1 after its owed old +3 step.
   const a=actor("sasuke",mx(577.1),d,18),target=actor("ichigo",mx(422.1),-d,19);
   const sample=(draw,cpu=a,v=target)=>{let i=0;return sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu,target:v,
       moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++i===draw?.001:.999});};
   const command=sample(5);assert.equal(command.action,"zhao3");assert.equal(command.inRange.zhao3,true);assert(command.draws.find(r=>r.key==="zhao3")?.pass);
   const currentTarget={...target,x:target.x+3*target.facing};
   const options={resources,receipts,mission,entry,attacker:a,target:currentTarget,command,enabled:true,camera};
   for(const bad of [{...options,command:{...command}},{...options,command:{action:"zhao3"}},{...options,enabled:false},
     {...options,attacker:{...a,cachedBodyFrame:null}},{...options,attacker:{...a,x:a.x+d}},
     {...options,target:{...currentTarget,facing:d,vecX:6*d}},{...options,target:{...currentTarget,x:target.x+3*d}},
     {...options,target:{...currentTarget,isTouchSide:true}},{...options,target:{...currentTarget,cachedBodyFrame:null}},
     {...options,target:{...currentTarget,hp:499}},{...options,target:{...currentTarget,vecX:0}}])assert.equal(openArcadeSasukeZhao3(bad),null);
   const lane=openArcadeSasukeZhao3(options);assert(lane,"true opposite-direction original zhao3 draw was rejected");
   const init=lane.read();assert.deepEqual([init.frame,init.actionState,init.vecX,init.vecY,init.x],[454,11,0,0,a.x+4*d]);
   assert.equal(openArcadeSasukeZhao3(options),null,"old sampled command must not be replayable");
   assert.equal(openArcadeSasukeUpJStrike({...options,position:a}),null,"zhao3 command cannot be used for W+J");
   let owner={...a,...init,active:"sasuke-zhao3",sasukeZhao3:lane,cachedBodyFrame:454,grounded:true};
   const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
   const frames=[],cues=[],gains=[];
   for(let i=0;i<90&&owner.pose==="attack";i++){
      const anim=i%2===1,n=lane.step(owner,t(anim));assert(n);owner={...owner,...n,active:"sasuke-zhao3",cachedBodyFrame:anim?n.frame:owner.cachedBodyFrame,grounded:!n.inAir};
      if(n.frame===455)assert.equal(n.x,init.x,"old walk must not be paid twice");
      if(anim){frames.push(n.frame);cues.push(...n.soundIds);if(n.qiDelta)gains.push(n.qiDelta);}
   }
   assert.deepEqual(gains,[5]);assert.deepEqual(cues,[155,53,62,53]);
   assert(frames.includes(460)&&frames.includes(468)&&frames.includes(476));assert(["handoff","idle"].includes(owner.pose));lane.retire();
 }
},"sasuke"));


test("opposite warm walk Sasuke pays F468 leftward nonwall true same-cast terminal without owner recoil",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}},module=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {beginArcadeSakuraLift,ownsArcadeSakuraLift,ownsArcadeSasukeZhao3FirstLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const actor=(id,x,slot,frame,face,vecX)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:face,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,
   vecX,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame,child:0,cachedBodyFrame:frame,pose:"walk",active:"move",actionLabel:"走",actionState:0,
   hp:500,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:0,energy:100});
 for(const walking of [true,false]){
 // Actual near fixture T28 sampled warm left approach / right target. T29 enters F454.
 const src=walking?actor("sasuke",537.1,"p2",10,-1,-8):{...actor("sasuke",533.1,"p2",1,-1,0),pose:"idle",actionLabel:"站立"},
   target=actor("ichigo",452.1,"p1",24,1,6);
 let draw=0;const command=walking?sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu:src,target,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++draw===5?.001:.999}):{action:"zhao3"};assert.equal(command.action,"zhao3");
 let v={...target,x:455.1};
 const lane=module.openArcadeSasukeZhao3({resources,receipts,mission,entry,attacker:src,target:v,command,enabled:true,camera});assert(lane);
 let a={...src,...lane.read(),active:"sasuke-zhao3",sasukeZhao3:lane,cachedBodyFrame:src.frame};
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=()=>{const r=lane.body(),s=lane.read(),q=body(v),b=r&&{x:r.left+a.x-s.x,y:r.top+a.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
  const props=(x,b,heavy)=>({...x,body:x.cachedBodyFrame===x.frame?b:null,heavy,fighterId:x.id,destroyed:false,isCross:false,speedPlus:.5});
  const p=resolveStockVillageBodyPush(props(v,q,3),props(a,b,3),{renderHit:true,gameSpeedPlus:.5},entry);if(p){v={...v,x:p.xA};a={...a,x:p.xB};}};
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 let first=null,second=null;const cues=[];
 for(let i=0;a.frame<468;i++){
  const animation=i%2===0;
  if(first)v=stepSuigetsuVictim(v,t(animation));
  else if(i===0)v={...v,x:v.x+3,frame:25,cachedBodyFrame:25};
  else if(i===1)v={...v,x:v.x+3,pose:"idle",actionLabel:"站立",frame:1,cachedBodyFrame:1,vecX:0};
  const n=lane.step(a,t(animation));assert(n);a={...a,...n,active:"sasuke-zhao3",cachedBodyFrame:animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir};push();if(animation)cues.push(...n.soundIds);
  const sample=lane.sample(a,v,body(v));if(!sample)continue;
  if(first){second=sample;break;}
  assert.equal(sample.hitVO?.id,"zh3");assert.deepEqual([sample.frame,sample.hpAfter,sample.wall,sample.hurtVelocity.x,sample.hurtVelocity.y],[460,450,false,-7,-13]);
  first=sample;v=beginArcadeSakuraLift({hit:first,mission,entry,victim:v});assert(v);assert.equal(v.facing,1);
 }
 assert(first);assert(second,"real signed F468 rectangle must intersect current first-hurt body");
 assert.deepEqual([v.frame,v.hurtAge,v.suigetsuHurtHold,v.hitGap,v.inAir,v.isTouchSide,v.hp,v.facing,a.facing,a.inAir],[784,8,24,0,true,false,450,1,-1,true]);
 if(!walking){assert.equal(second?.boundary,"sasuke-zhao3-followup-boundary","stationary entrance must not mint opposing walking receipt");lane.retire();continue;}
 assert.equal(second?.hitVO?.id,"zh31","authentic opposing walking and signed first hurt must permit nonwall leftward terminal");
 assert.deepEqual([second.hpAfter,second.wall,second.recoil,second.recoilDamping,second.hurtVelocity.x,second.hurtVelocity.y],[390,false,null,undefined,-10,-8]);
 assert.equal(stockHitEffectFreezeFrames(second.hitVO.hitType),24);assert.deepEqual(cues,[155,53,62,53]);
 for(const [badOwner,badVictim] of [[{...a,isTouchSide:true},v],[{...a,facing:1},v],[a,{...v,isTouchSide:true}],[a,{...v,facing:-1}],[a,{...v,hurtAge:7}],[a,{...v,hitGap:1}],[a,{...v,hp:60}],[a,{...v,currentHurtDamage:0}],[a,{...v,sakuraLift:{}}]]){
   const result=lane.sample(badOwner,badVictim,body(badVictim));assert(!result||result.boundary,"invalid surface/body/private first lift must not pay terminal");
 }
 const args={hit:second,mission,entry,victim:v,attacker:a};
 for(const bad of [{...args,hit:{...second}},{...args,victim:{...v}},{...args,attacker:{...a}},{...args,mission:{...mission}},{...args,victim:{...v,sakuraLift:{}}},{...args,attacker:{...a,sasukeZhao3:{}}}])assert.equal(module.beginArcadeSasukeZhao3Fly(bad),null);
 assert(ownsArcadeSasukeZhao3FirstLift(v,mission,entry,a));
 const q=module.beginArcadeSasukeZhao3Fly(args);assert(q);assert(module.ownsArcadeSasukeZhao1Fly(q,mission));
 assert.deepEqual([q.hp,q.frame,q.actionState,q.facing,q.vecX,q.vecY,q.currentHurtDamage,q.hitGap],[390,777,22,1,-10,-8,110,4]);
 assert.equal(module.beginArcadeSasukeZhao3Fly(args),null);assert.equal(lane.sample(a,v,body(v)),null);assert(!ownsArcadeSakuraLift(v,mission));
 let fly=q;const seen=new Set(),events=[];
 for(let i=0;i<360&&module.ownsArcadeSasukeZhao1Fly(fly,mission);i++){fly=module.stepArcadeSasukeZhao1Fly(fly,t(i%2===1));assert(fly);seen.add(fly.frame);if(i%2===1)events.push(...(fly.zhao3Events??[]));}
 assert.deepEqual([790,795,805,814,823,1].map(f=>seen.has(f)),[true,true,true,true,true,true]);assert.deepEqual([fly.hp,fly.currentHurtDamage,fly.active],[390,0,"move"]);
 assert.equal(events.filter(e=>e.type==="normal-floor"&&e.soundId===16).length,1);assert.equal(events.filter(e=>e.type==="low-floor"&&e.soundId===22).length,1);
 lane.retire();
 }
},"sasuke"));


test("signed ordinary Sasuke skill1 admits actual sampled warm F1 and original steel/clock/geometry",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const {isOriginalSasukeDownJ}=await import(origin+"/core/original-stock-sasuke-down-j.mjs");
 assert(isOriginalSasukeDownJ(entry.arcadeSasukeDownJ),"Mode20 ordinary P2 must load authentic signed F269 S+J");
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {openArcadeSasukeDownJ,ownsArcadeSasukeDownJ}=await import(origin+"/core/stock-arcade-sasuke-down-j.mjs");
 const actor=(id,x,facing,slot)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,
  hp:id==="sasuke"?92:150,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,qi:id==="sasuke"?114.3:123.2,energy:100});
 for(const dir of [-1,1]){
  const mx=x=>dir===-1?x:1000-x;
  const a=actor("sasuke",mx(69.88),dir,"p2"),v=actor("ichigo",mx(41.87),-dir,"p1");
  let draw=0;const command=sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu:a,target:v,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++draw===3?.001:.999});
  assert.equal(command.action,"skill1");assert(command.inRange.skill1);assert(command.draws.find(r=>r.key==="skill1")?.pass);
  const args={resources,receipts,mission,entry,attacker:a,target:v,command,enabled:true};
  for(const bad of [{...args,enabled:false},{...args,command:{...command}},{...args,command:{action:"skill1"}},{...args,entry:{...entry}},{...args,attacker:{...a,cachedBodyFrame:null}},{...args,attacker:{...a,hp:91}},{...args,target:{...v,facing:dir}},{...args,target:{...v,isTouchSide:true}}])assert.equal(openArcadeSasukeDownJ(bad),null);
  const lane=openArcadeSasukeDownJ(args);assert(lane);assert.equal(openArcadeSasukeDownJ(args),null);
  let owner={...a,...lane.read(),active:"sasuke-down-j",sasukeDownJ:lane,cachedBodyFrame:269};
  assert(ownsArcadeSasukeDownJ(owner,mission));assert.deepEqual([owner.frame,owner.qiDelta,owner.vecX,owner.steelBody],[269,0,0,false]);
  assert(!ownsArcadeSasukeDownJ({...owner,sasukeDownJ:{...lane}},mission));
  const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
  const cues=[],gains=[],steel=[],shadows=[],shines=[],borders=[];
  for(let i=0;i<65&&owner.pose==="attack";i++){
   const anim=i%2===1,n=lane.step(owner,t(anim),owner.x);assert(n);owner={...owner,...n,active:"sasuke-down-j",cachedBodyFrame:anim?n.frame:owner.cachedBodyFrame};
   if(!anim)continue;
   if(n.soundId)cues.push(n.soundId);if(n.qiDelta)gains.push(n.qiDelta);if(n.steelBody)steel.push(n.frame);if(n.shadow)shadows.push(n.frame);if(n.shine)shines.push(n.frame);
   if(n.frame===277)assert.deepEqual([n.vecX,n.dampingX],[20*dir,.8]);
   if(n.frame===287)assert.equal(n.actionState,40);
   if(n.frame>=279&&n.frame<=282){
    const target={...v,x:owner.x+10*dir},rect=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(1),target);
    const hit=lane.contact(owner,target,{x:rect.left,y:rect.top,width:rect.right-rect.left,height:rect.bottom-rect.top});if(hit)borders.push([n.frame,hit.boundary,hit.hitVO.power]);
   }
  }
  assert.deepEqual(cues,[115,118]);assert.deepEqual(gains,[10]);assert.deepEqual(steel,Array.from({length:10},(_,i)=>277+i));assert.deepEqual(shadows,Array.from({length:12},(_,i)=>277+i));assert.deepEqual(shines,[279]);assert(borders.length>0);assert(borders.every(([,b,p])=>b==="sasuke-down-j-contact-boundary"&&p===110));assert.equal(owner.frame,1);
  lane.retire();assert(!ownsArcadeSasukeDownJ(owner,mission));
 }
},"sasuke"));


test("original ordinary Sasuke F279 S+J pays signed living nonwall Type9 once and recovers",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {openArcadeSasukeDownJ,ownsArcadeSasukeDownJ}=await import(origin+"/core/stock-arcade-sasuke-down-j.mjs");
 const flyModule=await import(origin+"/core/stock-arcade-sasuke-up-j-fly.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const actor=(id,x,facing,slot)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,
  hp:id==="sasuke"?420:480,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:id==="sasuke"?9.8:15.2,energy:100});
 // Truthful source model of the real T267 warm stationary entry and stock push.
 let a=actor("sasuke",102.435,-1,"p2"),v=actor("ichigo",54.115,1,"p1");
 let draw=0;const command=sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu:a,target:v,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++draw===3?.001:.999});assert.equal(command.action,"skill1");
 const lane=openArcadeSasukeDownJ({resources,receipts,mission,entry,attacker:a,target:v,command,enabled:true});assert(lane);
 a={...a,...lane.read(),active:"sasuke-down-j",sasukeDownJ:lane,cachedBodyFrame:1};
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const push=()=>{const r=lane.body(),s=lane.read(),q=body(v),b=r&&{x:r.left+a.x-s.x,y:r.top+a.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
  const props=(x,b)=>({...x,body:x.cachedBodyFrame===x.frame?b:null,heavy:3,fighterId:x.id,destroyed:false,isCross:false,speedPlus:.5});
  const p=resolveStockVillageBodyPush(props(v,q),props(a,b),{renderHit:true,gameSpeedPlus:.5},entry);if(p){v={...v,x:p.xA};a={...a,x:p.xB};}};
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 let hit=null;const cues=[],gains=[];
 for(let i=0;a.frame<279;i++){
   const anim=i%2===0,n=lane.step(a,t(anim),a.x);assert(n);a={...a,...n,steel:n.steelBody,active:"sasuke-down-j",cachedBodyFrame:anim?n.frame:a.cachedBodyFrame};push();
   if(anim){if(n.soundId)cues.push(n.soundId);if(n.qiDelta)gains.push(n.qiDelta);}
   const contact=lane.contact(a,v,body(v));if(contact){hit=contact;break;}
 }
 assert(hit,"signed F279 actually intersects warm living ground body");assert.equal(hit?.hitVO?.id,"kj1");
 assert.equal(hit.sourceAction,"sasuke-down-j","first real Type9 must not remain an unfinished boundary");
 assert.deepEqual([hit.frame,hit.hpBefore,hit.hpAfter,hit.power,hit.hitVO.hitType,hit.hitVO.hitx,hit.hitVO.hity,hit.hitVO.hurtType,hit.wall,hit.recoil,hit.hurtVelocity.x,hit.hurtVelocity.y],[279,480,370,110,9,6,0,1,false,null,-6,0]);
 assert.equal(a.steel,true);assert.equal(a.shadow,true);assert.deepEqual(gains,[10]);assert.deepEqual(cues,[115,118]);assert.equal(stockHitEffectFreezeFrames(hit.hitVO.hitType),24);
 for(const [owner,target] of [[{...a,steel:false},v],[{...a,isTouchSide:true},v],[a,{...v,isTouchSide:true}],[a,{...v,steel:true}],[a,{...v,defending:true}],[a,{...v,hp:110}],[a,{...v,cachedBodyFrame:null}],[a,{...v,hitGap:1}],[a,{...v,actionState:21,pose:"hurt"}]]){
   const bad=lane.contact(owner,target,body(target));assert(!bad||bad.boundary,"wrong or unsupported true-collision surface cannot mint signed paid hit");
 }
 const args={hit,mission,entry,attacker:a,victim:v};
 for(const bad of [{...args,hit:{...hit}},{...args,attacker:{...a}},{...args,victim:{...v}},{...args,mission:{...mission}},{...args,timeoutHpLocked:true}])assert.equal(flyModule.beginArcadeSasukeDownJFly(bad),null);
 let fly=flyModule.beginArcadeSasukeDownJFly(args);assert(fly);
 assert(flyModule.ownsArcadeSasukeUpJFly(fly,mission));assert.deepEqual([fly.hp,fly.frame,fly.actionState,fly.facing,fly.vecX,fly.vecY,fly.currentHurtDamage,fly.hitGap],[370,777,22,1,-6,0,110,4]);
 assert.equal(flyModule.beginArcadeSasukeDownJFly(args),null);assert.equal(lane.contact(a,v,body(v)),null);
 const seen=new Set(),events=[];
 for(let i=0;i<360&&(flyModule.ownsArcadeSasukeUpJFly(fly,mission)||a.frame!==1);i++){
   const anim=i%2===1;
   if(a.frame!==1){const n=lane.step(a,t(anim),a.x);assert(n);a={...a,...n,steel:n.steelBody,active:"sasuke-down-j",cachedBodyFrame:anim?n.frame:a.cachedBodyFrame};assert.equal(lane.contact(a,v,body(v)),null);}
   if(flyModule.ownsArcadeSasukeUpJFly(fly,mission)){fly=flyModule.stepArcadeSasukeUpJFly(fly,t(anim));assert(fly);seen.add(fly.frame);if(anim)events.push(...(fly.zhao3Events??[]));}
 }
 assert.deepEqual([790,795,805,814,823,1].map(f=>seen.has(f)),[true,true,true,true,true,true]);assert.deepEqual([fly.hp,fly.currentHurtDamage,fly.active,a.frame,a.steel],[370,0,"move",1,false]);
 assert.equal(events.filter(e=>e.type==="normal-floor"&&e.soundId===16).length,1);assert.equal(events.filter(e=>e.type==="low-floor"&&e.soundId===22).length,1);
 lane.retire();
},"sasuke"));


test("Sakura W+J F315 true rightwall same-facing grounded walk pays original first-window once",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const {openArcadeSakuraSpecialStrike,ownsArcadeSakuraSpecialWallHit,beginArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const stage=resources.map.stage,entry=resources.p2.candidate,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const actor=(id,x,face,slot,hp)=>({id,actorSymbol:id==="sakura"?629:642,slot,x,y:570,facing:face,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,
  hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true});
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 const make=()=>{
   const seed=actor("sakura",stage.right-37.25,1,"p2",220),strike=openArcadeSakuraSpecialStrike({resources,receipts,mission,entry,attacker:seed,command:{action:"skill2"},enabled:true});
   assert(strike);let a={...seed,...strike.read(),skill2:strike};
   for(let i=0;a.frame<315;i++){const animation=i%2===1,n=strike.step(a,t(animation));assert(n);a={...a,...n,skill2:strike,cachedBodyFrame:animation?n.frame:a.cachedBodyFrame};}
   assert.deepEqual([a.frame,a.actionState,a.facing,a.vecX,a.grounded,a.isTouchSide],[315,11,1,6,true,false]);
   return {strike,a};
 };
 const v={...actor("ichigo",stage.right-7,1,"p1",260),pose:"walk",frame:17,cachedBodyFrame:17,vecX:6,isTouchSide:true};
 const {strike,a}=make(),h=strike.contact(v,a);assert(h,"true first-window collision at natural rightwall body");
 assert.deepEqual([h.window,h.frame,h.power,h.hitVO.id,h.hitVO.hitType,h.hpAfter,h.wall],[315,315,30,"kj21",2,230,true]);
 assert(ownsArcadeSakuraSpecialWallHit(h,mission,entry,v,a),"true signed same-facing rightwall first window must pay");
 assert.equal(h.recoil,-6*1.4);assert.equal(h.recoilDamping,.3*.5*6);
 assert.equal(ownsArcadeSakuraSpecialWallHit({...h},mission,entry,v,a),false);
 assert.equal(ownsArcadeSakuraSpecialWallHit(h,{...mission},entry,v,a),false);
 assert.equal(ownsArcadeSakuraSpecialWallHit(h,mission,entry,{...v},a),false);
 assert.equal(ownsArcadeSakuraSpecialWallHit(h,mission,entry,v,{...a,skill2:{}}),false);
 const hurt=beginArcadeSakuraLift({hit:h,mission,entry,victim:v});assert(hurt);
 assert.deepEqual([hurt.hp,hurt.frame,hurt.facing,hurt.actionState,hurt.hitGap,hurt.vecX,hurt.vecY,hurt.suigetsuHurtHold],[230,777,1,21,4,6,-7,15]);
 assert.equal(stockHitEffectFreezeFrames(h.hitVO.hitType),3);assert.equal(beginArcadeSakuraLift({hit:h,mission,entry,victim:v}),null);
 assert.equal(strike.contact(v,a),null);strike.retire();
 for(const bad of [{...v,facing:-1,vecX:-6},{...v,pose:"idle",frame:1,cachedBodyFrame:1,vecX:0},{...v,vecX:0},{...v,hp:30},{...v,defending:true}]){
   const other=make(),q=other.strike.contact(bad,other.a);
   if(q){assert.equal(ownsArcadeSakuraSpecialWallHit(q,mission,entry,bad,other.a),false);assert.equal(beginArcadeSakuraLift({hit:q,mission,entry,victim:bad}),null);}
   other.strike.retire();
 }
 const forged=make(),badOwner={...forged.a,vecX:0};
 const q=forged.strike.contact(v,badOwner);if(q)assert.equal(ownsArcadeSakuraSpecialWallHit(q,mission,entry,v,badOwner),false);forged.strike.retire();
}));


test("Sakura rightwall same-facing actual F315 first payment authorizes F323 warm airborne same-cast rehit",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const {openArcadeSakuraSpecialStrike,ownsArcadeSakuraSpecialWallHit,beginArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const stage=resources.map.stage,entry=resources.p2.candidate,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const actor=(id,x,face,slot,hp)=>({id,actorSymbol:id==="sakura"?629:642,slot,x,y:570,facing:face,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,
  hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true});
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const make=()=>{
  const seed=actor("sakura",stage.right-40.4,1,"p2",500),strike=openArcadeSakuraSpecialStrike({resources,receipts,mission,entry,attacker:seed,command:{action:"skill2"},enabled:true});
  assert(strike);let a={...seed,...strike.read(),skill2:strike};
  let v={...actor("ichigo",stage.right-7,1,"p1",500),pose:"walk",frame:13,cachedBodyFrame:13,vecX:6,isTouchSide:true};
  const step=anim=>{const n=strike.step(a,t(anim));assert(n);a={...a,...n,skill2:strike,cachedBodyFrame:anim?n.frame:a.cachedBodyFrame};};
  const push=()=>{const r=strike.body(),s=strike.read(),q=body(v),b=r&&{x:r.left+a.x-s.x,y:r.top+a.y-s.y,width:r.right-r.left,height:r.bottom-r.top};
    const props=(x,b,heavy)=>({...x,body:x.cachedBodyFrame===x.frame?b:null,heavy,fighterId:x.id,destroyed:false,isCross:false,speedPlus:.5});
    const p=resolveStockVillageBodyPush(props(v,q,3),props(a,b,2),{renderHit:true,gameSpeedPlus:.5},entry);if(p){v={...v,x:p.xA};a={...a,x:p.xB};}};
  for(let i=0;a.frame<315;i++)step(i%2===1);
  const first=strike.contact(v,a);assert(first);assert(ownsArcadeSakuraSpecialWallHit(first,mission,entry,v,a));
  assert.deepEqual([first.frame,first.hpAfter,first.wall,first.recoil],[315,470,true,-8.399999999999999]);
  v=beginArcadeSakuraLift({hit:first,mission,entry,victim:v});assert(v);
  a={...a,vec2X:first.recoil,damping2X:first.recoilDamping};
  const onward=frame=>{for(let i=0;a.frame<frame;i++){const anim=i%2===1;v=stepSuigetsuVictim(v,t(anim));step(anim);push();}};
  onward(323);
  return {strike,read:()=>({a,v}),replace:(aa,vv)=>{a=aa;v=vv;},onward};
 };
 const live=make(),{a,v}=live.read();
 assert.deepEqual([a.frame,a.facing,a.actionState,a.isTouchSide,a.grounded,v.frame,v.hurtAge,v.suigetsuHurtHold,v.hitGap,v.hp,v.facing,v.inAir,v.isTouchSide],[323,1,11,false,true,784,8,15,0,470,1,true,true]);
 const h=live.strike.contact(v,a);assert(h,"real source F323 rectangle after first paid wall");
 assert.deepEqual([h.window,h.frame,h.hpAfter,h.power,h.wall],[323,323,440,30,true]);
 assert(ownsArcadeSakuraSpecialWallHit(h,mission,entry,v,a),"same-facing rightwall F323 must consume own paid F315");
 assert.equal(h.recoil,-6*1.4);assert.equal(h.recoilDamping,.3*.5*6);
 for(const [badHit,badMission,badTarget,badOwner] of [[{...h},mission,v,a],[h,{...mission},v,a],[h,mission,{...v},a],[h,mission,v,{...a,skill2:{}}]])assert(!ownsArcadeSakuraSpecialWallHit(badHit,badMission,entry,badTarget,badOwner));
 const next=beginArcadeSakuraLift({hit:h,mission,entry,victim:v});assert(next);
 assert.deepEqual([next.hp,next.frame,next.facing,next.vecX,next.vecY,next.suigetsuHurtHold,next.hitGap],[440,777,1,6,-4,15,4]);
 assert.equal(stockHitEffectFreezeFrames(h.hitVO.hitType),3);
 assert.equal(beginArcadeSakuraLift({hit:h,mission,entry,victim:v}),null);assert.equal(live.strike.contact(v,a),null);
 live.replace({...a,vec2X:h.recoil,damping2X:h.recoilDamping},next);
 live.onward(329);const thirdState=live.read(),third=live.strike.contact(thirdState.v,thirdState.a);
 assert(third,"real same-cast F329 source overlap reaches existing final window");
 assert.deepEqual([thirdState.v.frame,thirdState.v.hurtAge,thirdState.v.facing,thirdState.v.isTouchSide,thirdState.a.frame],[783,6,1,true,329]);
 assert.deepEqual([third.window,third.frame,third.power,third.hpAfter,third.wall,third.recoil],[329,329,60,380,true,-4*1.4]);
 assert(ownsArcadeSakuraSpecialWallHit(third,mission,entry,thirdState.v,thirdState.a));
 const thirdHurt=beginArcadeSakuraLift({hit:third,mission,entry,victim:thirdState.v});assert(thirdHurt);
 assert.deepEqual([thirdHurt.hp,thirdHurt.facing,thirdHurt.vecX,thirdHurt.vecY,thirdHurt.suigetsuHurtHold],[380,1,4,-8,18]);
 assert.equal(stockHitEffectFreezeFrames(third.hitVO.hitType),24);
 live.strike.retire();
 for(const change of [x=>({...x,facing:-1}),x=>({...x,hurtAge:7}),x=>({...x,sakuraLift:{}}),x=>({...x,hp:30}),x=>({...x,hp:x.hp-1}),x=>({...x,defending:true})]){
  const bad=make(),{a,v}=bad.read(),target=change(v),q=bad.strike.contact(target,a);
  if(q){assert(!ownsArcadeSakuraSpecialWallHit(q,mission,entry,target,a));assert.equal(beginArcadeSakuraLift({hit:q,mission,entry,victim:target}),null);}
  bad.strike.retire();
 }
}));


test("normal signed Sakura rise F53 consumes the actual sampled air-J after its paid zhao2 warm-wall target",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const {openArcadeSakuraSpecialStrike,ownsArcadeSakuraSpecial,beginArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {advanceArcadeTieredMovement,ownsArcadeTieredJumpTrack}=await import(origin+"/core/stock-arcade-tiered-movement.mjs");
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const {stepStockJumpPhysics}=await import(origin+"/core/stock-jump.mjs");
 const stage=resources.map.stage,entry=resources.p2.candidate,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const actor=(id,x,face,slot,hp)=>({id,actorSymbol:id==="sakura"?629:642,slot,x,y:570,facing:face,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,
  vecX:0,vecY:0,vec2X:0,vec2Y:0,frame:1,child:3,cachedBodyFrame:1,pose:"idle",active:"move",actionState:0,hp,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,
  hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:20,energy:100});
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 let a=actor("sakura",114,-1,"p2",420),v=actor("ichigo",60,1,"p1",470),tick=0;
 const z=openArcadeSakuraSpecialStrike({resources,receipts,mission,entry,attacker:a,command:{action:"zhao2"},enabled:true});assert(z);
 a={...a,...z.read(),skill2:z};
 const stepZ=anim=>{const n=z.step(a,t(anim));assert(n);a={...a,...n,cachedBodyFrame:anim?n.frame:a.cachedBodyFrame};if(v.sakuraLift)v=stepSuigetsuVictim(v,t(anim));};
 while(a.frame<425)stepZ(++tick%2===0);
 const hit=z.contact(v,a);assert(hit);assert.deepEqual([hit.sourceAction,hit.window,hit.hpAfter,hit.wall],["sakura-zhao2",425,410,false]);
 v=beginArcadeSakuraLift({hit,mission,entry,victim:v});assert(v);
 while(a.frame!==1)stepZ(++tick%2===0);z.retire();a={...a,skill2:null,child:3};
 let command=null;
 for(let i=0;i<32;i++){
   const anim=++tick%2===0;v=stepSuigetsuVictim(v,t(anim));
   const n=advanceArcadeTieredMovement(a,{jump:i===0,left:true,right:false},{map:resources.map,targetX:v.x,world:tick,animation:anim,camera,enabled:true,speedPlus:.5});assert(n);a=n;
   if(!anim||a.frame!==53||v.frame!==784||!v.isTouchSide||!v.inAir||a.y>=v.y)continue;
   let draw=0;const action=sampleArcadeCandidateNeutral({mission,map:resources.map,level:1,cpu:a,target:v,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++draw===2?.001:.999});
   if(action?.action==="attackAIR"){command=action;break;}
 }
 assert(command,"real signed normal rise and original AI draw select air J after paid zhao2");
 assert(ownsArcadeTieredJumpTrack(a.jumpTrack,a,resources.map));assert.deepEqual([a.frame,a.jumpTrack.jumpState.phase,a.actionState,a.jumpTrack.jumpState.jumpTimes,a.facing,v.frame,v.facing,v.isTouchSide],[53,"rise",14,1,-1,784,1,true]);
 const args={resources,receipts,mission,entry,attacker:a,target:v,command,enabled:true,camera,speedPlus:.5};
 for(const bad of [{...args,command:{...command}},{...args,command:{action:"attackAIR"}},{...args,enabled:false},{...args,attacker:{...a,jumpTrack:{...a.jumpTrack}}},{...args,attacker:{...a,cachedBodyFrame:null}},{...args,attacker:{...a,frame:58}},{...args,attacker:{...a,facing:1}},{...args,target:{...v,sakuraLift:{}}},{...args,target:{...v,isTouchSide:false}}])assert.equal(openArcadeSakuraSpecialStrike(bad),null);
 const old=stepStockJumpPhysics({...a.jumpTrack.jumpState,x:a.x,y:a.y},{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect},speedPlus:.5,actorSpeedPlus:.5});
 const lane=openArcadeSakuraSpecialStrike(args);assert(lane,"signed original normal jump F53 air-J must enter");
 const start=lane.read();assert.deepEqual([start.frame,start.active,start.actionState,start.vecX,start.vecY,start.jumpTimes,start.airHitTimes,start.x,start.y],[80,"sakura-air-j",10,0,0,0,0,old.x,old.y]);
 assert.equal(openArcadeSakuraSpecialStrike(args),null);
 let owner={...a,...start,skill2:lane,jumpTrack:null,cachedBodyFrame:80};assert(ownsArcadeSakuraSpecial(owner,mission));
 const cues=[],frames=[];for(let i=0;i<100&&owner.frame!==1;i++){
   const anim=i%2===1,n=lane.step(owner,t(anim));assert(n);owner={...owner,...n,cachedBodyFrame:anim?n.frame:owner.cachedBodyFrame};
   frames.push(n.frame);if(anim)cues.push(...n.sounds);
 }
 assert.deepEqual(cues,[45]);assert(frames.includes(85)&&frames.includes(91)&&frames.includes(63)&&frames.includes(68),JSON.stringify(frames));assert.equal(owner.frame,1);lane.retire();
}));


test("original rightwall same-direction Sasuke walk W+U consumes the exact sampled post-body-push position",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {openArcadeSasukeZhao3}=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {resolveStagePosition}=await import(origin+"/core/xianshi-stage.mjs");
 const {advanceStockWalkPosition}=await import(origin+"/core/stock-walk.mjs");
 const actor=(id,x,slot,frame,vecX)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:1,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:slot==="p1",
   vecX,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,frame,child:0,cachedBodyFrame:frame,pose:"walk",active:"move",actionLabel:"走",actionState:0,
   hp:id==="sasuke"?420:500,hpMax:500,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:slot==="p1"?13.6:16.4,energy:100});
 // Natural previous clock has real close body push at x993/979.05 after sample; recreate actual original old world phase.
 const cpu=actor("sasuke",stage.right-18.7,"p2",18,8),target=actor("ichigo",stage.right-7,"p1",19,6);
 const draw=(which,a=cpu,v=target,e=entry)=>{let i=0;return sampleArcadeCandidateNeutral({mission,map:resources.map,entry:e,level:1,cpu:a,target:v,moveFrame:60,otherTargets:0,defenseWasHeld:false,rng:()=>++i===which?.001:.999});};
 const command=draw(5);assert.equal(command.action,"zhao3");assert(command.inRange.zhao3);assert(command.draws.find(r=>r.key==="zhao3")?.pass);
 const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(target.frame),target),body={x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};
 const props=(a,b)=>({...a,body:b,fighterId:a.id,destroyed:false,isCross:false,heavy:3,speedPlus:.5});
 const push=resolveStockVillageBodyPush(props(target,body),props(cpu,entry.movement.bodyArea(cpu.frame,cpu.x,cpu.y,cpu.facing)),{renderHit:true,gameSpeedPlus:.5},entry);
 assert(push);assert.equal(push.xA,target.x);assert(push.xB<cpu.x);
 const a={...cpu,x:push.xB};
 const nextTarget=advanceStockWalkPosition(resolveStagePosition({...target,x:push.xA},{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}}));
 assert.equal(nextTarget.x,target.x);assert.equal(nextTarget.isTouchSide,true);
 const args={resources,receipts,mission,entry,attacker:a,target:nextTarget,command,enabled:true,camera};
 for(const bad of [{...args,command:{...command}},{...args,command:{action:"zhao3"}},{...args,command:draw(5,cpu,target,{...entry})},{...args,attacker:cpu},
   {...args,attacker:{...a,x:a.x+.25}},{...args,attacker:{...a,isTouchSide:true}},{...args,target:{...nextTarget,x:nextTarget.x+3}},
   {...args,target:{...nextTarget,isTouchSide:false}},{...args,target:{...nextTarget,isCross:true}},{...args,attacker:{...a,isCross:true}},{...args,target:{...nextTarget,facing:-1,vecX:-6}},{...args,target:{...nextTarget,cachedBodyFrame:null}},
   {...args,target:{...nextTarget,vecX:0}},{...args,target:{...nextTarget,hp:499}}])assert.equal(openArcadeSasukeZhao3(bad),null);
 const lane=openArcadeSasukeZhao3(args);assert(lane,"real rightwall sampled walk receipt pays actual source old body push");
 const start=lane.read();assert.deepEqual([start.frame,start.actionState,start.vecX,start.vecY,start.x],[454,11,0,0,a.x+4]);assert.equal(openArcadeSasukeZhao3(args),null);
 let owner={...a,...start,active:"sasuke-zhao3",sasukeZhao3:lane,cachedBodyFrame:454,grounded:!start.inAir};
 const frames=[],gains=[],cues=[];for(let i=0;i<90&&owner.pose==="attack";i++){
  const anim=i%2===1,n=lane.step(owner,{stage,camera,animation:anim,actionEnabled:true,speedPlus:.5});assert(n);owner={...owner,...n,active:"sasuke-zhao3",cachedBodyFrame:anim?n.frame:owner.cachedBodyFrame,grounded:!n.inAir};
  if(anim){frames.push(n.frame);cues.push(...n.soundIds);if(n.qiDelta)gains.push(n.qiDelta);}
 }
 assert.deepEqual(gains,[5]);assert.deepEqual(cues,[155,53,62,53]);assert(frames.includes(460)&&frames.includes(468)&&frames.includes(476));lane.retire();
},"sasuke"));


for(const continuousD of [false,true])test("original rightwall walk Sasuke W+U F460 hits the actual same-facing "+(continuousD?"continuous D warm walk":"warm idle")+" wall target",async()=>withSignedResources(async({resources,receipts,mission})=>{
 const entry=resources.p2.candidate,stage=resources.map.stage,camera={zoom:2.5,targetRect:{x:0,y:0,width:320,height:240}};
 const {sampleArcadeCandidateNeutral}=await import(origin+"/core/stock-arcade-candidate-ai.mjs");
 const {openArcadeSasukeZhao3}=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 const {beginArcadeSakuraLift}=await import(origin+"/core/stock-arcade-candidate-strike.mjs");
 const {resolveStockVillageBodyPush}=await import(origin+"/core/stock-body-push.mjs");
 const {resolveStagePosition}=await import(origin+"/core/xianshi-stage.mjs");
 const {advanceStockWalkPosition,stepStockWalk}=await import(origin+"/core/stock-walk.mjs");
 const {stockHitEffectFreezeFrames}=await import(origin+"/core/stock-hit-effect-freeze.mjs");
 const actor=(id,x,slot,frame,vecX)=>({id,actorSymbol:id==="sasuke"?548:642,slot,x,y:570,facing:1,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:slot==="p1",
   vecX,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,frame,child:0,cachedBodyFrame:frame,pose:"walk",active:"move",actionLabel:"走",actionState:0,hp:500,hpMax:500,hitGap:0,isAllowBeHit:true,
   defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,gravity:4,isFighter:true,isApplyG:true,qi:0,energy:100});
 const cpu=actor("sasuke",stage.right-17.6,"p2",12,8),target=actor("ichigo",stage.right-7,"p1",11,6);
 const body=v=>{const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};};
 const props=(a,b)=>({...a,body:b,fighterId:a.id,destroyed:false,isCross:false,heavy:3,speedPlus:.5});
 const initPush=resolveStockVillageBodyPush(props(target,body(target)),props(cpu,entry.movement.bodyArea(cpu.frame,cpu.x,cpu.y,cpu.facing)),{renderHit:true,gameSpeedPlus:.5},entry);assert(initPush);
 let draw=0;const command=sampleArcadeCandidateNeutral({mission,map:resources.map,entry,level:1,cpu,target,moveFrame:60,otherTargets:0,defenseWasHeld:false,rng:()=>++draw===5?.001:.999});assert.equal(command.action,"zhao3");
 let a={...cpu,x:initPush.xB},v={...target,x:initPush.xA};
 const lane=openArcadeSasukeZhao3({resources,receipts,mission,entry,attacker:a,target:v,command,enabled:true,camera});assert(lane);
 a={...a,...lane.read(),active:"sasuke-zhao3",sasukeZhao3:lane,cachedBodyFrame:a.cachedBodyFrame};
 const push=()=>{const r=lane.body(),s=lane.read(),q=body(v),b=r&&a.cachedBodyFrame===a.frame?{x:r.left+a.x-s.x,y:r.top+a.y-s.y,width:r.right-r.left,height:r.bottom-r.top}:null;
   const p=resolveStockVillageBodyPush(props(v,v.cachedBodyFrame===v.frame?q:null),props(a,b),{renderHit:true,gameSpeedPlus:.5},entry);if(p){v={...v,x:p.xA};a={...a,x:p.xB};}};
 const t=animation=>({stage,camera,animation,actionEnabled:true,speedPlus:.5});
 for(let i=0;a.frame<460;i++){
   const animation=i%2===0;
   // Player real releases D after F455; original wall clamp and old-step
   // physics continue, with capture's animation body readiness preserved.
   const old=resolveStagePosition(v,{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
   const moved=stepStockWalk(advanceStockWalkPosition(old),{right:continuousD||i===0,animate:animation,targetX:a.x});
   v={...v,...moved,cachedBodyFrame:animation?moved.frame:v.cachedBodyFrame};
   const n=lane.step(a,t(animation));assert(n);a={...a,...n,active:"sasuke-zhao3",cachedBodyFrame:animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir};push();
 }
 if(continuousD){
   assert.deepEqual([a.frame,a.facing,a.inAir,a.isTouchSide,v.facing,v.isTouchSide,v.x,v.pose,v.vecX],[460,1,true,true,1,true,stage.right-7,"walk",6]);
   assert(v.frame>=10&&v.frame<26);assert.equal(a.x,stage.right-10+a.vecX*.5);assert(a.x>v.x);
 }else assert.deepEqual([a.frame,a.facing,a.inAir,a.isTouchSide,v.frame,v.facing,v.isTouchSide,v.x],[460,1,true,false,1,1,true,stage.right-10]);
 const hit=lane.sample(a,v,body(v));assert(hit,"real F460 marker overlaps current true wall body");
 assert.equal(hit?.hitVO?.id,"zh3","current original wall-origin sameface F460 must pay");
 assert.deepEqual([hit.frame,hit.hpAfter,hit.wall,hit.recoil,hit.hurtVelocity.x,hit.hurtVelocity.y],[460,450,true,-7*1.4,7,-13]);assert.equal(hit.recoilDamping,.3*.5*6);
 const badSurface=continuousD?[[{...a,isTouchSide:false},v],[{...a,x:a.x-.5},v],[{...a,vecX:a.vecX-1},v],[a,{...v,isTouchSide:false}],[a,{...v,x:v.x-.5}],[a,{...v,vecX:5}],[a,{...v,pose:"idle",frame:1,cachedBodyFrame:1,vecX:0}]]:[[{...a,isTouchSide:true},v],[a,{...v,isTouchSide:false}],[a,{...v,pose:"walk",frame:10,cachedBodyFrame:10,vecX:6}]];
 for(const [owner,target] of [...badSurface,[a,{...v,steel:true}],[a,{...v,defending:true}],[a,{...v,hp:50}],[a,{...v,hitGap:1}]]){
   const bad=lane.sample(owner,target,body(target));assert(!bad||bad.boundary,"wrong real surface must not mint wall-origin hit");
 }
 assert.equal(stockHitEffectFreezeFrames(hit.hitVO.hitType),24);assert.equal(beginArcadeSakuraLift({hit:{...hit},mission,entry,victim:v}),null);
 const next=beginArcadeSakuraLift({hit,mission,entry,victim:v});assert(next);
 assert.deepEqual([next.hp,next.frame,next.facing,next.actionState,next.vecX,next.vecY,next.suigetsuHurtHold,next.hitGap],[450,777,1,21,7,-13,24,4]);
 assert.equal(beginArcadeSakuraLift({hit,mission,entry,victim:v}),null);assert.equal(lane.sample(a,v,body(v)),null);
 const {stepSuigetsuVictim}=await import(origin+"/core/stock-suigetsu-clock.mjs");
 const flyModule=await import(origin+"/core/stock-arcade-sasuke-zhao1.mjs");
 v=next;a={...a,vec2X:hit.recoil,damping2X:hit.recoilDamping};
 for(let i=0;a.frame<468;i++){
   const animation=i%2===1;v=stepSuigetsuVictim(v,t(animation));const n=lane.step(a,t(animation));assert(n);
   a={...a,...n,active:"sasuke-zhao3",cachedBodyFrame:animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir};push();
 }
 assert.deepEqual([a.frame,a.facing,a.inAir,a.isTouchSide,v.frame,v.facing,v.hurtAge,v.suigetsuHurtHold,v.hitGap,v.isTouchSide,v.inAir,v.hp],[468,1,true,continuousD,784,1,8,24,0,true,true,450]);
 if(continuousD){assert.equal(a.x,stage.right-10+(a.vecX+a.dampingX)*.5);assert(a.x>v.x);assert.equal(v.x,stage.right-7.25);assert.equal(a.vec2X,0);}
 const end=lane.sample(a,v,body(v));assert(end,"same cast F468 original warm wall intersection");
 assert.equal(end?.hitVO?.id,"zh31","authentic first rightwall payment must admit the matching terminal");
 assert.deepEqual([end.frame,end.power,end.hpAfter,end.wall,end.recoil,end.hurtVelocity.x,end.hurtVelocity.y],[468,60,390,true,-14,10,-8]);assert.equal(end.recoilDamping,.3*.5*6);
 assert.equal(stockHitEffectFreezeFrames(end.hitVO.hitType),24);
 const terminalBad=continuousD?[[{...a,isTouchSide:false},v],[{...a,x:v.x-1},v],[{...a,x:a.x-.5},v],[{...a,vecX:a.vecX-1},v],[{...a,vec2X:1},v],[a,{...v,x:a.x+.5}]]:[[{...a,isTouchSide:true},v]];
 for(const [owner,target] of [...terminalBad,[a,{...v,isTouchSide:false}],[a,{...v,facing:-1}],[a,{...v,hurtAge:7}],[a,{...v,hp:449}],[a,{...v,hitGap:1}],[a,{...v,sakuraLift:{}}],[a,{...v,hp:60}]]){
   const bad=lane.sample(owner,target,body(target));assert(!bad||bad.boundary,"wrong current rightwall receipt or surface must not pay");
 }
 const args={hit:end,mission,entry,victim:v,attacker:a};
 for(const bad of [{...args,hit:{...end}},{...args,attacker:{...a}},{...args,victim:{...v}},{...args,mission:{...mission}}])assert.equal(flyModule.beginArcadeSasukeZhao3Fly(bad),null);
 let fly=flyModule.beginArcadeSasukeZhao3Fly(args);assert(fly);assert(flyModule.ownsArcadeSasukeZhao1Fly(fly,mission));
 assert.deepEqual([fly.hp,fly.frame,fly.actionState,fly.facing,fly.vecX,fly.vecY,fly.currentHurtDamage,fly.hitGap],[390,777,22,-1,10,-8,110,4]);
 assert.equal(flyModule.beginArcadeSasukeZhao3Fly(args),null);assert.equal(lane.sample(a,v,body(v)),null);
 const seen=new Set(),events=[];
 for(let i=0;i<360&&flyModule.ownsArcadeSasukeZhao1Fly(fly,mission);i++){const anim=i%2===1;fly=flyModule.stepArcadeSasukeZhao1Fly(fly,t(anim));assert(fly);seen.add(fly.frame);if(anim)events.push(...(fly.zhao3Events??[]));}
 assert.deepEqual([790,795,805,814,823,1].map(f=>seen.has(f)),[true,true,true,true,true,true]);
 assert.deepEqual([fly.hp,fly.currentHurtDamage,fly.active],[390,0,"move"]);assert.equal(events.filter(e=>e.type==="normal-floor"&&e.soundId===16).length,1);assert.equal(events.filter(e=>e.type==="low-floor"&&e.soundId===22).length,1);lane.retire();
},"sasuke"));
