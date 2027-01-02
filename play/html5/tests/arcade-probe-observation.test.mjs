// Observer-only test. These snapshots/media stub calls are not signed game
// state, result, or browser proof. Optional real prior log supplies snapshot
// shapes/contact history for an isolated equal-workload microbenchmark.
import test from "node:test";
import assert from "node:assert/strict";
import {createContext,runInContext} from "node:vm";
import {performance} from "node:perf_hooks";
import {readFileSync} from "node:fs";
import {installRenjiSecondResultControl} from "./helpers/arcade-renji-second-result-live.mjs";
import {installArcadeBleachThirdProbe} from "./helpers/arcade-bleach-third-live.mjs";
import {installArcadeBleachFourthProbe} from "./helpers/arcade-bleach-fourth-live.mjs";
import {installArcadeBleachFifthProbe} from "./helpers/arcade-bleach-fifth-live.mjs";
import {installArcadeBleachSixthProbe} from "./helpers/arcade-bleach-sixth-live.mjs";

import {installArcadeBleachSeventhProbe} from "./helpers/arcade-bleach-seventh-live.mjs";
const phases=["","", "Second","Third","Fourth","Fifth","Sixth","Seventh","Eighth"];
const ids=["","","renji","ichigo_wanjie","kenpachi","ichigo_xuhua","toushirou_wanjie","yin","aizen"],maps=["","","xianshi","liuhunjie","zoulang","shihunjietongdao","shuangji","jingyantin","shuangji"];
const symbols=[0,0,696,1168,503,2310,894,435,638];
const media=[[],[],[[1518,160],[42,628]],[[172,2737],[306,3641],[54,223],[52,160],[102,325],[137,5024],[1518,160],[42,628]],[[172,2737],[102,2092],[54,223],[52,160],[152,1058],[152,1084],[1518,160],[42,628]],[[172,2737],[466,2445],[54,223],[52,160],[95,340],[329,2509],[1518,160],[42,628]],[[172,2737],[382,3858],[54,223],[52,160],[164,369],[163,2306],[1518,160],[42,628]],[[172,2737],[60,816],[54,223],[52,160],[61,162],[61,506],[1518,160],[42,628]],[[172,2737],[928,2203],[54,223],[52,160],[928,655],[186,3077],[1518,160],[42,628]]];
const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
function recorded(){
 const path=process.env.BVN_ARCADE_PROBE_BASELINE_LOG;if(!path)return {};
 const data=readFileSync(path,"utf8").split("\n").flatMap(l=>{try{return [JSON.parse(l)];}catch{return [];}});
 const out={};
 for(const [stage,key,result] of [[3,"thirdActualIntro","bankaiThirdResult"],[4,"fourthActualIntro","kenpachiFourthResult"],[5,"fifthActualIntro","fullHollowFifthResult"]]){
  const i=data.find(v=>v[key])?.[key],r=data.find(v=>v[result])?.[result];if(!i||!r)continue;
  const e=clone(i.intro??i.actual);if(!e)continue;
  if(e.ground)e.ground.contacts=clone(r.contacts);
  out[stage]={intro:e,arcade:clone(i.arcade)};
 }
 return out;
}
async function workload(compact,saved,iterations){
 let current=0;
 const window={missionDraws:0},states={},reads={},native={paint:0,fill:0,translate:0,start:0,rng:0},listeners={},captured=[];
 let arcade=null;
 for(let stage=2;stage<=8;stage++)Object.defineProperty(window,"bvnStockBleach"+phases[stage]+"Intro",{get(){
  const k=current+"/"+stage;reads[k]=(reads[k]??0)+1;return clone(states[stage]);
 }});
 Object.defineProperty(window,"bvnStockArcadeEvidence",{get(){const k=current+"/arcade";reads[k]=(reads[k]??0)+1;return clone(arcade);}});
 class Canvas{constructor(){this.canvas={id:"duel"};this.globalAlpha=.3;this.globalCompositeOperation="lighter";}
  drawImage(){native.paint++;} fillRect(){native.fill++;} translate(){native.translate++;}
 }
 class Audio{constructor(){this.buffer={length:8064,sampleRate:44100,numberOfChannels:1};this.loop=false;}start(){native.start++;}}
 const c=createContext({window,CanvasRenderingContext2D:Canvas,AudioBufferSourceNode:Audio,addEventListener(t,fn){(listeners[t]??=[]).push(fn);},console});
 c.nativeRoll=()=>{native.rng++;return .75;};runInContext("Math.random=nativeRoll",c);
 const install=(fn,args)=>runInContext("("+fn.toString()+")("+JSON.stringify(args)+")",c);
 // Exactly the same stacking order as the long native fixture.
 install(installArcadeBleachSeventhProbe,{attackLine:1,bgmLine:1,dieRateLine:1,eighth:true,compact});
 install(installArcadeBleachSeventhProbe,{attackLine:1,bgmLine:1,dieRateLine:1,compact});
 install(installArcadeBleachSixthProbe,{attackLine:1,bgmLine:1,dieRateLine:1,compact});
 install(installArcadeBleachFifthProbe,{attackLine:1,compact});
 install(installArcadeBleachFourthProbe,{attackLine:1,compact});
 install(installArcadeBleachThirdProbe,{attackLine:1,resultControl:"player-ko",compact});
 await installRenjiSecondResultControl({evaluate:async(fn,args)=>install(fn,args)},"player-ko",{compact});
 const canvas=new Canvas(),audio=new Audio(),paint=(w,h)=>canvas.drawImage({width:w,height:h},0,0,0,0,0,0,0,0);
 const captures=[null,null,()=>window.r2ResultFixture,()=>window.__bvnR3Fixture.observe(),()=>window.__bvnR4Witness(),()=>window.__bvnR5Witness(),()=>window.__bvnR6Witness(),()=>window.__bvnR7Witness(),()=>window.__bvnR8Witness()];
 const start=performance.now();
 for(let st=2;st<=8;st++){
  current=st;window.missionDraws=st;
  const snapshot=saved[st]??saved[5]??{};
  arcade=clone(snapshot.arcade)??{};
  arcade.mission={...(arcade.mission??{}),index:st-1,p1:{fighter:"naruto"},p2:{fighter:ids[st]},map:maps[st]};arcade.phase="battle";
  const e=clone(snapshot.intro)??{};
  const g=clone(e.ground)??{contacts:Array.from({length:64},(_,i)=>({tick:i,kind:"hit",attacker:"p1"})),decisions:[]};
  e.index=st-1;e.id=ids[st];e.map=maps[st];e.playable=true;e.cast=[{id:"naruto",actionState:60,frame:1118},{id:ids[st],actionState:60,frame:st===5?990:1120}];e.ground=null;states[st]=e;
  for(const [w,h] of media[st].slice(0,2))paint(w,h);
  if(st===5)canvas.translate(0,6);
  if(st===6)canvas.fillRect(0,0,800,600);
  e.ground={...g,phase:"ko-result",p1:{...(g.p1??{}),actorSymbol:737,active:"attack"},p2:{...(g.p2??{}),actorSymbol:symbols[st],candidateJ:{id:ids[st]},pose:"hurt"},settle:{pose:{id:"naruto",frame:1200}}};
  for(let i=0;i<iterations;i++){paint(800,600);paint(512,512);for(const [w,h] of media[st])paint(w,h);canvas.fillRect(0,0,800,600);}
  audio.start();runInContext("Math.random()",c);
  for(const type of ["keydown","keyup"])for(const f of listeners[type]??[])f({isTrusted:true,code:"KeyJ"});
  captured.push(clone(captures[st]()));
  arcade.phase="winner";paint(300,250);
 }
 const elapsed=performance.now()-start;
 return {elapsed,reads,native,captured,getters:Object.values(reads).reduce((a,b)=>a+b,0)};
}
test("compact long-chain observers retain current-stage witness counts/media/keys and every native call, avoiding inactive scene getters",async()=>{
 const saved=recorded(),n=process.env.BVN_ARCADE_PROBE_BASELINE_LOG?160:12;
 const old=await workload(false,saved,n),next=await workload(true,saved,n);
 assert.deepEqual(next.native,old.native);
 assert.deepEqual(next.captured,old.captured,"capture each proof at its real stage exit, not a later stale scene");
 for(const key of Object.keys(next.reads)){const [current,owner]=key.split("/");if(owner!=="arcade")assert.equal(current,owner,"do not read inactive provider in compact mode");}
 assert(next.getters<old.getters/2);
 console.log(JSON.stringify({mode:Object.keys(saved).length?"recorded prior snapshot shapes, synthetic media/forwarding calls":"synthetic observer contract",iterations:n,sourceStages:Object.keys(saved),native:next.native,baseline:{getters:old.getters,ms:old.elapsed},compact:{getters:next.getters,ms:next.elapsed},getterReduction:1-next.getters/old.getters}));
});
