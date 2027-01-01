// Test the test driver's assertions against intentionally fabricated data,
// never production actors/receipts. Real browser positive remains pending.
import test from "node:test";
import assert from "node:assert/strict";
import {assertRenjiSecondResultEvidence,chooseRenjiSecondResultKeys} from "./helpers/arcade-renji-second-result-live.mjs";
const actor=(x,facing=1)=>({x,facing,pose:"idle",actionState:0,canBeHit:true});
const g={phase:"battle",round:1,p1:actor(440),p2:actor(515,-1)};
test("controlled result fixture uses only physical approach, released idle and legal ordinary J",()=>{
 assert.deepEqual(chooseRenjiSecondResultKeys("player-ko",g,[]),{direction:"d",attack:false});
 let pair={...g,p2:actor(470,-1)};
 assert.deepEqual(chooseRenjiSecondResultKeys("player-ko",pair,[]),{direction:null,attack:true});
 assert.deepEqual(chooseRenjiSecondResultKeys("cpu-ko",pair,[]),{direction:null,attack:false});
 assert.deepEqual(chooseRenjiSecondResultKeys("cpu-wall-ko",{...g,p1:{...actor(10),isTouchSide:true},p2:actor(36,-1)},[]),{direction:null,attack:false});
 // Previous real uncontrolled-in-space approach hit the wall on KO. Walk
 // toward centre before the source fatal window; no state or HP changes.
 assert.deepEqual(chooseRenjiSecondResultKeys("cpu-ko",{...g,p1:actor(205),p2:actor(231,-1)},[]),{direction:"d",attack:false});
 pair={...pair,p1:{...pair.p1,actionState:10,pose:"attack"}};
 assert.deepEqual(chooseRenjiSecondResultKeys("player-ko",pair,[]),{direction:null,attack:false});
 assert.deepEqual(chooseRenjiSecondResultKeys("player-time",g,[{round:1,kind:"hit",attacker:"p1",hitVO:{id:"k1"}}]),{direction:null,attack:false});
 assert.deepEqual(chooseRenjiSecondResultKeys("player-ko",{...g,settle:{nextRound:{actionEnabled:false}}},[]),{direction:null,attack:false});
 assert.deepEqual(chooseRenjiSecondResultKeys("cpu-ko",{...g,phase:"ko-result"},[]),{direction:null,attack:false});
 assert.deepEqual(chooseRenjiSecondResultKeys("player-ko",{...g,p1:{...actor(940),isTouchSide:true},p2:actor(975,-1)},[]),{direction:"a",attack:false});
});
function example(targetActionState=21){
 const initialScore=36800,delta=targetActionState===21||targetActionState===22?16:0,perRound=24*16+16000+delta;
 const contacts=[];
 for(let round=1;round<=2;round++)for(let i=0;i<25;i++){
   const pre=initialScore+(round-1)*perRound+i*16;
   contacts.push({round,tick:50+i*30,kind:i===24?"ko":"hit",attacker:"p1",frame:132,hpBefore:500-i*20,hpAfter:480-i*20,
     hitVO:{id:"k1",power:20,hitType:2},...(i===24?{scoreProof:{priorMainHitIdAtDie:"k1",targetActionState,before:pre,afterDie:pre+16000,afterMainHit:pre+16000+delta}}:{})});
 }
 const rounds=[1,2].map(round=>({round,death:{hp:0,alive:false,state:21},deathStages:["beaten","dead"],
  deathFrames:[1035,1063,1072],koFrames:[145,190],winnerFrames:[1198,1220],finalQi:[85*round,40*round]}));
 const starts=[1,2].map(round=>({round,p1:{id:"naruto",hp:500,qi:85*(round-1)},p2:{id:"renji",hp:500,qi:40*(round-1)}}));
 return {receipt:{winner:1,p1Wins:2,p2Wins:0,completedRound:2,cause:"ko"},initialScore,score:initialScore+perRound*2,contacts,rounds,starts,
  draws:{sourceCalls:100,ordinaryHigh:100,attack:[],move:[],audio:[[8064,44100,1,false],[57152,22050,1,false],[19264,22050,1,false],[55532,22050,2,false]],visual:{ko:1,narutoWin:1}},
  missionDraws:2,physical:[["keydown","KeyJ"],["keyup","KeyJ"]]};
}
test("fixture needs exact two real source chains and uses the observed DIE/HIT_TARGET recipient state, not guessed lethal score",()=>{
 assert.doesNotThrow(()=>assertRenjiSecondResultEvidence(example(21),"player-ko"));
 assert.doesNotThrow(()=>assertRenjiSecondResultEvidence(example(23),"player-ko"));
 const missing=example();delete missing.contacts[24].scoreProof.targetActionState;
 assert.throws(()=>assertRenjiSecondResultEvidence(missing,"player-ko"),/actual victim source state/);
 const invalid=example();invalid.contacts[24].scoreProof.afterMainHit+=1;
 assert.throws(()=>assertRenjiSecondResultEvidence(invalid,"player-ko"));
 const skipped=example();skipped.contacts.splice(8,1);
 assert.throws(()=>assertRenjiSecondResultEvidence(skipped,"player-ko"),/25-contact KO/);
 const extraDraw=example();extraDraw.missionDraws=3;
 assert.throws(()=>assertRenjiSecondResultEvidence(extraDraw,"player-ko"),/extra stage draw/);
});


