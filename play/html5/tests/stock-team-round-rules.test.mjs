import {beginStockTeamPlayerCandidateGroundKo,beginStockTeamCandidateGroundKo} from "../core/stock-normal-j-ko.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import {createStockTeamRosterProjection,projectStockTeamRoundTransition as project} from "../core/stock-team-round-rules.mjs";
const members=(seat,rows)=>rows.map(([id,comicType])=>({id,comicType,cacheKey:"p"+seat+"_"+id}));
const roster=()=>({mode:12,scope:"team-round-rules-only",battleReady:false,round:1,wins:[0,0],lastLoser:null,groups:[
 {seat:1,active:0,removed:[],members:members(1,[["ichigo",0],["sasuke",1],["naruto",1]])},
 {seat:2,active:0,removed:[],members:members(2,[["ichigo",0],["rukia",0],["naruto",1]])},
]});
const actor=(s,seat,hp,qi=0,hpMax=1000)=>({id:s.groups[seat-1].members[s.groups[seat-1].active].id,hp,qi,hpMax});
const ko=(s,winner,winHP,loseQi,time=30,max=60)=>{
 const frames=[actor(s,1,winner===1?winHP:0,winner===1?12.5:loseQi),actor(s,2,winner===2?winHP:0,winner===2?12.5:loseQi)];
 return project(s,{cause:"ko",winner,frames,gameTime:time,gameTimeMax:max});
};
const draw=(s)=>project(s,{cause:"time-over",winner:null,frames:[actor(s,1,200),actor(s,2,200)],gameTime:0,gameTimeMax:60});
test("a rule projection is never a signed combat receipt; fabricated ready receipt is refused",()=>{
 assert.equal(createStockTeamRosterProjection({mode:12,scope:"original-team-media-handoff",completed:10}),null);
 const s=roster(),r=ko(s,1,430,126.9);
 assert.equal(r.combatReceipt,false);assert.equal(r.battleReady,false);
 assert.equal(s.groups[1].active,0);assert.equal(r.result.groups[1].active,1);
 assert.equal(r.swaps[0].removedCacheKey,"p2_ichigo");assert.equal(r.swaps[0].addedCacheKey,"p2_rukia");
 assert.equal(r.swaps[0].inheritedQi,226);assert.deepEqual(r.healing,{add:100,storedHP:530,nextClampedHP:530,timeRate:.5});
 assert.equal(r.lastWinnerHpToRestore,530);assert.equal(r.gameTimeNext,60);
});
test("team continuation is not two wins, different comics retain own Qi and final third loss exits",()=>{
 let r=ko(roster(),1,430,299);assert.equal(r.swaps[0].inheritedQi,300);
 r=ko(r.result,1,530,180.5);assert.equal(r.swaps[0].inheritedQi,null);assert.deepEqual(r.result.wins,[2,0]);assert.equal(r.continuation,"start-next-team-fight");
 r=ko(r.result,1,630,300);assert.equal(r.swaps.length,0);assert.equal(r.continuation,"return-to-select");assert.equal(r.result.winnerTeam,1);
 assert.deepEqual(r.result.wins,[3,0]);assert.equal(r.lastWinnerHpToRestore,null);assert.equal(ko(r.result,1,700,0),null);
});
test("winner HP source integer capture, minimum5%, unlimited20%, visible clamp",()=>{
 const s=roster();
 assert.deepEqual(ko(s,1,995.9,0,-1,-1).healing,{add:200,storedHP:1195,nextClampedHP:1000,timeRate:1});
 assert.deepEqual(ko(s,1,333.9,0,0,60).healing,{add:50,storedHP:383,nextClampedHP:383,timeRate:0});
 assert.deepEqual(ko(s,1,400.9,0,20,60).healing,{add:66,storedHP:466,nextClampedHP:466,timeRate:1/3});
 const frames=[actor(s,1,620,17,1000),actor(s,2,310,35.8,1000)];
 assert.equal(project(s,{cause:"time-over",winner:1,frames,gameTime:0,gameTimeMax:60}).swaps[0].inheritedQi,135);
 assert.equal(project(s,{cause:"time-over",winner:2,frames,gameTime:0,gameTimeMax:60}),null);
});
test("DRAW both next, stale last loser inheritance retained; asymmetric and exhausted draw differ",()=>{
 let s=roster();s={...s,lastLoser:{id:"earlier",seat:1,comicType:1,qi:135}};
 let r=draw(s);assert.equal(r.swaps.length,2);assert.equal(r.swaps.find(x=>x.seat===1).inheritedQi,235);
 assert.equal(r.swaps.find(x=>x.seat===2).inheritedQi,null);assert.equal(r.healing,null);assert.deepEqual(r.result.wins,[0,0]);
 r=draw(r.result);assert.equal(r.swaps.length,2);assert.deepEqual(r.result.groups.map(g=>g.active),[2,2]);
 r=draw(r.result);assert.equal(r.swaps.length,0);assert.equal(r.continuation,"repeat-current-pair");assert.equal(r.result.finished,false);
 const one=ko(ko(roster(),1,600,0).result,1,600,0).result;
 r=draw(one);assert.equal(r.continuation,"return-to-select");assert.equal(r.result.winnerTeam,1);assert.equal(r.swaps.length,0);
});
test("reject stale/mismatched IDs, HP, clock, winner; never converts empty/mismatched cue into a round",()=>{
 const s=roster();
 assert.equal(project(s,{}),null);
 assert.equal(project(s,{cause:"ko",winner:1,frames:[actor(s,1,300),{...actor(s,2,0),id:"wrong"}],gameTime:1,gameTimeMax:60}),null);
 assert.equal(project(s,{cause:"ko",winner:1,frames:[actor(s,1,300),actor(s,2,1)],gameTime:1,gameTimeMax:60}),null);
 assert.equal(project(s,{cause:"ko",winner:1,frames:[actor(s,1,300),actor(s,2,0)],gameTime:-1,gameTimeMax:60}),null);
});

