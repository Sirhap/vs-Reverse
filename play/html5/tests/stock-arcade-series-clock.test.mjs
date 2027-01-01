import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import * as resultApi from "../core/stock-rematch-time-result-runtime.mjs";
import {decodeOriginalArcadeMission,createStockSingleArcade,noteStockArcadeResult,chooseStockArcadeContinue,resumeStockArcadeSelection} from "../core/stock-arcade-mission.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {resetStockFighterLife} from "../core/stock-fighter-life.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import {mountStockArcadeContinue,readStockArcadeContinuedOrigin,resumeConfirmedForestChoice} from "../core/stock-arcade-continue-host.mjs";
import {ownsStockNormalJKo} from "../core/stock-normal-j-ko.mjs";
import * as ending from "../core/local-duel-result-flow.mjs";
import * as camera from "../core/stock-settlement-stage.mjs";
import * as pose from "../core/stock-winner-pose.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";
import {loadOriginalArcadeContinue} from "../core/original-arcade-continue.mjs";
import {loadOriginalContinueIchigo} from "../core/original-continue-ichigo.mjs";
import {loadOriginalWalkPack} from "../core/original-walk-pack.mjs";
import {createBattleClock} from "../core/battle-clock.mjs";
import {createArcadeWinnerFlow} from "../core/stock-arcade-winner-flow.mjs";

const get=p=>readFile(new URL("../assets/"+p,import.meta.url));
const catalog=await decodeOriginalArcadeMission(new Uint8Array(await get("stock-arcade/mission.json")));
const {geometry}=JSON.parse(await get("muyecun/stage.json"));
const mission=()=>createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",keyMode:1,aiLevel:1},()=>0);
const actor=(id,pos)=>resetStockFighterLife(createLocalStockActor(id,pos),.5);
const noop=()=>null;
const hooks={stepActor:makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}}),
  pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,allowOrdinaryGroundKo:true,trackQi:true};

// Source Mode20 component, analogous to stock-cpu-series-clock.test.mjs:
// actual original life option, movement, physical signed normal hit and clock.
// Only KO presentation/PCM is stubbed here; public real art is separately tested.
function series(winners,{finish="ko",fightTime=30,mutateBeforeClaim=false,forgeTimeout=false,crossOrigin=false}={}){
  const source=mission();let shown=false;
  const ko={begin(){shown=false;},cues:noop,reset:noop,witness:noop,advance(state){
    const cardCompleted=!shown;shown=true;const key="p"+state.ko.result.loser;
    return {state:{...state,[key]:{...state[key],actionState:30}},cardCompleted,worldRan:true};
  }};
  const host=resultApi.createStockRematchTimeResult({mode:20,mission:source,arcadeActors:actor,
    ending:{core:ending,play:noop},victory:{camera,pose,play:noop},
    transition:{core:camera},roundUi:{play:noop},ko});
  let battle={...createLocalDuel({createActor:actor,mode:20,mission:source,stage:geometry,fightTime}),arcadeMission:crossOrigin?mission():source};
  const clock=battle.clock,contacts=[],settlements=[];let hitRound=null,exit=null;
  assert.equal(host.claimArcadeSeries(),null);
  for(let outer=1;outer<24000&&!exit;outer++){
    const round=clock.snapshot().round,winner=winners[round-1],keys=[{},{}];
    if(winner&&battle.phase==="battle"&&(hitRound!==round||finish==="ko")){
      const [a,b]=winner===1?[battle.p1,battle.p2]:[battle.p2,battle.p1];
      keys[winner-1]=Math.abs(a.x-b.x)>34?(b.x>a.x?{right:true}:{left:true}):{attack:true};
    }
    const world={world:outer,animation:outer%2===0},opening=host.beforeWorld(world,battle),previous=battle;
    battle=stepLocalDuel(battle,keys,{...hooks,starting:opening?.starting===true});
    const hits=battle.contacts.filter(h=>h.attacker==="p"+winner&&h.hpAfter<h.hpBefore);
    if(hits.length){hitRound=round;contacts.push(...hits);}
    if(previous.phase==="battle"&&battle.phase!=="battle"){
      if(finish==="ko")assert(ownsStockNormalJKo(battle.ko,20,source),"actual source ordinary lethal receipt");
      settlements.push({round,winner,before:clock.snapshot(),cause:battle.phase});
      if(forgeTimeout&&round===winners.length&&battle.phase==="time-over")
        battle={...battle,result:Object.freeze({...battle.result,outcome:Object.freeze({...battle.result.outcome})})};
    }
    battle=host.afterWorld(battle,world,battle.tick!==previous.tick,previous);
    assert.equal(battle.clock,clock);
    if(crossOrigin&&settlements.length){
      assert.equal(host.read().p1Wins,0,"another exact mission cannot feed this source result owner");
      assert.equal(host.claimArcadeSeries(),null);return null;
    }
    if(forgeTimeout&&settlements.length===winners.length&&battle.phase==="time-over"){
      assert.equal(host.read().p1Wins,1,"do not settle a copied source timer outcome");
      assert.equal(host.claimArcadeSeries(),null,"copied actual timer outcome is not its original clock receipt");
      return null;
    }
    if(mutateBeforeClaim&&host.read().parked){
      clock.tick({starting:true,p1Hp:500,p2Hp:500});
      assert.equal(host.claimArcadeSeries(),null,"mutated source cannot emit result+lease");
      return null;
    }
    exit=host.claimArcadeSeries();
  }
  assert(exit,"real original two-win Mode20 result required");
  assert(resultApi.isStockArcadeSeriesExit(exit,source));
  assert.equal(host.claimArcadeSeries(),null);
  assert.deepEqual(settlements.map(r=>r.winner),winners);
  assert.equal(host.read().transitionFrame,26);
  assert(contacts.length>=2);
  return {clock,exit,source,last:settlements.at(-1).before,issued:clock.snapshot(),settlements,contacts};
}

