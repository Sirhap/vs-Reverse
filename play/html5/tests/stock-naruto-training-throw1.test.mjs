import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {loadOriginalNarutoThrow1,isOriginalNarutoThrow1} from "../core/original-naruto-throw1.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts,ichigoTrainingCatchRelation,localStockCatchKnownFailed} from "../core/local-duel-contact.mjs";
import {resolveStockFirstJContact} from "../core/stock-first-j.mjs";
import {resolveStockSecondJContact} from "../core/stock-second-j.mjs";
import {narutoTrainingThrow1Body} from "../core/stock-naruto-training-throw1.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";

// Signed real local bytes; Node uses only PNG/WAV headers, not real paint/audio.
const root=fileURLToPath(new URL("../assets/",import.meta.url));
globalThis.location={origin:"null"};
globalThis.fetch=async input=>{
 const u=new URL(input),p=fileURLToPath(u);assert(["naruto-throw1/","naruto-zhao3/","stock-ichigo-hurt-voice/","ichigo-zhao3-hurt/"].some(dir=>p.startsWith(root+dir)));
 const bytes=await readFile(p),mime=p.endsWith(".png")?"image/png":p.endsWith(".wav")?"audio/wav":"application/json";
 const r=new Response(bytes,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:u.href});return r;
};
globalThis.createImageBitmap=async blob=>{const b=Buffer.from(await blob.arrayBuffer());assert.equal(b.toString("hex",0,8),"89504e470d0a1a0a");return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){}};};
globalThis.OfflineAudioContext=class{
 async decodeAudioData(buffer){
  const b=Buffer.from(buffer);assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WAVE");
  let fmt,data;
  for(let i=12;i+8<=b.length;){const id=b.toString("ascii",i,i+4),len=b.readUInt32LE(i+4),at=i+8;if(id==="fmt ")fmt={numberOfChannels:b.readUInt16LE(at+2),sampleRate:b.readUInt32LE(at+4),align:b.readUInt16LE(at+12)};if(id==="data")data=len;i=at+len+(len%2);}
  assert(fmt&&Number.isFinite(data));return {...fmt,length:data/fmt.align};
 }
};
const pack=await loadOriginalNarutoThrow1({trainingTargetVoice:true});assert(isOriginalNarutoThrow1(pack));
test.after(()=>pack.dispose());
const frame=(f)=>pack.frame(f);
test("registered #737 throw1 original markers and sound cues",()=>{
 assert.deepEqual([frame(520).hit,frame(521).hit.vo.id,frame(522).hit.vo.id,frame(525).hit,frame(526).hit.vo.id,frame(527).hit.vo.id,frame(539).hit,frame(540)],[null,"sh1","sh1",null,"sh12","sh12",null,null]);
 assert.deepEqual([frame(521).hit.vo.power,frame(521).hit.vo.hitType,frame(526).hit.vo.power,frame(526).hit.vo.hitType],[0,11,50,3]);
 assert.deepEqual(pack.sounds(525).map(x=>[x.length,x.sampleRate,x.numberOfChannels]),[[8064,22050,2],[8261,22050,1]]);
 assert.deepEqual(pack.hurtVoice.order.map(id=>[id,pack.hurtVoice.audio[id].length]),[[3,15868],[2,11635]]);
});
function arena(extra={}){
 const stepActor=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1","ground-j2"],p2:["walk","jump","ground-j1","guard"]}});
 const options={stepActor,pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,ichigoThrow:true,narutoThrow1:pack,...extra};
 let s=createLocalDuel({createActor:createLocalStockActor,mode:40,fightTime:-1}), trace=[];
 function act(p1={},p2={}){s=stepLocalDuel(s,[p1,p2],options);trace.push(s);return s;}
 function near(){
  const deadline=s.tick+200;
  while(s.p2.x-s.p1.x>27.5&&s.tick<deadline)act({right:true},{left:true});
  assert(s.p2.x>s.p1.x&&s.p2.x-s.p1.x<=27.5);
  for(let i=0;i<4;i++)act();
  assert.deepEqual([s.p1.pose,s.p2.pose,s.p1.facing,s.p2.facing],["idle","idle",1,-1]);
  assert.equal(ichigoTrainingCatchRelation(s.p1,s.p2),"eligible");
  assert.equal(localStockCatchKnownFailed(s.p2,s.p1),false);
  if(s.animation)act(); // next real world is an animation callback
 }
 return {act,near,trace,get s(){return s;}};
}
const contacts=(trace)=>trace.flatMap(s=>s.contacts);
test("real default local movement admits signed Naruto P2 throw1 and both original contacts",()=>{
 const a=arena();a.near();const start=a.act({}, {left:true,attack:true});
 assert.equal(start.p2.active,"naruto-throw1");
 assert.equal(start.p2.frame,521);
 assert.deepEqual(start.contacts.map(h=>[h.attacker,h.target,h.id,h.sourceFrame,h.hpAfter]),[["p2","p1","sh1",521,1000]]);
 assert.equal(start.p1.frame,777);assert.equal(start.freeze,24);
 for(let i=0;i<150;i++)a.act();
 assert.deepEqual(contacts(a.trace).map(h=>[h.attacker,h.target,h.id,h.hpAfter]),[["p2","p1","sh1",1000],["p2","p1","sh12",950]]);
 assert.deepEqual([a.s.p1.frame,a.s.p2.frame],[1,1]);assert.equal(a.s.p1.hp,950);
});
test("same real animation world has two legal throw1 receipts and both originals are interrupted",()=>{
 const a=arena();a.near();const both=a.act({right:true,attack:true},{left:true,attack:true});
 assert.deepEqual(both.contacts.map(h=>[h.attacker,h.target,h.id,h.sourceFrame,h.hpAfter]),[["p1","p2","sh1",406,1000],["p2","p1","sh1",521,1000]]);
 assert.deepEqual([both.p1.frame,both.p2.frame,both.freeze],[777,1033,24]);
 assert.equal(both.p2.narutoThrow1,null);assert.equal(both.p2.narutoThrow1Pack,null);
 let age=0,prev=both.tick;
 for(let i=0;i<120;i++){
  const n=a.act();if(n.animation&&n.tick!==prev){age++;
   if(age===33)assert.deepEqual([n.p1.active,n.p2.active,n.p1.hurtAge,n.p2.hurtAge],["throw-held","throw-held",33,33]);
   if(age===34)assert.deepEqual([n.p1.frame,n.p2.frame,n.p1.canBeHit,n.p2.canBeHit,n.p1.isAllowBeHit,n.p2.isAllowBeHit],[1,1,false,false,false,false]);
   if(age===35)assert.deepEqual([n.p1.canBeHit,n.p2.canBeHit,n.p1.isAllowBeHit,n.p2.isAllowBeHit],[true,true,true,true]);
  }prev=n.tick;
 }
 assert(age>=35);
 assert.deepEqual(contacts(a.trace).map(h=>[h.attacker,h.target,h.id]),[["p1","p2","sh1"],["p2","p1","sh1"]]);
 assert.deepEqual([a.s.p1.frame,a.s.p2.frame,a.s.p1.hp,a.s.p2.hp],[1,1,1000,1000]);
});
test("known distant direction+J remains ordinary attack; no counterfeit capture",()=>{
 const a=arena();assert(localStockCatchKnownFailed(a.s.p2,a.s.p1));a.act();const s=a.act({}, {left:true,attack:true});
 assert.equal(s.p2.actionLabel,"砍1");assert.notEqual(s.p2.active,"naruto-throw1");
 for(let i=0;i<40;i++)a.act();
 assert.deepEqual(contacts(a.trace),[]);
});