test("Mode12 candidate KO requires the owned team cache and one-shot actual hit, not a forged candidate or lethal numbers",()=>{
 assert.equal(beginStockTeamCandidateGroundKo({resources:{mode:12,receipt:{completed:10},teams:[[],[]]},member:{id:"chad"},entry:{id:"chad"},attacker:{id:"ichigo",alive:true},victim:{id:"chad",hp:20,alive:true},hit:{kind:"ko",hpBefore:20,hpAfter:0}}),null);
});

test("A copied roster cannot admit a player-side Chad world or reversed seating",async()=>{
 const {createStockTeamPlayerCandidate}=await import("../core/stock-team-player-candidate.mjs");
 const member={id:"chad",seat:1,cacheKey:"p1_chad",pack:{stageTwo:{id:"chad"}}},opponent={id:"naruto",seat:2,cacheKey:"p2_naruto",pack:{}};
 assert.equal(createStockTeamPlayerCandidate({resources:{mode:12,receipt:{completed:10},teams:[[member],[opponent]]},member,opponent,p1Identity:Symbol(),p2Identity:Symbol()}),null);
 assert.equal(createStockTeamPlayerCandidate({member:opponent,opponent:member}),null);
});

test("Reverse candidate KO cannot arise from a forged team member or lethal damage numbers",()=>{
 const member={id:"renji",seat:1,cacheKey:"p1_renji"},opponent={id:"naruto",seat:2,cacheKey:"p2_naruto"};
 assert.equal(beginStockTeamPlayerCandidateGroundKo({resources:{mode:12,receipt:{completed:10},teams:[[member],[opponent]]},
   member,opponent,entry:{id:"renji"},attacker:{id:"naruto",slot:"p2",alive:true},victim:{id:"renji",slot:"p1",hp:20,alive:true},hit:{kind:"ko",hpBefore:20,hpAfter:0}}),null);
});