test("actual Mode20 final ordinary KO retains its GameCtrl private source divider for one exact Stage clock lease",()=>{
  const {clock,exit,source,last,issued}=series([1,1]);
  assert.equal(last.round,2);assert(last.renderTimeFrame>0,"actual KO between seconds");
  assert.equal(issued.round,3);assert.equal(issued.renderTimeFrame,last.renderTimeFrame);
  assert(resultApi.readCompletedArcadeSeriesClock?.(exit,source)===clock,"legacy arcadeResult receipt loses original clock identity");
  assert.equal(resultApi.readCompletedArcadeSeriesClock({...exit},source),null);
  assert.equal(resultApi.readCompletedArcadeSeriesClock(exit,{...source}),null);
  assert.equal(resultApi.readCompletedArcadeSeriesClock(exit,mission()),null);
  assert.equal(resultApi.readCompletedCpuSeriesClock(exit),null);
  assert.equal(resultApi.readCompletedStockSeriesClock(exit),null);
  assert.equal(resultApi.readCompletedLocalKoSeriesClock(exit),null);
  assert.equal(resultApi.readCompletedArcadeSeriesClock(exit,source),clock,"reading is not a claim");
  assert.equal(resultApi.claimCompletedArcadeSeriesClock(exit,source),clock);
  assert.equal(resultApi.claimCompletedArcadeSeriesClock(exit,source),null);
  clock.reset({fightTime:60});const after=clock.snapshot();
  assert.deepEqual([after.round,after.gameTime,after.renderTimeFrame,after.renderAnimateFrame,after.renderAnimateGap],
    [1,60,issued.renderTimeFrame,issued.renderAnimateFrame,issued.renderAnimateGap]);
  let animations=0;while(clock.snapshot().displayTime===60){if(clock.tick({p1Hp:500,p2Hp:500}).animation)animations++;}
  assert.equal(animations,31-last.renderTimeFrame);
  console.log(JSON.stringify({actualKO:last,issued,reset:after,firstCountdownAnimations:animations}));
});

test("actual P2 TIME exit can be read but later clock mutation invalidates the exact source lease",()=>{
  const {clock,exit,source,issued}=series([2,2],{finish:"time-over",fightTime:30});
  assert.deepEqual([exit.winner,exit.p2Wins,exit.cause],[2,2,"time-over"]);
  assert.equal(issued.renderTimeFrame,0);
  assert.equal(resultApi.readCompletedArcadeSeriesClock?.(exit,source),clock);
  clock.tick({starting:true,p1Hp:500,p2Hp:500});
  assert.equal(resultApi.readCompletedArcadeSeriesClock(exit,source),null);
  assert.equal(resultApi.claimCompletedArcadeSeriesClock(exit,source),null);
});