test("held J from earlier distant normal action never creates a fresh catch window",()=>{
 const a=arena();a.act();
 a.act({}, {left:true,attack:true});
 for(let i=0;i<70;i++)a.act({right:true},{left:true,attack:true});
 assert.equal(contacts(a.trace).some(h=>h.attacker==="p2"&&h.id==="sh1"),false);
 assert(a.s.p2.narutoCatchJ?.left===0);
});
test("ordinary P1 J1 and new signed P2 catch are sampled before either hurt",()=>{
 const a=arena();a.near();a.act({attack:true});
 while(a.s.p1.frame!==130&&a.s.tick<250)a.act();
 assert.equal(a.s.p1.frame,130);
 if(a.s.animation)a.act();
 const h=a.act({}, {left:true,attack:true});
 assert.deepEqual(h.contacts.map(c=>[c.attacker,c.id,c.sourceFrame,c.hpAfter]),[["p1","k1",131,960],["p2","sh1",521,1000]]);
 assert.equal(h.freeze,24);assert.deepEqual([h.p1.frame,h.p2.frame],[777,1033]);
});

test("release after genuine capture and recovery permits a second fresh catch",()=>{
 const a=arena();a.near();a.act({}, {left:true,attack:true});
 for(let i=0;i<150;i++)a.act();
 a.near();
 assert.equal(a.s.p2.narutoCatchJ?.held,false);
 const h=a.act({}, {left:true,attack:true});
 assert.equal(h.p2.frame,521);assert.equal(h.contacts[0]?.id,"sh1");
});
for(const elapsed of [5,6])test("source neutral J+K preparation then direction at W+"+elapsed,()=>{
 const a=arena();a.near();const prep=a.act({}, {attack:true,jump:true});
 assert.equal(prep.p2.frame,1);assert.equal(prep.p2.narutoCatchJ?.left,6);
 for(let i=1;i<elapsed;i++)a.act();
 const h=a.act({}, {left:true});
 if(elapsed===5)assert.equal(h.p2.active,"naruto-throw1");
 else {assert.notEqual(h.p2.active,"naruto-throw1");assert.equal(h.p2.narutoCatchJ?.left,0);}
});
test("original earlier directional catch precedes simultaneous J+K",()=>{
 const a=arena();a.near();const h=a.act({}, {left:true,attack:true,jump:true});
 assert.equal(h.p2.frame,521);assert.equal(h.contacts[0]?.id,"sh1");
});