test("dual candidate body push and CPU admission reject copied non-owned actor entries",async()=>{
 const {createStockTeamPlayerCandidate}=await import("../core/stock-team-player-candidate.mjs");
 const {resolveStockTeamDualCandidateBodyPush}=await import("../core/stock-body-push.mjs");
 const a={fighterId:"chad",actorSymbol:541,heavy:5},b={fighterId:"sasuke",actorSymbol:548,heavy:3};
 assert.equal(resolveStockTeamDualCandidateBodyPush(a,b,{renderHit:true,gameSpeedPlus:.5},{id:"chad"},{id:"sasuke"}),null);
 const member={id:"chad",seat:1,cacheKey:"p1_chad"},opponent={id:"sasuke",seat:2,cacheKey:"p2_sasuke"};
 assert.equal(createStockTeamPlayerCandidate({resources:{mode:12,receipt:{completed:10},teams:[[member],[opponent]]},member,opponent,p1Identity:Symbol(),p2Identity:Symbol()}),null);
});

test("direct first-pair support still requires the actual ordered team-media receipt",async()=>{
 const {supportsStockTeamFirstFight}=await import("../core/stock-team-battle-world.mjs");
 const member=id=>({id,pack:{stageTwo:{id}}});
 assert.equal(supportsStockTeamFirstFight({mode:12,receipt:{completed:10},map:{scene:"xianshi"},teams:[[member("chad")],[member("sasuke")]],assists:[{id:"kon"},{id:"garra"}]}),false);
});

test("Player candidate admission and body push reject copied original symbols and unsigned seat ownership",async()=>{
 const {createStockTeamPlayerCandidate}=await import("../core/stock-team-player-candidate.mjs");
 const {resolveStockTeamPlayerCandidateBodyPush}=await import("../core/stock-body-push.mjs");
 const {supportsTeamPlayerCandidateEntry}=await import("../core/stock-training-candidate-lane.mjs");
 for(const [id,symbol] of [["sasuke",548],["lee",472],["neji",539],["kakashi",642],["gaara",500],["temari",505],["killerbee",759]]){
  const entry={id},member={id,seat:1,cacheKey:"p1_"+id,pack:{[id==="sasuke"?"candidate":"stageTwo"]:entry}},opponent={id:"naruto",seat:2,cacheKey:"p2_naruto",pack:{}};
  assert.equal(supportsTeamPlayerCandidateEntry(entry),false);
  assert.equal(createStockTeamPlayerCandidate({resources:{mode:12,receipt:{completed:10},teams:[[member],[opponent]]},member,opponent,p1Identity:Symbol(),p2Identity:Symbol()}),null);
  const fake={x:110,y:570,vecX:0,heavy:3,speedPlus:.5,isCross:false,isTouchSide:false,destroyed:false,body:{x:101,y:511,width:23,height:56}};
  assert.equal(resolveStockTeamPlayerCandidateBodyPush({...fake,fighterId:id,actorSymbol:symbol},{...fake,x:118,fighterId:"naruto",actorSymbol:737},{renderHit:true,gameSpeedPlus:.5},entry),null);
 }
});

test("a team Lee KO cannot be minted from a cloned HitVO or an unowned roster",async()=>{
 const {supportsTeamPlayerOrdinaryDefeat,beginStockTeamPlayerCandidateGroundKo}=await import("../core/stock-normal-j-ko.mjs");
 assert(supportsTeamPlayerOrdinaryDefeat("lee"));assert(supportsTeamPlayerOrdinaryDefeat("neji")&&supportsTeamPlayerOrdinaryDefeat("kakashi")&&!supportsTeamPlayerOrdinaryDefeat("kakashi_sw"));
 const entry={id:"lee"},member={id:"lee",cacheKey:"p1_lee",pack:{stageTwo:entry}},opponent={id:"naruto",cacheKey:"p2_naruto",pack:{}};
 const at={grounded:true,inAir:false,y:570,alive:true,frame:132,cachedBodyFrame:132};
 const hit={kind:"ko",attacker:"p2",target:"p1",sourceFrame:132,hpBefore:20,hpAfter:0,rawDamage:20,hitVO:{id:"k1",power:20,hitType:2,hurtType:0}};
 assert.equal(beginStockTeamPlayerCandidateGroundKo({resources:{teams:[[member],[opponent]],receipt:{}},member,opponent,entry,attacker:{...at,id:"naruto",slot:"p2",teamActorKey:opponent.cacheKey},victim:{...at,id:"lee",slot:"p1",hp:20,teamActorKey:member.cacheKey},hit}),null);
});