test("ordinary result observation may batch only released controls and preserves death/transition sampling",async()=>{
 const {chooseOrdinaryResultObserverMs:ms}=await import("./helpers/arcade-renji-second-result-live.mjs");
 const state={phase:"battle",p1:{actionState:10},p2:{pose:"hurt"}}, fast={fast:true};
 assert.equal(ms("player-ko",state),17);
 assert.equal(ms("player-ko",state,{...fast,attack:true}),17);
 assert.equal(ms("player-ko",state,{...fast,direction:"d"}),17);
 assert.equal(ms("cpu-wall-ko",state,fast),17);
 assert.equal(ms("player-time",state,fast),17);
 assert.equal(ms("player-ko",state,fast),170); // <= 11 actual world callbacks, <=1 ordinary J per press; contact ring64
 assert.equal(ms("player-ko",{...state,reason:"boundary"},fast),17);
 assert.equal(ms("player-ko",{phase:"battle",p1:{actionState:0},p2:{pose:"idle"}},fast),17);
 assert.equal(ms("player-ko",{phase:"battle",p1:{actionState:0},p2:{pose:"idle"},settle:{nextRound:{actionEnabled:false}}},fast),170);
 for(const phase of ["beaten","bounce","down",undefined])assert.equal(ms("player-ko",{phase:"ko-result",settle:{ko:{phase}}},fast),17);
 assert.equal(ms("player-ko",{phase:"ko-result",settle:{ko:{phase:"dead"},transitionFrame:21}},fast),100);
 assert.equal(ms("player-ko",{phase:"ko-result",settle:{ko:{phase:"dead"},transitionFrame:22}},fast),17);
});


