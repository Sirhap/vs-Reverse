import test from "node:test";
import assert from "node:assert/strict";
import {playCandidateGroundHurtVoice} from "../core/stock-candidate-hurt-voice.mjs";
test("source living grounded-heavy voice: exact half gate, single active channel, no RNG on light or other target",()=>{
 let calls=0,plays=0,busy=false,seed=.5;
 const audio={isPlaying:id=>id===204&&busy,play:id=>{assert.equal(id,204);plays++;busy=true;}},random=()=>{calls++;return seed;};
 const c={target:"p2",kind:"hit",hpAfter:960,hitVO:{hurtType:0,hitType:6}};
 const tryVoice=x=>playCandidateGroundHurtVoice(x,audio,204,random);
 for(const hitType of [1,2,4,10,11])assert(!tryVoice({...c,hitVO:{hurtType:0,hitType}}));
 assert(!tryVoice({...c,target:"p1"}));assert(!tryVoice({...c,hpAfter:0}));assert(!tryVoice({...c,hitVO:{hurtType:1,hitType:6}}));assert.equal(calls,0);
 assert(tryVoice(c));assert.equal(calls,1);assert.equal(plays,1);assert(!tryVoice(c));assert.equal(calls,1);
 busy=false;seed=.500001;assert(!tryVoice(c));assert.equal(calls,2);assert.equal(plays,1);
 seed=0;for(const hitType of [6,3,5,7,8,9]){busy=false;assert(tryVoice({...c,hitVO:{hurtType:0,hitType}}));}
 assert.equal(plays,7);assert.equal(calls,8);
});
test("two registered Madara hurt sounds share one voice channel and choose after probability",()=>{
 const c={target:"p2",kind:"hit",hpAfter:930,hitVO:{hurtType:0,hitType:5}};
 const played=[];let busy=null,calls=0,seeds=[.500001,.5,0,.5,.99999];
 const audio={isPlaying:id=>id===busy,play:id=>{played.push(id);busy=id;}};
 const random=()=>{calls++;return seeds.shift();};
 const run=()=>playCandidateGroundHurtVoice(c,audio,[204,205],random);
 assert(!run());assert.equal(calls,1);
 assert(run());assert.equal(calls,3);assert.deepEqual(played,[204]);
 assert(!run());assert.equal(calls,3);busy=null;
 assert(run());assert.equal(calls,5);assert.deepEqual(played,[204,205]);
});
test("explicit P1 ordinary-heavy owner shares the original probability and active voice gate",()=>{
 const hit={target:"p1",kind:"hit",hpAfter:860,hitVO:{hurtType:0,hitType:6}};
 let busy=null,draws=0;const plays=[];
 const audio={isPlaying:id=>id===busy,play:id=>{plays.push(id);busy=id;}},rng=()=>{draws++;return .5;};
 const run=h=>playCandidateGroundHurtVoice(h,audio,[3,2],rng,"p1");
 assert(!run({...hit,target:"p2"}));assert(!run({...hit,hpAfter:0}));assert(!run({...hit,kind:"block"}));assert.equal(draws,0);
 assert(run(hit));assert.deepEqual(plays,[2]);assert.equal(draws,2);assert(!run(hit));assert.equal(draws,2);
});