test("actual P2 third-round ordinary KO owns the same narrow Arcade lease, not a premature or copied receipt",()=>{
  const {clock,exit,source,issued,last}=series([2,1,2]);
  assert.deepEqual([exit.completedRound,exit.p1Wins,exit.p2Wins,exit.winner,exit.cause],[3,1,2,2,"ko"]);
  assert.equal(issued.round,4);assert.equal(issued.renderTimeFrame,last.renderTimeFrame);
  assert.equal(resultApi.claimCompletedArcadeSeriesClock?.({...exit},source),null);
  assert.equal(resultApi.claimCompletedArcadeSeriesClock?.(exit,source),clock);
});

test("advancing the parked F26 clock before the actual receipt claim fails closed",()=>{
 assert.equal(series([1,1],{mutateBeforeClaim:true}),null);
});
test("source mission reset/ordinary Continue data alone cannot authorize the exact YES clock origin",()=>{
 const source=mission(),pending=chooseStockArcadeContinue(noteStockArcadeResult(source,{winner:2,score:32832}),true);
 let picks=0;const selection={comicType:0,p1:"ichigo",assist:"kon",keyMode:1,aiLevel:1};
 assert.equal(resumeConfirmedForestChoice(pending,selection,()=>{picks++;return .5;}),null);
 assert.equal(picks,0);
 const unowned=resumeStockArcadeSelection(pending,selection,()=>.5);
 assert.equal(unowned.index,0);assert.equal(unowned.score,22832);
 assert.equal(readStockArcadeContinuedOrigin(unowned),null);
 assert.equal(readStockArcadeContinuedOrigin({...unowned}),null);
});

test("a copied true final TIME outcome cannot produce an Arcade Stage clock source receipt",()=>{
 assert.equal(series([1,1],{finish:"time-over",forgeTimeout:true}),null);
});
test("an unrelated signed original mission cannot feed this Arcade result owner",()=>{
 assert.equal(series([1,1],{finish:"time-over",crossOrigin:true}),null);
});


// Component-only: actual source manifests, PNG and PCM bytes are SHA checked
// by the production loaders. DOM bitmap rendering and PCM decoding alone
// are mocked here; the separate normal browser proves real audio/visual.
async function sourceContinueMedia(){
 const base=new URL("../assets/",import.meta.url), manifest=JSON.parse(await get("stock-arcade-continue/manifest.json"));
 const localPaths=new Set(["stock-arcade-continue/manifest.json","stock-arcade-continue/"+manifest.image.file,
   "stock-continue-ichigo/manifest.json","stock-continue-ichigo/lose.png",...Object.values(manifest.audio).map(v=>new URL(v.file,new URL("stock-arcade-continue/",base)).href.slice(base.href.length))]);
 const decoder=bytes=>{const b=Buffer.from(bytes);return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){}};};
 const response=async(path,url)=>{const data=await get(path),type=path.endsWith(".json")?"application/json":path.endsWith(".png")?"image/png":path.endsWith(".wav")?"audio/wav":"audio/mpeg";
  const r=new Response(data,{headers:{"content-type":type}});Object.defineProperty(r,"url",{value:url});return r;};
 const keys=["fetch","location","createImageBitmap","OfflineAudioContext"], previous=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  globalThis.location={href:"https://test.invalid/html5/",origin:"https://test.invalid"};
  const walk=await loadOriginalWalkPack({expectedManifestSha256:"cb318d6a5e6a3cdeb35fbcd7155a797bd81e795afcddb9413f0610cd19c984ed",baseURL:"https://test.invalid/html5/assets/",
    fetchImpl:async href=>{const path=new URL(href).pathname.replace("/html5/assets/","");assert(["walk/manifest.json","walk/ichigo.png","walk/naruto.png"].includes(path));return response(path,href);},
    decodeImage:decoder});
  assert.equal(walk.state,"verified");
  globalThis.location={origin:base.origin};
  globalThis.fetch=async url=>{const path=url.href.slice(base.href.length);assert(url.href.startsWith(base.href)&&localPaths.has(path));return response(path,url.href);};
  globalThis.createImageBitmap=async blob=>decoder(await blob.arrayBuffer());
  globalThis.OfflineAudioContext=class {async decodeAudioData(buf){const pin=createHash("sha256").update(Buffer.from(buf)).digest("hex"), metadata=Object.values(manifest.audio).find(v=>v.sha256===pin);
    assert(metadata);return {sampleRate:metadata.rate,numberOfChannels:metadata.channels,length:metadata.frames};}};
  const [pack,actor]=await Promise.all([loadOriginalArcadeContinue(),loadOriginalContinueIchigo({walkPack:walk})]);assert(pack&&actor);
  return {pack,actor,dispose(){actor.dispose();pack.dispose();walk.dispose();}};
 }finally{for(const [k,d] of previous)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}

