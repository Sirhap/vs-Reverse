import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "../core/original-arcade-second-stage.mjs";
import {createTrainingCandidateHooks} from "../core/stock-training-candidate-lane.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {hasNejiAirDashBishaGrant,isNejiAirDashReceipt} from "../core/stock-ground-dash.mjs";

// Real local signed bytes and actual candidate hook. Browser raster/PCM decode
// are mocked here; real audio/visual acceptance is a separate browser test.
const assets=new URL("../assets/",import.meta.url);
const old=new Map(["location","fetch","createImageBitmap","OfflineAudioContext","AudioBuffer"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
const buffers=({length,numberOfChannels,sampleRate})=>{const data=Array.from({length:numberOfChannels},()=>new Float32Array(length));return {length,numberOfChannels,sampleRate,getChannelData:i=>data[i],copyToChannel:(a,i)=>data[i].set(a)};};
let entry;const calls=[];
try{
 globalThis.location={origin:assets.origin};
 globalThis.fetch=async url=>{calls.push(url.pathname);assert(url.href.startsWith(assets.href));assert(/\/(stock-neji-(?:motion|j1|reactions|air)|candidate-dash\/neji|footsteps|stock-heavy-hit-effects|stock-rukia-j3-impact-audio|stock-ground-dash-fx|stock-air-dash-fx|garra-effects|garra-hit-audio|ichigo-zhao3-hurt|ichigo-breakfall|round-ko|ko-actors|rukia-air-u-floor-effects|stock-rukia-air-u-floor-audio)\//.test(url.pathname),"only registered signed Neji/footstep resources: "+url.pathname);
  const b=await readFile(url),mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":url.pathname.endsWith(".wav")?"audio/wav":"audio/mpeg";
  const r=new Response(b,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;};
 globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
 globalThis.AudioBuffer=class{constructor(o){return buffers(o);}};
 globalThis.OfflineAudioContext=class{async decodeAudioData(raw){const b=Buffer.from(raw);if(b.toString("ascii",0,4)!=="RIFF")return buffers({numberOfChannels:2,length:b.length===6167?16128:13824,sampleRate:44100});
  let o=12,fmt=null,data=0;while(o+8<=b.length){const k=b.toString("ascii",o,o+4),n=b.readUInt32LE(o+4);o+=8;if(k==="fmt ")fmt=[b.readUInt16LE(o+2),b.readUInt32LE(o+4),b.readUInt16LE(o+14)];if(k==="data")data=n;o+=n+(n%2);}
  assert(fmt&&data);return buffers({numberOfChannels:fmt[0],sampleRate:fmt[1],length:data/(fmt[0]*fmt[2]/8)});}};
 entry=await loadOriginalArcadeSecondFighter({id:"neji",seat:2,training:true});assert(isOriginalArcadeSecondFighter(entry,"neji"),JSON.stringify(calls));
}finally{for(const [k,d] of old)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
const hook=createTrainingCandidateHooks(entry),camera={zoom:1,targetRect:{x:250,y:0,width:800,height:600}};
assert(hook);
function route(face,policy,{mode=40,enabled=true,symbol=539,energy=100,overload=false,mutate=null,stage=XIANSHI_STAGE,stop=(a,t)=>t>1&&a.pose==="idle"}={}){
 let a={...createLocalStockActor("neji",{slot:"p2",x:640,y:570,facing:face}),actorSymbol:symbol,hpMax:1000,qi:0,fzqi:100,energy,energyMax:100,energyCooldown:100,energyOverLoad:overload};
 const b={...createLocalStockActor("ichigo",{slot:"p1",x:640-face*200,y:570,facing:face}),actorSymbol:642,hpMax:1000,qi:0,fzqi:100},rows=[];
 for(let t=1;t<200;t++){
  const input=policy(a,t,rows),animation=t%2===0;
  if(mutate)a=mutate(a,input,t);
  a=hook.stepActor(a,b,input,{mode,stage,camera,tick:t,outerTick:t,animation,actionEnabled:enabled});
  assert(a);rows.push({t,animation,input,frame:a.frame,pose:a.pose,y:a.y,x:a.x,raw:a.vecX,vy:a.vecY,grounded:a.grounded,gravity:a.isApplyG,cross:a.isCross,canHit:a.isAllowBeHit,energy:a.energy,max:a.energyMax,overload:a.energyOverLoad,cooldown:a.energyCooldown,clock:a.move?.jumpState,event:a.move?.evidence.event,active:a.active,facing:a.facing,damp:a.dampingX,dash:a.nejiDash,actor:a,grants:["normal","up","super"].map(k=>hasNejiAirDashBishaGrant(entry.dash,a,k)),body:a.active==="dash"?entry.dash.body(a):null});
  if(stop(a,t,rows))break;
 }
 return rows;
}
const dash=(a,t,rows)=>({jump:t===1||rows.some(r=>r.dash)&&a.inAir,dash:t!==1&&a.inAir});
const launches=rows=>rows.flatMap(r=>(r.dash!==rows.find(v=>v.t===r.t-1)?.dash?r.dash?.events??[]:[]).map(e=>({...e,t:r.t})));
test("actual Neji #539 training jump enters own air-dash once, mirrors, obeys F29/33/40 and returns to floor",()=>{
 for(const face of [-1,1]){
  const rows=route(face,dash),events=launches(rows),enter=rows.find(r=>r.active==="dash"),cue=rows.find(r=>r.frame===29),launch=rows.find(r=>r.frame===29),brake=rows.find(r=>r.frame===33),fall=rows.find(r=>r.event==="dash-end");
  assert(enter,"ordinary original #539 trained air L must enter after signed jump");
  assert([26,27].includes(enter.frame));assert.deepEqual([enter.energy,enter.clock.jumpTimes,enter.gravity,enter.canHit],[70,0,false,false]);
  assert(cue&&launch&&brake&&fall);
  assert.deepEqual(launch.dash.bishaGrants,["normal","up","super"]);assert.deepEqual(launch.grants,[true,true,true]);
  assert.deepEqual(fall.dash.bishaGrants,[]);assert.deepEqual(fall.grants,[false,false,false]);
  assert(!isNejiAirDashReceipt(entry.dash,launch.dash),"prior live dash is retired on advancement");
  assert(!hasNejiAirDashBishaGrant(entry.dash,{...launch.actor,nejiDash:{...launch.dash}},"normal"));
  assert(rows.filter(r=>r.active==="dash"&&(r.frame<29||r.frame>=33)).every(r=>r.dash.bishaGrants.length===0));
  assert.equal(brake.body,null,"F33 restored permission but source body is absent until F35");
  assert(rows.some(r=>r.active==="dash"&&r.frame===35&&r.body));
  assert.deepEqual(events.map(e=>[e.type,e.frame]),[["dash-enter",26],["dash-launch",29],["dash-stop",33],["dash-idle",40]]);
  assert.deepEqual([launch.raw,launch.cross,launch.canHit,launch.vy],[40*face,true,false,0]);
  assert.deepEqual([brake.damp,brake.cross,brake.canHit],[20,false,true]);
  assert.deepEqual([fall.frame,fall.clock.jumpTimes,fall.gravity,fall.cross],[60,0,true,false]);
  assert.equal(rows.filter(r=>r.event==="air-launch").length,0);
  assert.equal(rows.at(-1).frame,1);assert.equal(rows.at(-1).grounded,true);assert.equal(rows.at(-1).y,570);
  console.log(JSON.stringify({face,events:events.map(e=>[e.t,e.type,e.frame]),enter:[enter.t,enter.energy,enter.y],launch:[launch.t,launch.raw],brake:[brake.t,brake.damp],fall:[fall.t,fall.frame],land:[rows.at(-1).t,rows.at(-1).y]}));
 }
});
test("authentic low-energy overdraft, exhausted/no grant, higher-priority K, fake move and other role/mode do not admit an extra L",()=>{
 const low=route(-1,dash,{energy:10});const start=low.find(r=>r.active==="dash");assert(start);assert.deepEqual([start.energy,start.overload,start.cooldown],[0,true,start.animation?23:24]);
 for(const opts of [{energy:10,overload:true},{mode:22},{symbol:500},{enabled:false},{mutate:(a,i)=>i.dash?{...a,move:{...a.move}}:a}]){
  assert(!route(-1,dash,opts).some(r=>r.active==="dash"));
 }
 const exhausted=route(-1,(a,t,rows)=>({jump:t===1||a.inAir,dash:rows.some(r=>r.event==="air-launch")&&a.inAir}));
 assert.equal(exhausted.filter(r=>r.event==="air-launch").length,1);assert(!exhausted.some(r=>r.active==="dash"));
 const priorK=route(-1,(a,t)=>({jump:t===1||a.inAir,dash:a.move?.jumpState?.jumpGranted===true&&a.inAir}));
 assert.equal(priorK.filter(r=>r.event==="air-launch").length,1);assert(!priorK.some(r=>r.active==="dash"));
 for(const key of ["attack","skill","super","down","assist"]){const no=route(-1,(a,t)=>({jump:t===1,dash:t!==1&&a.inAir,[key]:t!==1}));assert(!no.some(r=>r.active==="dash"),key);}
 const up=route(-1,(a,t)=>({jump:t===1,dash:t!==1&&a.inAir,up:t!==1}));assert(up.some(r=>r.active==="dash"),"up modifier is not a native L veto");
 const floor=route(-1,()=>({dash:true}));assert(!floor.some(r=>r.active==="dash"));
});

test("Neji signed dash spend survives ordinary J1 completion without refilling energy or clearing overload",()=>{
 for(const energy of [100,40,10]){
  const rows=route(-1,(a,t,r)=>r.some(q=>q.event==="dash-end")?{attack:a.pose==="idle"&&!r.some(q=>q.active==="candidate-j")}:dash(a,t,r),{
   energy,stop:(a,t,r)=>a.pose==="idle"&&r.some(q=>q.active==="candidate-j")
  });
  const paid=rows.find(r=>r.active==="dash"),first=rows.find(r=>r.active==="candidate-j"),last=rows.at(-1),before=rows.at(-2);
  assert(paid&&first&&last.frame===1&&before.active==="candidate-j");
  const relevant=rows.filter(r=>r.t>=first.t);
  console.log(JSON.stringify({energyBefore:energy,paid:paid.energy,j1:first.energy,before:[before.t,before.energy,before.overload],after:[last.t,last.energy,last.overload]}));
  assert(last.energy<100);assert.equal(last.max,100);
  for(let i=1;i<relevant.length;i++)assert(relevant[i].energy<=relevant[i-1].energy+2.000001,"no instant energy refill at native J1 idle/clear");
  if(energy===10)assert(last.overload&&last.energy<30,"overdraft remains until original regeneration passes 30");
 }
});