test("a pose label or fabricated team cache cannot grant P1 Lee's source victory timeline",async()=>{
 const {createCandidateRoundWinner}=await import("../core/stock-arcade-candidate-round-actors.mjs");
 const entry={id:"lee",reactions:{sound:()=>({length:20000})}},member={id:"lee",seat:1,pack:{stageTwo:entry}};
 assert.equal(createCandidateRoundWinner(entry,{seat:1,member,resources:{teams:[[member],[]],receipt:{}}}),null);
 assert.equal(createCandidateRoundWinner(entry,{seat:0}),null);
});

test("the next P2-only intro may not be authorized by a copied owner, winner, order or swap",async()=>{
 const {createStockFirstRoundIntroController}=await import("../core/stock-first-round-intro.mjs");
 const one={id:"lee",cacheKey:"p1_lee"},two={id:"sasuke",cacheKey:"p2_sasuke"};
 const resources={teams:[[one],[two]],receipt:{completed:10}};
 const teamSwap={round:2,winner:1,cause:"time-over",swaps:[{seat:2}],activeKeys:[one.cacheKey,two.cacheKey]};
 assert.throws(()=>createStockFirstRoundIntroController({teamPair:[one,two],teamIntroSeat:2,round:2,teamResources:resources,teamSwap}));
});

test("copying a cross-comic substitution cannot replay a native P2-only entrance",async()=>{
 const {createStockFirstRoundIntroController}=await import("../core/stock-first-round-intro.mjs");
 const one={id:"lee",cacheKey:"p1_lee",pack:{}},two={id:"ichigo",cacheKey:"p2_ichigo",pack:{}};
 const resources={teams:[[one],[two]],receipt:{completed:10}};
 const swap={round:2,winner:1,cause:"ko",actualSwap:true,retainedIdentity:true,active:["lee","ichigo"],
   swaps:[{seat:2,removed:"naruto",added:"ichigo",addedCacheKey:two.cacheKey}],activeKeys:[one.cacheKey,two.cacheKey]};
 assert.throws(()=>createStockFirstRoundIntroController({teamPair:[one,two],teamResources:resources,teamSwap:swap,teamIntroSeat:2,round:2}));
});

test("source DIE records loser Qi before the last beHit award; the winner keeps its later hit award",async()=>{
 const {beginStockTeamLeeVictoryKo}=await import("../core/stock-normal-j-ko.mjs");
 const p1=members(1,[["lee",1],["chad",0],["renji",0]]),p2=members(2,[["naruto",1],["sasuke",1],["ichigo",0]]);
 const base=roster(),initial={...base,groups:base.groups.map((g,i)=>({...g,members:[p1,p2][i]}))};
 const observed=project(initial,{cause:"ko",winner:1,frames:[{id:"lee",hp:460,hpMax:500,qi:88.2},{id:"naruto",hp:0,hpMax:500,qi:45.2}],gameTime:12,gameTimeMax:30});
 assert.equal(observed.result.lastLoser.qi,45);assert.equal(observed.swaps[0].inheritedQi,145);assert.equal(observed.healing.nextClampedHP,500);
 assert.equal(beginStockTeamLeeVictoryKo({resources:{teams:[p1,p2],receipt:{}},member:p1[0],opponent:p2[0],entry:{id:"lee"},hit:{kind:"ko",hpBefore:20,hpAfter:0,hitVO:{power:20}}}),null);
});
