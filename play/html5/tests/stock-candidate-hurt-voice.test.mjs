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