test("ordinary signed Ichigo steel windup still yields to genuine catch",()=>{
 const a=arena({ichigoDownJ:true});a.near();a.act({down:true,attack:true});
 while(a.s.p1.frame!==190&&a.s.tick<200)a.act();
 assert.equal(a.s.p1.steelBody,true);if(a.s.animation)a.act();
 const h=a.act({}, {left:true,attack:true});
 assert.deepEqual(h.contacts.map(c=>[c.attacker,c.id,c.sourceFrame,c.victimFrame,c.hpAfter]),[["p2","sh1",521,191,1000]]);
 assert.equal(h.p1.active,"throw-held");assert.equal(h.p1.steelBody,false);
});
test("signed live F526 may be guarded by real signed guard actor without fake J frame",()=>{
 // Source component boundary, not a claim that an unbroken ordinary capture
 // can leave its target guarding. Both inputs are real local worlds.
 const a=arena();a.near();a.act({}, {left:true,attack:true});
 while(a.s.p2.frame!==526&&a.s.tick<250)a.act();
 assert.equal(a.s.p2.frame,526);assert(narutoTrainingThrow1Body(a.s.p2));
 const g=arena({ichigoOwnGuard:true});g.near();for(let i=0;i<12;i++)g.act({down:true});
 assert.equal(g.s.p1.defenseActive,true);
 const r=resolveLocalStockContacts(g.s.p1,a.s.p2,{animation:true,mode:40,trackQi:true});
 assert.deepEqual(r.contacts.map(c=>[c.id,c.kind,c.attacker,c.target,c.hpAfter,c.energyAfter]),[["sh12","block","p2","p1",997.5,90]]);
 assert.equal(r.freeze,3);
});
test("bare rect and copied Naruto clock cannot forge authenticated J1/J2 target",()=>{
 const a=arena();a.near();a.act({}, {left:true,attack:true});
 const target=a.s.p2;
 assert(narutoTrainingThrow1Body(target));
 const forged={...target,fighterId:"naruto",canBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hpMax:1000,
  narutoThrow1:{...target.narutoThrow1}};
 assert.equal(narutoTrainingThrow1Body(forged),null);
 const attacker={...a.s.p1,id:"ichigo",fighterId:"ichigo",actorSymbol:642,slot:"p1",grounded:true,alive:true,powerRate:1,actionState:10,actionLabel:"砍1",frame:131,cachedBodyFrame:131,facing:1};
 assert.equal(resolveStockFirstJContact({animationTick:true,attacker,victim:forged,allowLivingZeroHp:true,signedThrowTargetBody:pack.frame(521).body}),null);
 assert.equal(resolveStockSecondJContact({animationTick:true,attacker:{...attacker,actionLabel:"砍2",frame:148,cachedBodyFrame:148},victim:forged,allowLivingZeroHp:true,signedThrowTargetBody:pack.frame(521).body}),null);
});
test("real wall catch finish gives facing-left owner +7 secondary recoil and pays it once",()=>{
 const a=arena();
 for(let i=0;i<200&&a.s.p1.x>10.001;i++)a.act({left:true},{left:true});
 assert(a.s.p1.x<=10.001);
 for(let i=0;i<180&&a.s.p2.x-a.s.p1.x>27.5;i++)a.act({}, {left:true});
 for(let i=0;i<12;i++)a.act();
 assert(a.s.p1.isTouchSide);assert.equal(a.s.p2.facing,-1);
 assert(a.s.p2.x>a.s.p1.x&&a.s.p2.x-a.s.p1.x<=27.5);
 if(a.s.animation)a.act();
 const first=a.act({}, {left:true,attack:true});
 assert.equal(first.contacts[0]?.id,"sh1");
 while(a.s.p2.frame!==526&&a.s.tick<500)a.act();
 const finish=a.s;
 assert.deepEqual(finish.contacts.map(h=>[h.id,h.hpAfter]),[["sh12",950]]);
 assert.equal(finish.p2.vec2X,7);assert(Math.abs(finish.p2.damping2X-.9)<1e-8);
 while(a.s.tick===finish.tick)a.act();
 assert(Math.abs(a.s.p2.x-finish.p2.x-3.5)<1e-8);assert(Math.abs(a.s.p2.vec2X-6.1)<1e-8);
});

test("original P1 S+J F197 and P2 F521 capture both pre-sample the signed other body",()=>{
 const a=arena({ichigoDownJ:true});a.near();a.act({down:true,attack:true});
 while(a.s.p1.frame!==196&&a.s.tick<200)a.act();
 assert.equal(a.s.p1.frame,196);if(a.s.animation)a.act();
 const h=a.act({}, {left:true,attack:true});
 assert.deepEqual(h.contacts.map(c=>[c.attacker,c.id,c.sourceFrame,c.hpAfter]),[["p1","kj1",197,920],["p2","sh1",521,1000]]);
 assert.deepEqual([h.p1.frame,h.p2.active,h.p2.hp,h.freeze],[777,"ground-u-fly",920,24]);
 assert.equal(h.p2.narutoThrow1,null);assert.equal(h.p2.narutoThrow1Pack,null);
});
