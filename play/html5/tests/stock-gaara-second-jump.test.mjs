import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "../core/original-arcade-second-stage.mjs";
import {createTrainingCandidateHooks} from "../core/stock-training-candidate-lane.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";

// Real local signed bytes and actual candidate hook. Browser raster/PCM decode
// are mocked here; real audio/visual acceptance is a separate browser test.
const assets=new URL("../assets/",import.meta.url);
const old=new Map(["location","fetch","createImageBitmap","OfflineAudioContext","AudioBuffer"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
const buffers=({length,numberOfChannels,sampleRate})=>{const data=Array.from({length:numberOfChannels},()=>new Float32Array(length));return {length,numberOfChannels,sampleRate,getChannelData:i=>data[i],copyToChannel:(a,i)=>data[i].set(a)};};
const entries=new Map(),calls=[];
try{
 globalThis.location={origin:assets.origin};
 globalThis.fetch=async url=>{calls.push(url.pathname);assert(url.href.startsWith(assets.href));assert(/\/(stock-(?:gaara|neji)-(?:motion|j1|reactions|air)|candidate-dash\/(?:gaara|neji)|footsteps|stock-heavy-hit-effects|stock-rukia-j3-impact-audio|stock-ground-dash-fx|stock-air-dash-fx|garra-effects|garra-hit-audio|ichigo-zhao3-hurt|ichigo-breakfall|round-ko|ko-actors|rukia-air-u-floor-effects|stock-rukia-air-u-floor-audio)\//.test(url.pathname),"only registered signed character/footstep resources: "+url.pathname);
  const b=await readFile(url),mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":url.pathname.endsWith(".wav")?"audio/wav":"audio/mpeg";
  const r=new Response(b,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;};
 globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
 globalThis.AudioBuffer=class{constructor(o){return buffers(o);}};
 globalThis.OfflineAudioContext=class{async decodeAudioData(raw){const b=Buffer.from(raw);if(b.toString("ascii",0,4)!=="RIFF")return buffers({numberOfChannels:2,length:b.length===6167?16128:13824,sampleRate:44100});
  let o=12,fmt=null,data=0;while(o+8<=b.length){const k=b.toString("ascii",o,o+4),n=b.readUInt32LE(o+4);o+=8;if(k==="fmt ")fmt=[b.readUInt16LE(o+2),b.readUInt32LE(o+4),b.readUInt16LE(o+14)];if(k==="data")data=n;o+=n+(n%2);}
  assert(fmt&&data);return buffers({numberOfChannels:fmt[0],sampleRate:fmt[1],length:data/(fmt[0]*fmt[2]/8)});}};
 for(const id of ["gaara","neji"]){const entry=await loadOriginalArcadeSecondFighter({id,seat:2,training:true});assert(isOriginalArcadeSecondFighter(entry,id),JSON.stringify(calls));entries.set(id,entry);}
}finally{for(const [k,d] of old)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
const camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}};
function route(face,policy,{mode=40,enabled=true,id="gaara",symbol=id==="gaara"?500:539}={}){
 const hook=createTrainingCandidateHooks(entries.get(id));assert(hook);
 let a={...createLocalStockActor(id,{slot:"p2",x:640,y:570,facing:face}),actorSymbol:symbol,hpMax:1000,qi:0,fzqi:100};
 const b={...createLocalStockActor("ichigo",{slot:"p1",x:640+face*145,y:570,facing:-face}),actorSymbol:642,hpMax:1000,qi:0,fzqi:100},rows=[];
 for(let t=1;t<180;t++){
  const input=policy(a,t,rows),animation=t%2===0;
  a=hook.stepActor(a,b,input,{mode,stage:XIANSHI_STAGE,camera,tick:t,outerTick:t,animation,actionEnabled:enabled});
  assert(a);rows.push({t,animation,input,frame:a.frame,pose:a.pose,y:a.y,raw:a.vecY,grounded:a.grounded,clock:a.move?.jumpState,event:a.move?.evidence.event});
  if(t>1&&a.pose==="idle")break;
 }
 return rows;
}
const launches=r=>r.filter(z=>z.event==="launch"||z.event==="air-launch");
test("Mode40 real #500 role hook admits second held K only after original grant and rejects a third",()=>{
 for(const face of [-1,1]){
  const rows=route(face,(a,t)=>({jump:t===1||a.inAir})),l=launches(rows);
  assert.equal(l.length,2,"ordinary Gaara's genuine second air jump must be admitted exactly once");
  assert.deepEqual(l.map(a=>[a.event,a.frame,a.raw,a.clock.jumpTimes]),[["launch",50,-15,1],["air-launch",50,-15,0]]);
  const mid=rows.find(r=>r.frame===55),grant=rows.find(r=>r.t>mid.t&&r.clock?.jumpGranted);
  assert(mid&&grant&&rows.filter(r=>r.animation&&r.t>mid.t&&r.t<=grant.t).length===5);
  assert(l[1].t>grant.t&&l[1].y<570);
  const exhausted=rows.find(r=>r.t>l[1].t&&r.frame===55&&r.input.jump&&r.clock?.jumpTimes===0&&r.clock.jumpGranted);assert(exhausted,"third K actually polled after second native grant with zero remaining jumps");
  assert.equal(rows.at(-1).frame,1);assert.equal(rows.at(-1).y,570);
  console.log(JSON.stringify({gaaraSourceSecondJump:face,launches:l.map(r=>[r.t,r.frame,r.raw,r.clock.jumpTimes,r.y]),midair:mid.t,grant:grant.t,third:exhausted.t,land:rows.at(-1).t}));
 }
});
test("one early K pulse, classic J veto, disabled controls and non-Mode40 scope do not add a second launch",()=>{
 for(const policy of [(a,t)=>({jump:t===1||t===5}),(a,t)=>({jump:t===1||a.inAir,attack:t!==1&&a.inAir})]){
  const rows=route(-1,policy);assert.equal(launches(rows).length,1);assert.equal(rows.at(-1).frame,1);
 }
 assert.equal(launches(route(-1,(a,t)=>({jump:t===1||a.inAir}),{mode:22})).length,1);
 assert.equal(launches(route(-1,(a,t)=>({jump:t===1||a.inAir}),{symbol:539})).length,1);
 assert.equal(launches(route(-1,(a,t)=>({jump:t===1||a.inAir}),{symbol:null})).length,2,"the original host represents ordinary pre-action actors without a stamped symbol");
 const early=route(-1,(a,t)=>({jump:t===1||t===5}));assert(early.some(r=>r.t===5&&r.input.jump&&r.clock?.jumpTimes===1&&!r.clock.jumpGranted));
 assert.equal(launches(route(-1,()=>({jump:true}),{enabled:false})).length,0);
});

test("ordinary Neji #539 public second airborne jump obeys the actual F55 grant and one remaining budget",()=>{
 for(const face of [-1,1]){const rows=route(face,(a,t)=>({jump:t===1||a.inAir}),{id:"neji"}),l=launches(rows);assert.deepEqual(l.map(a=>[a.event,a.frame,a.raw,a.clock.jumpTimes]),[["launch",50,-15,1],["air-launch",50,-15,0]]); const mid=rows.find(r=>r.frame===55),grant=rows.find(r=>r.t>mid.t&&r.clock?.jumpGranted);assert(mid&&grant&&rows.filter(r=>r.animation&&r.t>mid.t&&r.t<=grant.t).length===5);assert(l[1].t>grant.t&&l[1].y<570);assert(rows.some(r=>r.t>l[1].t&&r.frame===55&&r.input.jump&&r.clock?.jumpTimes===0&&r.clock.jumpGranted));assert.equal(rows.at(-1).frame,1);assert.equal(rows.at(-1).y,570);console.log(JSON.stringify({nejiSourceSecondJump:face,launches:l.map(r=>[r.t,r.frame,r.raw,r.clock.jumpTimes,r.y]),grant:grant.t,land:rows.at(-1).t}));}
 for(const policy of [(a,t)=>({jump:t===1||t===5}),(a,t)=>({jump:t===1||a.inAir,attack:t!==1&&a.inAir})])assert.equal(launches(route(-1,policy,{id:"neji"})).length,1);
 assert.equal(launches(route(-1,(a,t)=>({jump:t===1||a.inAir}),{id:"neji",symbol:500})).length,1);assert.equal(launches(route(-1,(a,t)=>({jump:t===1||a.inAir}),{id:"neji",mode:22})).length,1);assert.equal(launches(route(-1,()=>({jump:true}),{id:"neji",enabled:false})).length,0);
});
