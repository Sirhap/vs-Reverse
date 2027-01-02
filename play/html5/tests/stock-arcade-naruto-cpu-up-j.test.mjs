// Source-level signed local bytes; browser renderer/decoder only mocked.
// No claim of actual media playback or a live random trial from this test.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {decodeOriginalArcadeMission,createStockSingleArcade} from "../core/stock-arcade-mission.mjs";
import {loadOriginalMode40MuyecunPack} from "../core/original-mode40-muyecun-resources.mjs";
import {loadOriginalNarutoUpJ} from "../core/original-naruto-up-j.mjs";
import {createArcadeFirstStageContact} from "../core/stock-arcade-level1-neutral.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
const assets=new URL("../assets/",import.meta.url),catalog=await decodeOriginalArcadeMission(new Uint8Array(await readFile(new URL("stock-arcade/mission.json",assets))));
const allowed=new Set(["muyecun/stage.json","muyecun/bg.png","muyecun/map.png","liuhunjie/village.mp3","naruto-up-j/manifest.json","naruto-up-j/move.png","effects/naruto-j-swing.wav","naruto-zhao3/sound-84.wav","naruto-zhao3/sound-115.wav","naruto-down-j/sound-75.wav"].map(p=>new URL(p,assets).href));
const before=new Map(["fetch","location","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));let map,pack;
try{
 globalThis.location={origin:assets.origin};
 globalThis.fetch=async url=>{assert(allowed.has(url.href),String(url));const data=await readFile(url),mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":url.pathname.endsWith(".wav")?"audio/wav":"audio/mpeg";const r=new Response(data,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;};
 globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
 const pcm=(channels,length,rate)=>{const data=Array.from({length:channels},()=>new Float32Array(length));return {sampleRate:rate,numberOfChannels:channels,length,getChannelData:c=>data[c],copyToChannel:(src,c)=>data[c].set(src)};};
 globalThis.OfflineAudioContext=class {async decodeAudioData(b){const a=Buffer.from(b);if(a.toString("ascii",0,4)!=="RIFF")return pcm(2,661248,22050);const channels=a.readUInt16LE(22);return pcm(channels,a.readUInt32LE(40)/2/channels,a.readUInt32LE(24));}createBuffer(c,n,r){return pcm(c,n,r);}};
 map=await loadOriginalMode40MuyecunPack({id:"muyecun"});pack=await loadOriginalNarutoUpJ();assert(map&&pack);
}finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
const mission=createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1,keyMode:1},()=>0);
const camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}};
function world(){
 const actor=(id,slot,x)=>({...createLocalStockActor(id,{slot,x,y:570,facing:-1,hp:500}),renderX:x,renderY:570,qi:0,energy:100,energyMax:100,energyCooldown:0,energyOverLoad:false,isTouchBottom:true});
 const a=actor("ichigo","p1",337.35),b=actor("naruto","p2",375.35);
 return {mode:20,arcadeMission:mission,stage:map.stage,phase:"battle",animation:true,freeze:0,contacts:[],tick:664,outerTick:664,p1:{...a,pose:"walk",frame:21,cachedBodyFrame:21,vecX:-6.6,actionLabel:"走"},p2:{...b,pose:"walk",frame:18,cachedBodyFrame:18,vecX:-8,actionLabel:"走"},camera};
}
const selected=(upJ=pack,w=world())=>{let i=0;const rng=()=>[.291594,.633721,.003912,.576182,.272414,.637678,.610846,.951120,.181375,.818638,.638916,.142,.366725][i++]??.95;
 const cpu=createArcadeFirstStageContact({mission,map,level:1,upJ,rng});cpu.afterWorld(w,{...w,tick:w.tick-1},true);return {cpu,w};};
test("actual COM1 same-facing warm walk chose skill2 before ordinary move, no motion-key substitution",()=>{
 const {cpu}=selected();assert.equal(cpu.read().reason,null);assert.equal(cpu.read().decision.action,"skill2");
 const keys=cpu.next({enabled:true});assert(keys.up&&keys.attack&&!keys.left&&!keys.right&&keys.narutoUpJRequest);
 assert.equal(cpu.read().decision.draws.find(d=>d.id==="skill2").threshold,.1);
 assert(cpu.read().decision.draws.find(d=>d.id==="skill2").ok);
});
test("missing or cloned signed content retains exact skill2 boundary",()=>{
 for(const p of [null,{...pack}])assert.equal(selected(p).cpu.read().reason,"skill2");
});

