// Observer contract only. These plain snapshots are not runtime owners or
// media/clock/series brands; no UI/input/HP/clock mutation is permitted.
import test from "node:test";
import assert from "node:assert/strict";
import {createArcadeResultObserver,projectArcadeResultObservation} from "./helpers/arcade-result-observer.mjs";
const channelNames=["bvnStockTitleEvidence","bvnCharacterSelectEvidence","bvnStockBleachFirstIntro","bvnStockBleachSecondIntro","bvnStockBleachThirdIntro","bvnStockBleachFourthIntro","bvnStockBleachFifthIntro","bvnStockBleachSixthIntro","bvnStockBleachSeventhIntro","bvnStockBleachEighthIntro"];
function sample(stage,{terminal=false}={}){
 const index=stage-1,id=["","","renji","ichigo_wanjie","kenpachi","ichigo_xuhua","toushirou_wanjie","yin","aizen"][stage],map=["","","xianshi","liuhunjie","zoulang","shihunjietongdao","shuangji","jingyantin","shuangji"][stage];
 const m=Object.freeze({index,p1:Object.freeze({fighter:"naruto"}),p2:Object.freeze({fighter:id}),map,score:73600});
 const contacts=Object.freeze(Array.from({length:64},(_,i)=>Object.freeze({round:i<40?1:2,tick:i+100,kind:"hit",attacker:"p1",frame:132,hitVO:Object.freeze({id:"k1",power:20}),scoreProof:Object.freeze({before:i,afterMainHit:i+16})})));
 const decisions=Object.freeze(Array.from({length:64},(_,i)=>Object.freeze({tick:i,draws:Object.freeze([Object.freeze({roll:.95,action:"move"})])})));
 const ground=Object.freeze({round:2,phase:terminal?"ko-result":"battle",tick:164,p1:Object.freeze({id:"naruto",hp:500}),p2:Object.freeze({id,hp:terminal?0:100}),contacts,decisions,score:106400,clock:Object.freeze({round:2,displayTime:24}),settle:Object.freeze({ko:Object.freeze({phase:"dead",actorFrame:862,sourceFrame:189}),pose:Object.freeze({id:"naruto",frame:1210})})});
 const intro=Object.freeze({index,id,map,ground,events:Object.freeze([{type:"intro-idle"}])});
 const receipt=terminal?Object.freeze({winner:1,p1Wins:2,p2Wins:0,cause:"ko",completedRound:2}):null;
 const a=Object.freeze({mode:20,mission:m,phase:terminal?"winner":"bleach-third-active",loaded:Object.freeze({jobs:6}),series:receipt,seriesClock:receipt?Object.freeze({sourceIndex:index,receipt,clock:Object.freeze({renderTimeFrame:13})}):null});
 const reads=[],target={};
 const live=channelNames[stage+1]; // R2/R3/R4 index positions 3/4/5
 for(const name of ["bvnStockArcadeEvidence",...channelNames])Object.defineProperty(target,name,{get(){
  reads.push(name);if(name==="bvnStockArcadeEvidence")return a;if(name===live)return intro;throw Error("Unexpected prior scene read "+name);
 }});
 return {a,intro,ground,receipt,target,reads,live};
}

test("hot-loop projection reads precisely the current actual route and current scene; no inactive getter or contact loss",()=>{
 for(const stage of [2,3,4,5,6,7,8]){
  const x=sample(stage),v=projectArcadeResultObservation(stage,x.target),g=v["r"+stage].ground;
  assert.deepEqual(x.reads,["bvnStockArcadeEvidence",x.live]);
  assert.equal(v.a.mission,x.a.mission);assert.equal(v.a.loaded,x.a.loaded);
  assert.equal(g.contacts,x.ground.contacts);assert.equal(g.contacts.length,64);
  assert.equal(g.p1,x.ground.p1);assert.equal(g.p2,x.ground.p2);
  assert.equal(g.clock,x.ground.clock);assert.equal(g.settle,x.ground.settle);assert.equal(g.score,x.ground.score);
  assert.deepEqual(g.decisions,x.ground.decisions.slice(-5));assert.equal(x.ground.decisions.length,64);
  assert.deepEqual(Object.keys(v),["a","r"+stage]);
  assert(!Object.hasOwn(v["r"+stage],"events"),"full intro witness is already independently read before the hot loop");
 }
});
test("a true terminal projection retains the whole read-only result and its source clock, including final death/KO/winner frames",()=>{
 const x=sample(3,{terminal:true}),v=projectArcadeResultObservation(3,x.target);
 assert.equal(v.a.phase,"winner");assert.equal(v.a.series,x.receipt);assert.equal(v.a.seriesClock,x.a.seriesClock);
 assert.equal(v.r3.ground.settle,x.ground.settle);
 assert.equal(v.r3.ground.contacts,x.ground.contacts);
});
test("wrong/unsupported stage cannot silently read a different old scene; missing actor or source rings fail explicitly",()=>{
 const x=sample(3);
 assert.throws(()=>projectArcadeResultObservation(2,x.target),/Wrong current/);
 assert.deepEqual(x.reads,["bvnStockArcadeEvidence"]);
 for(const bad of [0,1,9,"3",null])assert.throws(()=>projectArcadeResultObservation(bad,x.target),/Known active/);
 assert.equal(x.reads.length,1);
 for(const bad of [null,{...x.intro,index:1},{...x.intro,map:"zoulang"},{...x.intro,id:"byakuya"},
   {...x.intro,ground:null},{...x.intro,ground:{...x.ground,p2:{id:"byakuya"}}},{...x.intro,ground:{...x.ground,contacts:null}}]){
  assert.throws(()=>projectArcadeResultObservation(3,{bvnStockArcadeEvidence:x.a,[x.live]:bad}),/Missing or stale/);
 }
 assert.throws(()=>projectArcadeResultObservation(3,{bvnStockArcadeEvidence:{...x.a,mode:40},[x.live]:x.intro}),/Wrong current/);
});
test("one live evaluate per existing observer call, without exposing full previous witnesses",async()=>{
 const x=sample(4);let n=0;
 const fakeCallOnly={async evaluate(fn,arg){n++;assert.equal(arg,4);return fn(arg,x.target);}};
 const read=createArcadeResultObserver(fakeCallOnly,4);
 const v=await read();assert.equal(n,1);assert.equal(v.r4.ground.contacts.length,64);
 assert.deepEqual(x.reads,["bvnStockArcadeEvidence",x.live]);
 assert.throws(()=>createArcadeResultObserver({},4),/Live page/);
});
