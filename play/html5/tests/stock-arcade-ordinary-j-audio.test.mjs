import test from "node:test";
import assert from "node:assert/strict";
import * as transport from "../core/local-round-audio.mjs";
import {createFirstJFx} from "../core/first-j-fx-playback.mjs";

test("Mode20 ordinary Ichigo and Naruto J use one trusted ready round transport, original cue IDs and one lifecycle",async()=>{
 // This stand-in measures actual calls into the existing round transport;
 // the real browser checks PCM and native context state.
 const old=Object.getOwnPropertyDescriptor(globalThis,"AudioContext"),contexts=[],played=[];
 class Context {
   constructor(){this.state="suspended";this.destination={};this.resumes=0;this.closed=0;contexts.push(this);}
   async resume(){this.resumes++;this.state="running";}
   async close(){this.closed++;this.state="closed";}
   createGain(){return {gain:{value:0},connect(){},disconnect(){}};}
   createBufferSource(){return {buffer:null,connect(g){this.gain=g;return g;},disconnect(){},start(){played.push([this.buffer,this.gain.gain.value]);this.onended?.();}};}
 }
 globalThis.AudioContext=Context;
 let audio;
 try{
   const ichigo={swing:{source:73,length:8064,sampleRate:44100},hit:{source:27,length:7423,sampleRate:22050}},
     naruto={swing:{source:58,length:5040,sampleRate:44100},hit:{source:3,length:8064,sampleRate:11025}},guard={source:14,length:13824,sampleRate:22050};
   const volume=.47;
   assert.equal(typeof transport.createStockArcadeOrdinaryJAudio,"function","Mode20 must share previously unlocked round transport, not a new key-gated first-J context");
   audio=transport.createStockArcadeOrdinaryJAudio({ichigo,naruto,guard,getSfxGain:()=>volume});
   audio.playIchigo("hit");assert.equal(contexts.length,0);assert.deepEqual(played,[]);
   // Existing arcade entry calls unlock before ordinary J input.
   audio.unlock();audio.unlock();for(let i=0;i<5;i++)await Promise.resolve();
   assert.equal(contexts.length,1);assert.equal(contexts[0].resumes,1);
   const fx=createFirstJFx({frames:Array(8).fill({}),atlas:{},guardFrames:Array(8).fill({}),guardAtlas:{},play:audio.playIchigo,random:()=>0});
   const cpu=createFirstJFx({frames:Array(10).fill({}),atlas:{},hitType:2,play:cue=>audio.play(cue==="swing"?58:cue==="hit"?3:-1),random:()=>0});
   fx.advance({animation:true,swing:true,contact:{kind:"hit",hitType:1,hitCenter:{x:10,y:10}}});assert.equal(fx.witness().source,519);
   cpu.advance({animation:true,swing:true,contact:{kind:"hit",hitType:2,hitCenter:{x:10,y:10}}});assert.equal(cpu.witness().source,662);
   fx.advance({animation:true,contact:{kind:"block",hitCenter:{x:11,y:11}}});assert.equal(fx.witness().source,571);
   audio.playIchigo("break");audio.playIchigo("unknown");audio.play(-1);
   assert.deepEqual(played,[[ichigo.swing,volume],[ichigo.hit,volume],[naruto.swing,volume],[naruto.hit,volume],[guard,volume]]);
   assert.equal(contexts.length,1);assert.equal(contexts[0].resumes,1);
   audio.retire();audio.playIchigo("swing");audio.play(58);audio.unlock();
   assert.equal(played.length,5);assert.equal(contexts.length,1);assert.equal(contexts[0].closed,1);
 }finally{audio?.destroy();if(old)Object.defineProperty(globalThis,"AudioContext",old);else delete globalThis.AudioContext;}
});
