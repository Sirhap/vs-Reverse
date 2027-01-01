import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalUryuuFirstJ} from "../core/original-stock-uryuu.mjs";
import {loadOriginalUryuuArrowCombat} from "../core/original-uryuu-arrow-combat.mjs";
import {enterUryuuFirstJ,stepUryuuFirstJ,spawnUryuuFirstArrow,stepUryuuFirstArrow,isOwnedUryuuFirstArrow} from "../core/stock-uryuu-first-j.mjs";
import {advanceUryuuTrainingArrows} from "../core/stock-uryuu-training-arrow.mjs";
import {stepLocalDuel} from "../core/local-duel-state.mjs";
import {createBattleCamera} from "../core/game-camera.mjs";
import {makeLocalStockStep,createLocalStockActor} from "../core/local-duel-actors.mjs";
import {createBattleClock,ownsBattleTimeout} from "../core/battle-clock.mjs";
import {projectStockTeamRoundTransition} from "../core/stock-team-round-rules.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {localStockWorldBody,pushLocalStockBodies} from "../core/local-duel-contact.mjs";

// Real source hashes and actual local asset bytes; no claim of decoded audio,
// rendered pixels, or of an actual ordered TEAM session from this Node fixture.
const assets=new URL("../assets/",import.meta.url),globalKeys=["location","fetch","createImageBitmap","OfflineAudioContext"];
const before=new Map(globalKeys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
let firstJ,combat;
try{
 globalThis.location={origin:assets.origin};
 globalThis.fetch=async url=>{
  assert(url.href.startsWith(assets.href));const data=await readFile(url);
  const mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":"audio/wav";
  const r=new Response(data,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;
 };
 globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
 globalThis.OfflineAudioContext=class{
  async decodeAudioData(buffer){
   const b=Buffer.from(buffer),numberOfChannels=b.readUInt16LE(22),sampleRate=b.readUInt32LE(24),length=(b.length-44)/2/numberOfChannels;
   return {numberOfChannels,sampleRate,length,getChannelData:()=>new Float32Array(length)};
  }
 };
 [firstJ,combat]=await Promise.all([loadOriginalUryuuFirstJ(),loadOriginalUryuuArrowCombat()]);
 assert(firstJ&&combat,"Verified #387 and #72 real source fixtures");
}finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
const entry=Object.freeze({id:"uryuu",firstJ,arrowCombat:combat}),pack=combat.arrow;
const actor=(id,slot,x,facing,values={})=>({...createLocalStockActor(id,{slot,x,y:570,facing}),...values});
const oldId=Symbol("p2_uryuu"),p1Id=Symbol("p1_ichigo");
const groups=[{seat:1,active:0,removed:[],members:[["ichigo",0],["rukia",0],["renji",0]].map(([id,comicType])=>({id,comicType,cacheKey:"p1_"+id}))},
 {seat:2,active:0,removed:[],members:[["uryuu",0],["sasuke",1],["naruto",1]].map(([id,comicType])=>({id,comicType,cacheKey:"p2_"+id}))}];
const roster={mode:12,scope:"team-round-rules-only",battleReady:false,round:1,wins:[0,0],lastLoser:null,groups};
function fixture({miss=false,near=false}={}){
 const p1=actor("ichigo","p1",miss?260:near?455:416,1,{hp:500,qi:3.2,teamActorKey:"p1_ichigo",teamActorIdentity:p1Id});
 const p2=actor("uryuu","p2",500,-1,{hp:400,qi:6,teamActorKey:"p2_uryuu",teamActorIdentity:oldId});
 let action=enterUryuuFirstJ(p2,{attack:true},{alive:true,grounded:true});
 for(let frame=145;frame<=149;frame++)action=stepUryuuFirstJ(action,{animation:true});
 assert.equal(action.frame,149);assert.equal(action.fire,true);
 const shot=spawnUryuuFirstArrow(firstJ,pack,action);
 assert(shot);assert.equal(shot.hold,18);
 let a=stepUryuuFirstArrow(pack,shot,{animation:true,stage:XIANSHI_STAGE});
 assert(a&&isOwnedUryuuFirstArrow(pack,a));assert.equal(a.hold,17);assert.equal(a.frame,2);
 // Consume the real clock down to a genuine TIME OVER receipt, not a fabricated result.
 const clock=createBattleClock({fightTime:30});let event;
 for(let t=0;t<3000&&!event;t++)event=clock.tick({p1Hp:p1.hp,p2Hp:p2.hp}).timeOver;
 assert(ownsBattleTimeout(clock,event));assert.equal(event.outcome.winner,1);
 const raw=Object.freeze({cause:"time-over",winner:1,frames:Object.freeze([Object.freeze({...p1,hpMax:1000}),Object.freeze({...p2,hpMax:1000})]),gameTime:0,gameTimeMax:30});
 const projection=projectStockTeamRoundTransition(roster,raw);assert(projection);
 return {clock,event,raw,projection,pair:{p1,p2:{...p2,uryuuArrows:Object.freeze([a]),candidateJ:action},contacts:[],freeze:0}};
}
function next(s,pair,animation){
 // Expected private host mode: actual source timeout locks HP only. The
 // public runner presently ignores this option (source RED); actual host
 // must authenticate pending receipt before dispatching the locked slice.
 return advanceUryuuTrainingArrows(entry,pair,{mode:12,stage:XIANSHI_STAGE,animation,clock:s.clock,timeoutReceipt:s.event},
  {sourceOwner:null,teamBoundary:true,settlementLocked:true,body:localStockWorldBody});
}
function drive(s){let pair=s.pair,events=[],frames=[];
 // Actual clock animation cadence remains on the same instance after timeout.
 for(let t=0;t<100&&pair.p2.uryuuArrows.length;t++){
  if(pair.freeze>1){pair={...pair,freeze:pair.freeze-1,contacts:[]};continue;}
  const anim=s.clock.tick({ending:true,actionEnabled:false}).animation;
  pair=next(s,{...pair,freeze:0,contacts:[]},anim);assert(pair);
  frames.push(pair.p2.uryuuArrows[0]?.frame??null);events.push(...pair.contacts);
 }
 return {pair,events,frames};
}
test("already emitted #72 runs during locked true TIME OVER; matching old owner earns 2, target 1.6, HP/result snapshot untouched",()=>{
 const s=fixture(),{pair,events,frames}=drive(s);
 assert.equal(events.length,1,"source geometry must really collide");
 const h=events[0];
 assert.equal(h.hitVO.power,20);assert.equal(h.hitType,4);assert.equal(h.sourceFrame,149);
 assert.equal(h.hpBefore,500);assert.equal(h.hpAfter,500,"HP is locked by original GameEndCtrl");
 assert.equal(h.hpLost,0);assert.equal(h.hpLocked,true);
 assert.equal(pair.p1.hp,500);assert(Math.abs(pair.p1.qi-4.8)<1e-9);assert.equal(pair.p2.qi,8);
 assert.equal(pair.p2.teamActorIdentity,oldId);assert.equal(pair.p1.teamActorIdentity,p1Id);
 assert.equal(pair.p2.uryuuArrows.length,0);assert.deepEqual([...new Set(frames.filter(x=>x>=5))],[5,6,7,8]);assert.equal(frames.at(-1),null);
 assert.equal(s.raw.frames[1].qi,6);assert.equal(s.projection.result.lastLoser.qi,6);
 assert.equal(s.projection.swaps[0].added,"sasuke");assert.equal(s.projection.swaps[0].inheritedQi,null);
 assert.equal(s.clock.snapshot().gameTime,0);assert(ownsBattleTimeout(s.clock,s.event));
});
test("a genuine missed arrow expires independently; pending birth avoided and absent shot never appears",()=>{
 const s=fixture({miss:true}),r=drive(s);
 assert.equal(r.events.length,0);assert.equal(r.pair.p2.uryuuArrows.length,0);assert.equal(r.pair.p2.qi,6);
 assert.equal(r.pair.p1.qi,3.2);assert.equal(r.pair.p1.hp,500);
 const empty=next(s,{...s.pair,p2:{...s.pair.p2,uryuuArrows:[]}},true);assert.deepEqual(empty.p2.uryuuArrows,[]);
 assert.equal(s.projection.result.groups[1].members[1].comicType,1);
});

test("shared original timeout clock advances old arrow on exact zero callback, freeze and subsequent tail without new input",()=>{
 const s=fixture(), clock=createBattleClock({fightTime:30}),target=s.pair.p1,owner=s.pair.p2;
 // The last battle-clock animation callback must be exactly the real TIME OVER,
 // not a new manually fabricated settlement event.
 for(let i=0;i<3000;i++){
   const n=clock.snapshot();
   if(n.gameTime===1&&n.renderTimeFrame===30&&n.renderAnimateFrame===1)break;
   const q=clock.tick({p1Hp:target.hp,p2Hp:owner.hp});assert.equal(q.timeOver,null);
 }
 assert.equal(clock.snapshot().renderTimeFrame,30);assert.equal(clock.snapshot().renderAnimateFrame,1);
 const base=makeLocalStockStep({capabilities:{p1:["walk","jump","ground-j1"],p2:[]}});
 let state={...s.pair,mode:12,stage:XIANSHI_STAGE,clock,camera:createBattleCamera({stageWidth:XIANSHI_STAGE.stageWidth,stageHeight:XIANSHI_STAGE.stageHeight,mapBottom:XIANSHI_STAGE.bottom,playerBottom:XIANSHI_STAGE.playerBottom}),
   tick:99,outerTick:99,animation:false,phase:"battle",result:null};let actorCalls=0,tailCalls=0,contactCalls=0,actual=[];
 const hooks={
  continueOrdinaryTimeout:st=>st.p2.uryuuArrows.length>0,
  stepActor:(a,b,k,c)=>{
    actorCalls++;assert.equal(c.actionEnabled,false);assert.deepEqual(k,{left:false,right:false,up:false,down:false,jump:false,attack:false});
    if(a.slot==="p1")return base(a,b,k,c);
    const n=stepUryuuFirstJ(a.candidateJ,{animation:c.animation});
    return {...a,...n,candidateJ:n,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
  },
  pushBodies:pushLocalStockBodies,resolveContacts(){contactCalls++;assert.fail("ordinary combat cannot poll under timeout lock");},
  stepTimeoutProjectiles:(pair,c)=>{
   tailCalls++;assert(ownsBattleTimeout(clock,c.timeoutReceipt));assert.equal(c.timeoutHpLocked,true);
   return advanceUryuuTrainingArrows(entry,pair,c,{sourceOwner:null,teamBoundary:true,settlementLocked:true,body:localStockWorldBody});
  }
 };
 const originalArrow=state.p2.uryuuArrows[0],begin=state;
 state=stepLocalDuel(state,[{attack:true},{attack:true}],hooks);
 assert.equal(state.phase,"time-over");assert.equal(state.ordinaryTimeoutWorld,true);
 assert.equal(state.animation,true);assert.equal(state.p2.uryuuArrows[0].hold,originalArrow.hold-1);
 assert.equal(state.tick,begin.tick+1);assert.equal(tailCalls,1);assert.equal(actorCalls,2);
 assert(ownsBattleTimeout(clock,state.result));const receipt=state.result;
 for(let i=0;i<100&&state.p2.uryuuArrows.length;i++){
  const p=state,old=clock.snapshot();
  state=stepLocalDuel(state,[{attack:true},{attack:true}],hooks);
  if(p.freeze>1){
   assert.equal(state.tick,p.tick);assert.deepEqual(clock.snapshot(),old);assert.equal(state.p2,p.p2);
  }
  actual.push(...state.contacts);
  assert.equal(state.result,receipt);assert.equal(state.p1.hp,500);
 }
 assert.equal(actual.length,1);assert.equal(actual[0].hpLocked,true);
 assert.equal(state.p2.uryuuArrows.length,0);assert.equal(contactCalls,0);assert.equal(clock.snapshot().displayTime,0);
 assert.equal(state.p2.teamActorIdentity,oldId);assert.equal(state.p2.qi,8);
});
test("locked arrow runner rejects copied time-over, wrong mode, foreign arrow/caster and disabled birth gate",()=>{
 const s=fixture(),c={mode:12,stage:XIANSHI_STAGE,animation:true,clock:s.clock,timeoutReceipt:s.event},o={sourceOwner:null,teamBoundary:true,settlementLocked:true,body:localStockWorldBody};
 assert.equal(advanceUryuuTrainingArrows(entry,s.pair,{...c,timeoutReceipt:{...s.event}},o),null);
 assert.equal(advanceUryuuTrainingArrows(entry,s.pair,{...c,mode:40},o),null);
 assert.equal(advanceUryuuTrainingArrows(entry,s.pair,c,{...o,sourceOwner:s.pair.p2}),null);
 assert.equal(advanceUryuuTrainingArrows(entry,{...s.pair,p2:{...s.pair.p2,uryuuArrows:[{...s.pair.p2.uryuuArrows[0]}]}},c,o),null);
 assert.equal(advanceUryuuTrainingArrows(entry,{...s.pair,p2:{...s.pair.p2,id:"sasuke"}},c,o),null);
});

test("ordinary arrow collision on the locked zero callback and normal combat have different HP semantics",()=>{
 const s=fixture({near:true});
 const locked=next(s,s.pair,true);
 assert.equal(locked.contacts.length,1);assert.equal(locked.contacts[0].hpLocked,true);
 assert.equal(locked.p1.hp,s.pair.p1.hp);assert.equal(locked.p2.qi-s.pair.p2.qi,2);
 assert.equal(s.projection.result.lastLoser.qi,s.pair.p2.qi);
 const normal=advanceUryuuTrainingArrows(entry,s.pair,{mode:12,stage:XIANSHI_STAGE,animation:true},{sourceOwner:null,teamBoundary:true});
 assert.equal(normal.contacts.length,1);assert.equal(normal.contacts[0].hpLocked,undefined);
 assert.equal(normal.p1.hp,s.pair.p1.hp-20);assert.equal(normal.p2.qi-s.pair.p2.qi,2);
});