import {createStockArcadeCpuNarutoUpJ,issueStockArcadeCpuNarutoUpJ,ownsStockArcadeCpuNarutoUpJ,readStockArcadeCpuNarutoUpJBody,isStockArcadeCpuNarutoUpJRecovery,retireStockArcadeCpuNarutoUpJVictim} from "../core/stock-arcade-naruto-up-j.mjs";
import {localStockWorldBody} from "../core/local-duel-contact.mjs";
import {beginStockNarutoUpJCloneVictim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "../core/stock-naruto-zhao3-victim.mjs";
function launch(dir=-1,center=500){
 const w=world(),p1={...w.p1,x:center+dir*38,renderX:center+dir*38,facing:dir},p2={...w.p2,x:center,renderX:center,facing:dir,vecX:dir*8};
 const {cpu}=selected(pack,{...w,p1,p2}),keys=cpu.next({enabled:true}),sounds=[];
 const host=createStockArcadeCpuNarutoUpJ({mission,map,pack,worldBody:localStockWorldBody,playSound:(...cue)=>sounds.push(cue)});assert(host);
 const c={mode:20,arcadeMission:mission,stage:map.stage,camera:center>800?{zoom:1,targetRect:{x:200,y:0,width:800,height:600}}:camera,animation:false,actionEnabled:true,trackQi:true,outerTick:665};
 assert.equal(host.step(p2,p1,{...keys,narutoUpJRequest:{...keys.narutoUpJRequest}},c),null);
 assert.equal(host.step({...p2,actorSymbol:642},p1,keys,c),null);
 assert.equal(host.step(p2,p1,keys,{...c,mode:22}),null);
 const a=host.step(p2,p1,keys,c);assert(a);
 return {w,p1,p2,host,a,c,cpu,sounds};
}
const frameOf=(h,sym)=>h.read().clones.find(c=>c.symbol===sym);
const wFromVictim=(a,b)=>({...world(),p1:{...a,renderX:a.x,renderY:a.y},p2:b});
function poseTarget(a,vo,dir){
 const own=pack.frame(a.symbol??737,a.frame)?.hit?.rect;assert(own&&vo);
 const x=a.x+dir*(own.x+own.width/2);
 const p=createLocalStockActor("ichigo",{slot:"p1",x,y:570,facing:-dir});
 return {...p,actorSymbol:642,hp:500,hpMax:500,qi:0,renderX:x,renderY:570,hitGap:0,canBeHit:true,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
}
test("signed P2 consumes once, both faces pay old walk before stopping and render complete main/detached release",()=>{
 for(const dir of [-1,1]){
  let {p1,p2,host,a,c,cpu,sounds}=launch(dir);assert.equal(a.x,p2.x+p2.vecX*.5);assert.deepEqual([a.frame,a.vecX,a.actionState],[290,0,11]);
  assert(ownsStockArcadeCpuNarutoUpJ(a,mission,map,pack));assert(!ownsStockArcadeCpuNarutoUpJ({...a,arcadeCpuUpJ:{}},mission,map,pack));assert(!ownsStockArcadeCpuNarutoUpJ(a,{...mission},map,pack));
  assert.equal(host.step({...a,arcadeCpuUpJ:{}},p1,{},c),null);
  const counts=new Map(),spawned=new Map();let guard=0;
  while(a.active==="naruto-up-j"&&guard++<50){
   c={...c,animation:true,outerTick:c.outerTick+1};
   a=host.step(a,p1,{},c);assert(a);counts.set(a.frame,(counts.get(a.frame)??0)+1);
   if(a.frame===294)assert.equal(a.vecX,4*dir);if(a.frame===303)assert.equal(a.dampingX,.8);
   if([308,313].includes(a.frame)){
    const e=host.read().events.find(e=>e.kind==="spawn"&&e.ownerFrame===a.frame),pos=pack.spawn(a.frame,a.x,a.y,dir);
    assert.deepEqual([e.symbol,e.x,e.y,e.facing],[pos.symbol,pos.x,pos.y,pos.d]);
    assert.equal(frameOf(host,e.symbol).frame,2);spawned.set(e.symbol,e);
   }
  }
  assert.deepEqual([a.frame,a.pose,a.active],[1,"idle","move"]);assert.equal(spawned.size,2);
  assert.equal(readStockArcadeCpuNarutoUpJBody(a),null);assert(host.read().clones.length>0,"detached clone survives owner idle");
  for(let i=0;i<50&&host.read().clones.length;i++){c={...c,outerTick:c.outerTick+1};assert.equal(host.step(a,p1,{},c),null);}
  assert.equal(host.read().clones.length,0);
  assert.deepEqual(host.read().events.filter(e=>e.kind==="remove").map(e=>[e.symbol,e.frame]),[[236,35],[249,41]]);
  assert.deepEqual(sounds.map(s=>s.join(":")).sort(),["737:296","737:303","737:307","737:312","236:7","236:14","236:25","249:13","249:15","249:30"].sort());
 }
});
test("both main light windows and exact detached light/heavy/lift pay source raw damage and credit separately",()=>{
 for(const dir of [-1,1]){
  let {p1,host,a,c}=launch(dir),observed=new Set();
  for(let i=0;i<80&&(a.active==="naruto-up-j"||host.read().clones.length);i++){
   c={...c,animation:true,outerTick:c.outerTick+1};a=host.step(a,p1,{},c)??a;
   const cl=host.read().clones;
   let source=[297,303].includes(a.frame)?a:cl.find(s=>s.symbol===236&&[7,14].includes(s.frame)||s.symbol===249&&s.frame===15);
   if(!source)continue;
   const vo=pack.frame(source.symbol??737,source.frame).hit.vo;if(observed.has(vo.id))continue;observed.add(vo.id);
   const b=poseTarget(source,vo,dir),pair={p1:b,p2:a,contacts:[]},r=host.contact(pair,b,a,c),h=r.contacts[0];assert(h,vo.id);
   assert.equal(h.id,vo.id);assert.equal(r.p1.hp,500-vo.power);assert.equal(r.freeze,vo.hitType===3?24:3);
   if(vo.id==="kj25"){
    assert.equal(r.p1.actionState,21);assert.equal(r.p1.active,"zhao3-hurt");assert.equal(r.p1.vecY,-13);assert.equal(r.p1.frame,777);
    assert.equal(beginStockNarutoUpJCloneVictim(b,{...h,cloneSymbol:236}),null);
    assert.equal(beginStockNarutoUpJCloneVictim(b,{...h,hurtVelocity:{...h.hurtVelocity,y:-7}}),null);
    let hurt=r.p1,air=false;
    for(let t=0;t<140&&hurt.active==="zhao3-hurt";t++){
      hurt=stepNarutoZhao3Victim(hurt,{animation:t%2===0,stage:map.stage,camera});
      assert(hurt);if(hurt.y<570&&hurt.active==="zhao3-hurt"){air=true;assert.equal(hurt.actionState,21);}
      assert.notEqual(hurt.actionState,22);
    }
    assert(air);assert.equal(hurt.active,"move");assert.equal(hurt.hp,460);
    const neutral={...createLocalStockActor("naruto",{slot:"p2",x:500,y:570,facing:dir}),renderX:500,renderY:570,energy:100,qi:0};
    const cpu=createArcadeFirstStageContact({mission,map,level:1,upJ:pack,rng:()=>.95});
    const airborne={...wFromVictim(hurt,neutral),tick:716,outerTick:716};
    cpu.afterWorld(airborne,{...airborne,tick:715},true);
    assert.equal(cpu.read().reason,null,"signed #249 ordinary post-lift F69 recovery must not terminate the stage");
    assert.equal(cpu.read().decision.draws.find(d=>d.id==="jump").threshold,2,"retain original air-height jump lottery rather than suppressing AI");
    assert(isStockArcadeCpuNarutoUpJRecovery(hurt,mission,map,pack));
    assert(!isStockArcadeCpuNarutoUpJRecovery(hurt,{...mission},map,pack));
    assert(!isStockArcadeCpuNarutoUpJRecovery(hurt,mission,{...map},pack));
    assert(!isStockArcadeCpuNarutoUpJRecovery(hurt,mission,map,{...pack}));
    const forged={...hurt,arcadeCpuUpJVictim:{...hurt.arcadeCpuUpJVictim}};
    assert(!isStockArcadeCpuNarutoUpJRecovery(forged,mission,map,pack));
    const reject=createArcadeFirstStageContact({mission,map,level:1,upJ:pack,rng:()=>.95});
    reject.afterWorld({...airborne,p1:{...forged,renderX:forged.x,renderY:forged.y}},{...airborne,tick:715},true);
    assert.equal(reject.read().reason,"actor-state");
    const spentRecovery=hurt;
    const base=makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump"]}}),frames=new Set();
    for(let t=0;t<180&&hurt.frame!==1;t++){
      const animation=t%2===0;hurt=releaseNarutoZhao3HurtResume(hurt,animation);
      hurt=retireStockArcadeCpuNarutoUpJVictim(base(hurt,neutral,{}, {...c,animation,tick:717+t}));
      frames.add(hurt.frame);
      if(animation&&hurt.frame!==1){assert(isStockArcadeCpuNarutoUpJRecovery(hurt,mission,map,pack));
        const row={...wFromVictim(hurt,neutral),tick:717+t,outerTick:717+t};cpu.afterWorld(row,{...row,tick:row.tick-1},true);assert.equal(cpu.read().reason,null);}
    }
    assert(frames.has(74)||frames.has(75));assert.deepEqual([hurt.frame,hurt.grounded,hurt.inAir,hurt.hp,hurt.arcadeCpuUpJVictim],[1,true,false,460,null]);
    assert(!isStockArcadeCpuNarutoUpJRecovery(hurt,mission,map,pack));
    assert(!isStockArcadeCpuNarutoUpJRecovery(spentRecovery,mission,map,pack),"retired genuine receipt cannot be replayed");
   }
   else assert.equal(r.p1.hurtHold,Math.round(vo.hurtTime/1000*30)+3);assert.equal(r.p1.hitGap,4);assert.equal(r.p1.qi,vo.power*.08);
   assert(Math.abs(r.p2.qi-a.qi-vo.power*(source.symbol ? .13 : .17))<1e-8);
   const excluded={...b,hitGap:4};assert.equal(host.contact(pair,excluded,a,c),pair);
   for(const [patch,reason] of [[{hp:vo.power},"fatal"],[{isTouchSide:true},"wall"],[{defending:true},"guard"]]){
    const v={...b,...patch},blocked=host.contact({p1:v,p2:a,contacts:[]},v,a,c);
    assert.equal(blocked.contacts[0].sourceAction,"naruto-up-j-"+reason);assert.equal(blocked.p1.hp,v.hp);
   }
  }
  assert.deepEqual([...observed].sort(),["kj2","kj22","kj23","kj24","kj25"]);
 }
});

function firstWall(dir){
  const mirror=x=>dir===-1?x:1000-x;
  let {p1,host,a,c}=launch(dir,mirror(115.15)),light=null,heavy=null;
  for(let i=0;i<100&&!heavy;i++){
   c={...c,animation:i%2===1,outerTick:c.outerTick+1};a=host.step(a,p1,{},c)??a;
   if(!c.animation)continue;
   const cl=frameOf(host,236);
   if(cl?.frame===7){
    const x=mirror(21.15);
    const b={...createLocalStockActor("ichigo",{slot:"p1",x,y:570,facing:-dir}),actorSymbol:642,hp:410,qi:27.6,renderX:x,renderY:570,defenseRate:1,flatDefense:0};
    const r=host.contact({p1:b,p2:a,contacts:[]},b,a,c);
    assert.equal(r.contacts[0]?.id,"kj23",JSON.stringify({a,cl,contacts:r.contacts}));assert.equal(r.p1.hp,390);light=r;a=r.p2;
   }
   if(cl?.frame===14){
    assert(light);const x=mirror(9.15);
    const b={...light.p1,x,y:570,renderX:x,renderY:570,frame:784,cachedBodyFrame:784,hurtAge:7,hitGap:0,canBeHit:true,isAllowBeHit:true,isTouchSide:true,grounded:true,inAir:false};
    const pair={p1:b,p2:a,contacts:[]};
    for(const [bad,owner] of [[{...b,hp:b.hp-1},a],[{...b,frame:783,cachedBodyFrame:783},a],[b,{...a,arcadeCpuUpJ:{}}],[b,{...a,cachedBodyFrame:a.frame-1}]]){
     const denied=host.contact({p1:bad,p2:owner,contacts:[]},bad,owner,c);assert.equal(denied.contacts[0]?.sourceAction,"naruto-up-j-wall");assert.equal(denied.p1.hp,bad.hp);
    }
    const r=host.contact(pair,b,a,c),h=r.contacts[0];
    assert.equal(h?.kind,"hit",JSON.stringify({ownerX:a.x,cl,h}));assert.equal(h.id,"kj24");
    assert.deepEqual([r.p1.hp,r.p1.frame,r.p1.actionState,r.p1.hurtHold,r.p1.hitGap,r.p1.vecX,r.p1.vecY,r.freeze],[350,777,21,15,4,5*dir,0,24]);
    assert.equal(r.p2.vec2X,-7*dir);assert(Math.abs(r.p2.damping2X-.9)<1e-9);assert.equal(r.p2.qi,a.qi+5.2);
    assert.equal(frameOf(host,236).x,cl.x,"recoil must go to original FighterHitModel owner");
    assert.equal(host.contact(pair,b,a,c).contacts[0]?.sourceAction,"naruto-up-j-wall","spent same-clone prior light cannot re-admit the wall hit");
    const frozen=host.contact({p1:r.p1,p2:r.p2,contacts:[]},r.p1,r.p2,{...c,animation:false});assert.equal(frozen.contacts.length,0);
    // Actual world callback after freeze spends the original owner channel exactly once.
    const next=host.step(r.p2,r.p1,{}, {...c,animation:false,outerTick:c.outerTick+24});assert(Math.abs(next.x-(r.p2.x-7*dir*.5))<1e-9);assert(Math.abs(next.vec2X-(-7*dir+.9*dir))<1e-9);
    heavy=r;
    return {host,heavy,next,c:{...c,animation:false,outerTick:c.outerTick+24}};
   }
  }
  assert(heavy);
}
test("signed #236 prior light to F14 world wall contact rebounds the original main owner, not detached clone",()=>{
 for(const dir of [-1,1])firstWall(dir);
});
test("signed second clone #249 after prior true wall #236 launches original grounded hurt and rebounds through F328 idle",()=>{
 for(const dir of [-1,1]){
  const mirror=x=>dir===-1?x:1000-x;
  let {host,heavy,next:a,c}=firstWall(dir),lifted=null;
  for(let i=0;i<28&&!lifted;i++){
   c={...c,animation:i%2===0,outerTick:c.outerTick+1};a=host.step(a,heavy.p1,{},c)??a;
   if(!c.animation)continue;
   const cl=frameOf(host,249);if(cl?.frame!==15)continue;
   const x=mirror(8.05),b={...heavy.p1,x,renderX:x,frame:783,cachedBodyFrame:783,hurtAge:6,hitGap:0,canBeHit:true,isAllowBeHit:true,isTouchSide:true};
   const pair={p1:b,p2:a,contacts:[]};
   for(const [bad,owner] of [[{...b,hp:b.hp-1},a],[{...b,frame:782,cachedBodyFrame:782},a],[b,{...a,arcadeCpuUpJ:{}}],[b,{...a,cachedBodyFrame:a.frame-1}]]){
    const denied=host.contact({p1:bad,p2:owner,contacts:[]},bad,owner,c);assert.equal(denied.contacts[0]?.sourceAction,"naruto-up-j-wall");assert.equal(denied.p1.hp,bad.hp);
   }
   const r=host.contact(pair,b,a,c),h=r.contacts[0];
   assert.equal(h?.kind,"hit",JSON.stringify({ownerX:a.x,cl,h}));assert.equal(h.id,"kj25");assert.equal(h.cloneSymbol,249);
   assert.deepEqual([r.p1.hp,r.p1.frame,r.p1.actionState,r.p1.active,r.p1.hitGap,r.p1.vecX,r.p1.vecY,r.freeze],[310,777,21,"zhao3-hurt",4,4*dir,-13,24]);
   assert(Math.abs(r.p2.vec2X+5.6*dir)<1e-9&&Math.abs(r.p2.damping2X-.9)<1e-9);
   assert.equal(frameOf(host,249).x,cl.x);
   assert.equal(host.contact(pair,b,a,c).contacts[0]?.sourceAction,"naruto-up-j-wall","already-spent wall predecessor cannot issue another hit");
   const base=makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump"]}});
   let prior=r.p2,idleResidual=false;const poses=new Set();
   for(let n=0;n<7;n++){
    const ctx={...c,animation:n%2===1,tick:c.outerTick+24+n,outerTick:c.outerTick+24+n};
    const special=host.step(prior,r.p1,{},ctx);
    let ordinary=null;
    if(!special){
     const fake={...prior,arcadeCpuUpJRecoil:{...prior.arcadeCpuUpJRecoil}};
     assert.equal(host.spendOrdinaryRecoil(fake,ctx),fake);
     assert.equal(host.spendOrdinaryRecoil(prior,{...ctx,mode:22}),prior);
     ordinary=host.spendOrdinaryRecoil(prior,ctx);
     assert.equal(host.spendOrdinaryRecoil(prior,ctx),prior,"no second spend on the same real world callback");
    }
    const next=special??base(ordinary,r.p1,n===6?{left:dir===-1,right:dir===1}:{},ctx);
    if(n===6){assert.equal(next.vecX,8*dir,"ordinary source movement input remains live during final secondary spend");}
    assert(Math.abs(next.x-prior.x+dir*Math.max(0,5.6-.9*n)*.5)<1e-8,"world recoil "+n);
    assert(Math.abs(next.vec2X+dir*Math.max(0,5.6-.9*(n+1)))<1e-8);
    if(next.frame===1&&next.vec2X)idleResidual=true;poses.add(next.frame);prior=next;
   }
   assert(idleResidual&&poses.has(1));assert.equal(prior.vec2X,0);
   lifted=r;
  }
  assert(lifted);
 }
});

test("real main kj2→kj22 wall hurt clock: F297/F303 source, true wall, owner second vector paid once, no detached clone or replay",()=>{
 for(const dir of [-1,1]){
  const mirror=x=>dir===-1?x:1000-x;
  const actor=(id,slot,x,facing)=>({...createLocalStockActor(id,{slot,x:mirror(x),y:570,facing}),actorSymbol:id==="ichigo"?642:737,renderX:mirror(x),renderY:570,qi:0,hp:500,energy:100,energyMax:100,isTouchBottom:true,canBeHit:true,isAllowBeHit:true,hitGap:0});
  let p1=actor("ichigo","p1",19,-dir),p2=actor("naruto","p2",67.175,dir),first=null,second=null;
  const cam=dir===-1?camera:{zoom:1,targetRect:{x:200,y:0,width:800,height:600}},host=createStockArcadeCpuNarutoUpJ({mission,map,pack,worldBody:localStockWorldBody}),
   base=makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump"]}}),req=issueStockArcadeCpuNarutoUpJ(mission,map,pack,p2,p1);assert(req);
  let until=0;
  for(let tick=997;tick<1060&&!second;tick++){
   if(tick<until)continue;
   const c={mode:20,arcadeMission:mission,stage:map.stage,camera:cam,tick,outerTick:tick,animation:tick%2===0,actionEnabled:true,trackQi:true};
   p1=base(p1,p2,{},c);p1={...p1,renderX:p1.x,renderY:p1.y};
   p2=host.step(p2,p1,tick===997?{up:true,attack:true,narutoUpJRequest:req}:{},c);assert(p2);p2={...p2,renderX:p2.x,renderY:p2.y};
   const pair={p1,p2,contacts:[]};
   if(p2.frame===303&&p1.isTouchSide){
    for(const bad of [{...p1,arcadeCpuUpJMainLight:{}},{...p1,hp:p1.hp-1},{...p1,hurtAge:p1.hurtAge-1},{...p1,currentHurtDamage:20}]){
     const denied=host.contact({p1:bad,p2,contacts:[]},bad,p2,c);assert.equal(denied.contacts[0]?.sourceAction,"naruto-up-j-wall");assert.equal(denied.p1.hp,bad.hp);
    }
   }
   const r=host.contact(pair,p1,p2,c),h=r.contacts[0];
   if(!h)continue;
   if(!first){assert.equal(h.id,"kj2");assert.equal(h.sourceFrame,297);assert(!p1.isTouchSide);assert.equal(r.p1.hp,490);first={r,tick};}
   else{
    assert.equal(p2.frame,303);assert.equal(p1.frame,783);assert(p1.isTouchSide&&p1.hurtAge===6&&p1.hitGap===0);
    assert.equal(h.kind,"hit",JSON.stringify({h,p1,p2}));
    assert.equal(h.id,"kj22");assert.deepEqual([r.p1.hp,r.p1.frame,r.p1.hurtHold,r.p1.hitGap,r.p1.vecX,r.p1.vecY,r.freeze],[470,777,15,4,5*dir,0,3]);
    assert(Math.abs(r.p2.vec2X+7*dir)<1e-9&&Math.abs(r.p2.damping2X-.9)<1e-9);assert.equal(host.read().clones.length,0);
    assert(Math.abs(r.p2.qi-5.1)<1e-9&&Math.abs(r.p1.qi-2.4)<1e-9);
    assert.equal(host.contact(pair,p1,p2,c).contacts[0]?.sourceAction,"naruto-up-j-wall");
    const next=host.step(r.p2,r.p1,{}, {...c,animation:false,outerTick:tick+3});
    assert(Math.abs(next.x-r.p2.x-(r.p2.vecX+r.p2.vec2X)*.5)<1e-9);assert(Math.abs(next.vec2X-(-7*dir+.9*dir))<1e-9);
    second={r,tick};
   }
   until=tick+r.freeze;p1=r.p1;p2=r.p2;
  }
  assert(first&&second);
 }
});

// Exact natural Mode20 T796 → T804: both authentic AI lotteries won,
// W+J took priority; ordinary physical J collides with #737 F294 before
// any main strike or clone exists. Component, not a live browser replay.
test("warm original Naruto W+J F294 startup is interrupted by signed Ichigo J1 F131 once and cannot spawn",()=>{
 const w=world(),p1={...w.p1,x:117.15,renderX:117.15,facing:1,vecX:6,frame:16,cachedBodyFrame:16,hp:440,qi:18.4,actorSymbol:642},
   p2={...w.p2,x:158.6,renderX:158.6,facing:-1,vecX:-8,frame:13,cachedBodyFrame:13,hp:420,qi:17.4,actorSymbol:737};
 const draws=[.6281073568710117,.03279831860332649,.006594461081232517,.8287424995748497,.42112393567651407,.6617348885567157,.8711206846099948,.8871722078622606,.025351883007026288,.18249426370618682,.2596111536982102,.7222897228622642];
 let i=0;const cpu=createArcadeFirstStageContact({mission,map,upJ:pack,rng:()=>draws[i++]??.95});
 cpu.afterWorld({...w,p1,p2,tick:796,outerTick:796},{...w,tick:794},true);
 assert.equal(cpu.read().decision.action,"skill2");assert(cpu.read().decision.draws.find(d=>d.id==="attack").ok);
 const sounds=[],host=createStockArcadeCpuNarutoUpJ({mission,map,pack,worldBody:localStockWorldBody,playSound:(...cue)=>sounds.push(cue)}),
  step=makeLocalStockStep({capabilities:{p1:["walk","jump","ground-j1","ground-j2"],p2:["walk","jump","ground-j1","guard"]}});
 let a=p1,b=p2,c={...w,actionEnabled:true,trackQi:true,animation:false};
 const old=[];
 for(let tick=797;tick<=804;tick++){
   c={...c,tick,outerTick:tick,animation:tick%2===0};
   a=step(a,b,tick===797?{attack:true}:{},c);
   b=host.step(b,a,tick===797?cpu.next({enabled:true}):{},c);
   assert(b);old.push(b);
 }
 assert.deepEqual([a.frame,b.frame],[131,294]);
 assert(Math.abs(a.x-123.15)<1e-9);assert(Math.abs(b.x-154.6)<1e-9);
 assert.equal(pack.frame(737,294).hit,null);assert.equal(host.read().clones.length,0);
 const noPay=(p=a,q=b,ctx=c,prior=[])=>assert(!host.contact({p1:p,p2:q,contacts:prior},p,q,ctx).contacts.some(h=>h.kind==="hit"));
 for(const q of [{...b,arcadeCpuUpJ:{}},{...b,cachedBodyFrame:null},{...b,actorSymbol:1858},{...b,isTouchSide:true},{...b,hp:40},
   {...b,steel:true},{...b,defending:true},{...b,hurtOverride:true},{...b,allowLoseHP:false},{...b,hitGap:1},{...b,inAir:true},{...b,x:400}])noPay(a,q);
 for(const p of [{...a,actorSymbol:548},{...a,cachedBodyFrame:null},{...a,frame:132,cachedBodyFrame:132},{...a,powerRate:1.5},{...a,inAir:true},{...a,facing:-1}])noPay(p);
 noPay(a,b,{...c,timeoutHpLocked:true});noPay(a,b,{...c,suppressContacts:true});noPay(a,b,{...c,animation:false});
 noPay(a,b,{...c,arcadeMission:{...mission}});noPay(a,b,{...c,stage:{...map.stage}});noPay(a,b,{...c,konOwnerBuff:{finished:false}});
 // Preexisting pair contacts keep their exact prior boundary, not an
 // ordinary single hit. Preserve real pre-F294 frames as unadmitted too.
 noPay(a,b,c,[{kind:"boundary"}]);noPay(a,old.find(v=>v.frame===293));
 const r=host.contact({p1:a,p2:b,contacts:[]},a,b,c),h=r.contacts[0];
 assert.equal(h.kind,"hit","warm exact original F294 single startup interruption");
 assert.deepEqual([h.sourceFrame,h.rawDamage,h.hitType,h.hpBefore,h.hpAfter,r.freeze],[131,40,1,420,380,3]);
 assert.deepEqual([r.p2.active,r.p2.frame,r.p2.hurtHold,r.p2.hitGap,r.p2.vecX,r.p2.vecY,r.p2.facing],["hurt",1033,12,4,3,0,-1]);
 assert(Math.abs(r.p1.qi-25.2)<1e-9);assert(Math.abs(r.p2.qi-20.6)<1e-9);
 assert(!ownsStockArcadeCpuNarutoUpJ(b,mission,map,pack));
 for(const prior of old)assert(!ownsStockArcadeCpuNarutoUpJ(prior,mission,map,pack));
 assert.equal(host.step(b,a,{},c),null);
 a=r.p1;b=r.p2;const seen=new Set([b.frame]);
 for(let tick=805;tick<875&&b.active==="hurt";tick++){
   c={...c,tick,outerTick:tick,animation:tick%2===0};a=step(a,b,{},c);
   assert.equal(host.step(b,a,{},c),null);b=step(b,a,{},c);seen.add(b.frame);
   cpu.afterWorld({...w,p1:{...a,renderX:a.x,renderY:a.y},p2:{...b,renderX:b.x,renderY:b.y},tick,outerTick:tick},{tick:tick-1},true);
   assert.equal(cpu.read().reason,null);
 }
 assert.equal(b.active,"move");assert.equal(b.frame,1);assert.equal(b.hp,380);assert(seen.has(1040));
 assert.equal(host.read().clones.length,0);assert.deepEqual(sounds,[]);
 assert.equal(host.read().events.filter(e=>e.kind==="spawn").length,0);
 assert.deepEqual(host.read().events.filter(e=>e.kind==="interrupted").map(e=>[e.frame,e.id,e.hpAfter]),[[294,"k1",380]]);
});