function sourceContinueUI(){
 const win=new EventTarget(), canvas=new EventTarget(), doc={hidden:false,defaultView:win}, jobs=new Map();
 const ctx={globalAlpha:1,save:noop,restore:noop,drawImage:noop,translate:noop,scale:noop,clearRect:noop};
 let ident=0,now=0;win.document=doc;
 win.requestAnimationFrame=fn=>{jobs.set(++ident,fn);return ident;};
 win.cancelAnimationFrame=id=>jobs.delete(id);
 canvas.ownerDocument=doc;canvas.getContext=()=>ctx;canvas.width=800;canvas.height=600;
 const audio={state:"running",destination:{},createGain:()=>({gain:{value:0},connect:noop,disconnect:noop}),createBufferSource:()=>({connect:noop,disconnect:noop,start:noop,stop:noop})};
 return {canvas,audio,key(code){const e=new Event("keydown",{cancelable:true});Object.defineProperty(e,"code",{value:code});win.dispatchEvent(e);},
  stepUntil(view,frame){for(let i=0;i<500&&view.read().frame!==frame;i++){now+=1000/30+.01;const callbacks=[...jobs.values()];jobs.clear();for(const fn of callbacks)fn(now);}
    assert.equal(view.read().frame,frame);}};
}

test("actual signed Continue YES F124 and one exact index0 selection authorize the prior Arcade clock origin, NO never does",async()=>{
 const media=await sourceContinueMedia();
 try{
  const {clock,exit,source}=series([2,2]), ui=sourceContinueUI();
  let pending=null,draws=0;
  const args={canvas:ui.canvas,audioContext:ui.audio,pack:media.pack,actor:media.actor,receipt:exit,mission:source,score:32832,
    onSelect:m=>pending=m,onLogo:noop};
  assert.equal(mountStockArcadeContinue({...args,receipt:{...exit}}),null);
  const host=mountStockArcadeContinue(args);assert(host);assert.equal(mountStockArcadeContinue(args),null);
  const selection={comicType:0,p1:"ichigo",assist:"kon",keyMode:1,aiLevel:1};
  ui.stepUntil(host,50);assert.equal(pending,null);ui.key("KeyJ");assert.equal(host.read().frame,92);
  ui.stepUntil(host,123);assert.equal(pending,null);
  ui.stepUntil(host,124);assert.equal(pending.phase,"reselect");assert.deepEqual([pending.index,pending.score],[0,22832]);
  const draw=()=>{draws++;return .5;};
  assert.equal(resumeConfirmedForestChoice({...pending},selection,draw),null);assert.equal(draws,0);
  const retry=resumeConfirmedForestChoice(pending,selection,draw);
  assert(retry);assert.deepEqual([retry.index,retry.score,retry.p2.fighter,draws],[0,22832,"sakura",1]);
  const origin=readStockArcadeContinuedOrigin(retry);
  assert.equal(origin.receipt,exit);assert.equal(origin.sourceMission,source);
  assert.equal(readStockArcadeContinuedOrigin({...retry}),null);
  assert.equal(resumeConfirmedForestChoice(pending,selection,draw),null);assert.equal(draws,1);
  assert.equal(resultApi.readCompletedArcadeSeriesClock(origin.receipt,origin.sourceMission),clock,"selection does not spend clock");
  const {readStockArcadeStageClockOrigin}=await import("../core/stock-arcade-stage-clock.mjs");
  const continued=readStockArcadeStageClockOrigin(retry);assert.equal(continued.kind,"continue");assert.equal(continued.clock,clock);
  assert.equal(readStockArcadeStageClockOrigin({...retry}),null);
  host.dispose();
  const loss=series([2,2]), noUI=sourceContinueUI();let declined=null,logo=null;
  const no=mountStockArcadeContinue({...args,canvas:noUI.canvas,audioContext:noUI.audio,receipt:loss.exit,mission:loss.source,
    onSelect:()=>assert.fail("NO must not select"),onGameOver:m=>declined=m,onLogo:m=>logo=m});assert(no);
  noUI.stepUntil(no,50);noUI.key("KeyD");noUI.key("KeyJ");assert.equal(no.read().frame,55);
  noUI.stepUntil(no,132);assert.deepEqual([declined.phase,declined.index,declined.score],["game-over",0,32832]);
  assert.equal(resumeConfirmedForestChoice(declined,selection,draw),null);assert.equal(draws,1);
  assert.equal(readStockArcadeContinuedOrigin(declined),null);assert.equal(logo,null);
  noUI.stepUntil(no,238);noUI.key("KeyJ");assert.equal(logo,declined);no.dispose();
 }finally{media.dispose();}
});