// Browser assertion counterexamples only; no live authorizers.
test("R4 mixed result observer pauses physical J until one actual P2 original K1 then resumes",()=>{
 const pair={...g,p2:actor(470,-1)},first={round:1,kind:"hit",attacker:"p1",hitVO:{id:"k1"}},counter={round:1,kind:"hit",attacker:"p2",hitVO:{id:"k1"}};
 assert.equal(chooseRenjiSecondResultKeys("player-ko",pair,[],{fourth:true}).attack,true);
 assert.equal(chooseRenjiSecondResultKeys("player-ko",pair,[first],{fourth:true}).attack,false);
 assert.equal(chooseRenjiSecondResultKeys("player-ko",pair,[first,counter],{fourth:true}).attack,true);
 assert.equal(chooseRenjiSecondResultKeys("player-ko",{...pair,round:2},[first],{fourth:true}).attack,true);
});
test("R4 result assertion uses true wounded first KO +2400 and true full second KO +16000, not previous fixed full health bonus",()=>{
 const p=example(),initialScore=110400;let running=initialScore;
 p.initialScore=initialScore;p.contacts.forEach(h=>{if(h.kind==="ko"){const award=h.round===1?2400:16000;
 h.scoreProof.before=running;h.scoreProof.afterDie=running+award;h.scoreProof.afterMainHit=running+award+16;running+=award;}running+=16;});
 p.contacts.splice(1,0,{round:1,tick:80,kind:"hit",attacker:"p2",frame:137,hpBefore:500,hpAfter:460,hitVO:{id:"k1",power:40,hitType:1,hitx:3}});
 p.score=running;p.missionDraws=4;p.seriesClock={sourceIndex:3,receipt:p.receipt,clock:{round:3,gameTime:60,renderTimeFrame:9}};
 p.starts.forEach(s=>{s.p2.id="kenpachi";s.p1.energy=100;s.p2.energy=100;if(s.round===2){s.p1.qi=88.2;s.p2.qi=46.8;}});
 p.rounds.forEach(r=>{r.winnerHpAtDie=r.round===1?460:500;r.deathFrames=[1060,1089,1096];r.finalQi=[85*r.round+3.2,40*r.round+6.8];});
 p.draws.attack=[{roll:.0499}];p.draws.sourceCalls++;Object.assign(p.draws.visual,{kenpachiJ:1,narutoHurt:1,kenpachiHurt:1,narutoJ:1});
 p.draws.audio.push(...Array.from({length:50},()=>[8064,44100,1,false]),...Array.from({length:50},()=>[16128,22050,1,false]),[7423,22050,1,false],[7200,11025,1,false],[7200,11025,1,false]);
 const verify=()=>assertRenjiSecondResultEvidence(p,"player-ko",{fourth:true});assert.doesNotThrow(verify);assert.equal(p.score,129600);
 p.rounds[0].winnerHpAtDie=500;assert.throws(verify);p.rounds[0].winnerHpAtDie=460;
 p.contacts[1].hitVO.power=20;assert.throws(verify);p.contacts[1].hitVO.power=40;
 p.contacts.splice(1,1);assert.throws(verify,/one actual Kenpachi/);
});
// This is a deliberately fabricated expected-proof row only to catch a bad
// browser assertion. It cannot mint real source receipts or actor authority.
const bankaiProof=(time=false)=>{
 const initialScore=73600,perRound=time?1:17,contacts=[];
 for(let round=1;round<=2;round++)for(let i=0;i<perRound;i++){
  const fatal=!time&&i===16;
  contacts.push({round,tick:30+i*30,kind:fatal?"ko":"hit",attacker:"p2",frame:148,hpBefore:500-i*30,hpAfter:Math.max(0,470-i*30),
   hitVO:{id:"k1",power:30,hitType:1},...(fatal?{scoreProof:{priorMainHitIdAtDie:null,targetActionState:21,before:initialScore,afterDie:initialScore,afterMainHit:initialScore}}:{})});
 }
 const rounds=[1,2].map(round=>({round,death:{hp:0,alive:false,state:21},deathStages:["beaten","dead"],deathFrames:[1033,1061,1070],koFrames:[145,190],
  winnerFrames:[989,994,1011],finalQi:[30*.08*perRound*round,30*.17*perRound*round],
  ...(time?{timeout:{clock:{displayTime:0,isTimerOver:true},p1:470,p2:500,alive:[true,true]},timeFrames:[220,263]}:{})}));
 const starts=[1,2].map(round=>({round,p1:{id:"naruto",hp:500,qi:30*.08*perRound*(round-1)},p2:{id:"ichigo_wanjie",hp:500,qi:30*.17*perRound*(round-1)}}));
 const receipt={winner:2,p1Wins:0,p2Wins:2,completedRound:2,cause:time?"time-over":"ko"};
 const impactAudio=Array.from({length:perRound*2},()=>[[8064,44100,1,false],[7423,22050,1,false]]).flat();
 return {receipt,initialScore,score:initialScore,starts,rounds,contacts,seriesClock:{sourceIndex:2,receipt,clock:{round:3,gameTime:60,renderTimeFrame:time?0:9}},
  draws:{sourceCalls:100+perRound*2,ordinaryHigh:100,attack:Array(perRound*2).fill({roll:.0499}),move:[],visual:{ko:1,time:1,bankaiWin:1,bankaiJ:1},
    winnerChildren:Array.from({length:36},(_,i)=>i+1),dieVoiceDraws:[],audio:[...impactAudio,[57152,22050,1,false],[19264,22050,1,false],[12960,11025,1,false],[58204,22050,1,false]]},
  missionDraws:3,physical:[["keydown","KeyD"],["keyup","KeyD"]]};
};
test("R3 CPU assertion requires raw 30 even on last true 20 HP, exact 17 contacts a round, no score, actual source winner media",()=>{
 const verify=p=>assertRenjiSecondResultEvidence(p,"cpu-ko",{third:true});
 assert.doesNotThrow(()=>verify(bankaiProof()));
 const wrong=bankaiProof();wrong.contacts[16].hitVO.power=20;
 assert.throws(()=>verify(wrong));
 const hp=bankaiProof();hp.contacts[16].hpAfter=-10;assert.throws(()=>verify(hp));
 const qi=bankaiProof();qi.rounds[1].finalQi[0]-=.8;assert.throws(()=>verify(qi),/raw original power/);
 const score=bankaiProof();score.contacts[16].scoreProof.afterDie+=16;assert.throws(()=>verify(score));
 const prior=bankaiProof();prior.contacts[16].scoreProof.priorMainHitIdAtDie="k1";assert.throws(()=>verify(prior));
 const missing=bankaiProof();missing.draws.winnerChildren.pop();assert.throws(()=>verify(missing),/36-child/);
 const pcm=bankaiProof();pcm.draws.audio=pcm.draws.audio.filter(a=>a[0]!==58204);assert.throws(()=>verify(pcm));
});

test("R3 CPU TIME needs one raw30 lead per round, actual unequal both-alive at zero, no KO score",()=>{
 const check=p=>assertRenjiSecondResultEvidence(p,"cpu-time",{third:true});
 assert.doesNotThrow(()=>check(bankaiProof(true)));
 const tie=bankaiProof(true);tie.rounds[0].timeout.p1=500;assert.throws(()=>check(tie));
 const died=bankaiProof(true);died.rounds[0].timeout.alive[0]=false;assert.throws(()=>check(died));
 const extra=bankaiProof(true);extra.contacts.push(extra.contacts[0]);assert.throws(()=>check(extra));
 const scored=bankaiProof(true);scored.score+=16;assert.throws(()=>check(scored));
});