test("first-ever, original Winner F26 and actual Continue are distinct stage-clock origins",async()=>{
 const {readStockArcadeStageClockOrigin,completeStockArcadeStageBuild}=await import("../core/stock-arcade-stage-clock.mjs");
 const fresh=mission();assert.equal(readStockArcadeStageClockOrigin(fresh)?.kind,"fresh");
 assert.equal(readStockArcadeStageClockOrigin({...fresh}),null);
 const generic=resumeStockArcadeSelection(chooseStockArcadeContinue(noteStockArcadeResult(fresh,{winner:2}),true),
   {comicType:0,p1:"ichigo",assist:"kon",aiLevel:1,keyMode:1},()=>0);
 assert.equal(generic.index,0);assert.equal(readStockArcadeStageClockOrigin(generic),null);
 assert.equal(readStockArcadeStageClockOrigin(fresh),null,"settled fresh stage cannot re-enter");
 const win=series([1,1]),flow=createArcadeWinnerFlow({mission:win.source,receipt:win.exit,score:32832,quotes:["source"],random:()=>.1});
 assert(flow);for(let i=0;i<91;i++)flow.tick();assert.equal(flow.read().frame,92);assert.equal(flow.read().next,null);
 assert(flow.goNext());while(flow.read().phase==="transition")flow.tick();
 const dest=flow.read().next, origin=readStockArcadeStageClockOrigin(dest);
 assert.equal(origin.kind,"winner");assert.equal(origin.receipt,win.exit);assert.equal(origin.sourceMission,win.source);assert.equal(origin.clock,win.clock);
 assert.equal(readStockArcadeStageClockOrigin({...dest}),null);
 assert.equal(completeStockArcadeStageBuild({resources:{mode:20,mission:dest},loadingReceipts:[],transfer:{mode:20},buildRequest:{type:"build-game"},gameBuilt:true,fightTime:30}),null);
 assert.equal(readStockArcadeStageClockOrigin(dest).clock,win.clock,"failed build does not consume old clock");
 assert.equal(resultApi.claimCompletedArcadeSeriesClock(win.exit,win.source),win.clock);
 assert.equal(readStockArcadeStageClockOrigin(dest),null,"spent source cannot start a second next stage");
});

test("only original Arcade GameCtrl initialization resets the nominal animate gap without losing either private counter",()=>{
 const clock=createBattleClock({fightTime:30});
 for(let n=0;n<8;n++)clock.tick();
 clock.setAnimateFps(20);clock.tick({starting:true});
 const before=clock.snapshot();assert.deepEqual([before.renderTimeFrame,before.renderAnimateFrame,before.renderAnimateGap],[4,1,2]);
 clock.resetArcadeStage({fightTime:60});
 assert.deepEqual(clock.snapshot(),{...before,round:1,gameTime:60,gameTimeMax:60,displayTime:60,isTimerOver:false,renderAnimateGap:1});
 const tick=clock.tick();assert.equal(tick.animation,true);assert.equal(clock.snapshot().renderTimeFrame,5);
 const old=createBattleClock();old.setAnimateFps(20);old.tick({starting:true});old.reset();
 assert.deepEqual([old.snapshot().renderAnimateGap,old.snapshot().renderAnimateFrame],[2,1],"existing other modes reset unchanged");
});
