// Actual source-signature asset bytes; renderer/audio decoders are mocked
// here. The default-entry fixture separately verifies native media.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {decodeOriginalArcadeMission,createStockSingleArcade} from "../core/stock-arcade-mission.mjs";
import {loadOriginalMode40MuyecunPack} from "../core/original-mode40-muyecun-resources.mjs";
import {loadOriginalJumpPack,isVerifiedOriginalJumpPack} from "../core/original-jump-pack.mjs";
import {loadOriginalStockGroundJumpFx,isVerifiedOriginalStockAirJumpFx} from "../core/original-stock-ground-jump-fx.mjs";
import {createStockGroundJumpFx} from "../core/stock-ground-jump-fx.mjs";
import {createArcadeFirstStageContact,consumeArcadeNarutoRoofDrop} from "../core/stock-arcade-level1-neutral.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {createJumpPreviewState} from "../core/jump-preview-state.mjs";
import {localStockWorldBody,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import {traceStockNarutoAirJumpJ} from "../core/stock-cpu-naruto-air-decision.mjs";

const assets=new URL("../assets/",import.meta.url),catalog=await decodeOriginalArcadeMission(new Uint8Array(await readFile(new URL("stock-arcade/mission.json",assets))));
let map,pack,fx;
const before=new Map(["fetch","location","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
try{
 globalThis.location={origin:assets.origin};
 const paths=["muyecun/stage.json","muyecun/bg.png","muyecun/map.png","liuhunjie/village.mp3","stock-jump-ground-effects/jump.png","stock-jump-ground-effects/jump.wav","stock-jump-ground-effects/land.png","stock-jump-ground-effects/land.wav","stock-rukia-shikai-jump/jump.json","stock-rukia-shikai-jump/air.png","jump/manifest.json","jump/ichigo.png","jump/naruto.png"];
 const response=async(url)=>{const href=String(url),p=href.startsWith("https://unit.invalid/assets/")?href.split("/assets/")[1]:href.slice(assets.href.length);assert(paths.includes(p),p);
  const data=await readFile(new URL(p,assets)),mime=p.endsWith(".json")?"application/json":p.endsWith(".png")?"image/png":p.endsWith(".wav")?"audio/wav":"audio/mpeg";
  const v=new Response(data,{headers:{"content-type":mime}});Object.defineProperty(v,"url",{value:href});return v;};
 globalThis.fetch=response;
 const png=b=>({width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){}});
 globalThis.createImageBitmap=async blob=>png(Buffer.from(await blob.arrayBuffer()));
 globalThis.OfflineAudioContext=class{async decodeAudioData(raw){const a=Buffer.from(raw);return a.toString("ascii",0,4)==="RIFF"?{sampleRate:a.readUInt32LE(24),numberOfChannels:a.readUInt16LE(22),length:a.readUInt32LE(40)/2/a.readUInt16LE(22)}:{sampleRate:22050,numberOfChannels:2,length:661248};}};
 map=await loadOriginalMode40MuyecunPack({id:"muyecun"});fx=await loadOriginalStockGroundJumpFx({air:true});pack=await loadOriginalJumpPack({expectedManifestSha256:"7de3d20780d96d6ebd6f611d51e89839aec2c7f3df93fabeeee71dcc41b92519",baseURL:"https://unit.invalid/assets/",pageURL:"https://unit.invalid/",fetchImpl:response,decodeImage:async b=>png(Buffer.from(b))});
 assert(map&&isVerifiedOriginalStockAirJumpFx(fx)&&isVerifiedOriginalJumpPack(pack),JSON.stringify(pack));
}finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
const mission=createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1,keyMode:1},()=>0);
const tape=[.401249,.980843,.977946,.311289,.334303,.293633,.792248,.398003,.265322,.0007039435480376,.843188,.050527,.000334];
function walk(id,slot,x,dir,frame,qi){let a=createLocalStockActor(id,{slot,x,y:570,facing:dir});
 const v=id==="naruto"?8:6;const move=createJumpPreviewState({...a.move.actor,pose:"walk",frame,vecX:dir*v});
 return {...a,...move.actor,move,actionLabel:"走",cachedBodyFrame:frame,grounded:true,isTouchBottom:true,inAir:false,renderX:x,renderY:570,qi,energyMax:100,isAllowBeHit:true,canBeHit:true,hp:slot==="p1"?500:420};}
function setup(dir=-1,{jumpPack=pack,jumpFx=fx,center=172.6}={}){
 let i=0,enabledTape=false,override=null;const cam={zoom:1,targetRect:{x:dir===1&&center>800?200:0,y:0,width:800,height:600}};
 const cpu=createArcadeFirstStageContact({mission,map,jumpPack,jumpFx,rng:()=>override?override():enabledTape?tape[i++]??.95:.95});
 const p2=walk("naruto","p2",center,dir,17,6.4),p1=walk("ichigo","p1",center+dir*24.5,dir,16,13.6);
 const world={mode:20,arcadeMission:mission,stage:map.stage,phase:"battle",animation:true,freeze:0,contacts:[],tick:719,outerTick:719,p1,p2,camera:cam};
 cpu.afterWorld(world,{tick:718},true);enabledTape=true;
 const w={...world,tick:720,outerTick:720};cpu.afterWorld(w,world,true);
 return {cpu,w,setRng:f=>override=f};
}
test("natural signed COM1 ground walk-to-jump winner preserves actual RNG and move direction",()=>{
 for(const dir of [-1,1]){
  const {cpu}=setup(dir,{center:dir===-1?172.6:827.4});
  assert.equal(cpu.read().reason,null);
  assert.equal(cpu.read().decision.action,"jump");
  assert.equal(cpu.read().decision.draws.find(d=>d.id==="jump").threshold,.01);
  assert.equal(cpu.read().decision.draws.find(d=>d.id==="jump").roll,tape[9]);
  assert.deepEqual(cpu.next({enabled:true}),{left:dir===-1,right:dir===1,attack:false,jump:true});
  assert.deepEqual(cpu.next({enabled:false}),{left:false,right:false,attack:false});
 }
 for(const suspect of [{jumpPack:null},{jumpFx:null},{jumpPack:{...pack}},{jumpFx:{...fx}}])assert.equal(setup(-1,suspect).cpu.read().reason,"jump");
});
test("real single K clock via common controller: both faces, warm source body, one signed ground launch and land, no false air input",()=>{
 for(const dir of [-1,1]){
  const {cpu,w}=setup(dir,{center:dir===-1?470:530}),step=makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump","ground-j1","guard"]}}),sounds=[];
  const effects=createStockGroundJumpFx(fx,{play:id=>sounds.push(id)},{seat:2}),frames=new Set();
  const p1={...w.p1,...createLocalStockActor("ichigo",{slot:"p1",x:w.p1.x,y:570,facing:-dir}),renderX:w.p1.x,renderY:570,qi:13.6,hp:500,isAllowBeHit:true,canBeHit:true};
  let prior={...w,p1},a=w.p2,entered=false,launched=false,done=false;
  for(let tick=721;tick<900&&!done;tick++){
   const keys=cpu.next({enabled:true}),animation=tick%2===0;
   const next=step(a,p1,keys,{...w,animation,tick,outerTick:tick,actionEnabled:true});
   a={...next,renderX:next.x,renderY:next.y};
   const current={...w,p1,p2:a,tick,outerTick:tick,animation};effects.advanceEffectClock(animation);effects.observe(current,prior);
   frames.add(a.frame);entered||=a.move.evidence.event==="admit";
   if(a.move.evidence.event==="launch"){launched=true;assert.equal(a.vecY,-15);assert.equal(a.move.jumpState.jumpTimes,1);}
   if(a.pose==="jump"&&a.cachedBodyFrame===a.frame){assert(localStockWorldBody(a));assert.equal(a.hp,420);
    if(a.frame===54&&animation){
     const bad={...p1,active:"attack",actionLabel:"砍1",actionState:10,frame:131,cachedBodyFrame:131,x:a.x-10,y:570,facing:1};
     const blocked=resolveLocalStockContacts(bad,a,{...w,animation:true});assert.equal(blocked.contacts[0]?.sourceAction,"naruto-jump-incoming-j");assert.equal(blocked.p2.hp,420);
     const far={...bad,x:bad.x-250};assert.equal(resolveLocalStockContacts(far,a,{...w,animation:true}).contacts.length,0);
    }
   }
   cpu.afterWorld(current,prior,true);prior=current;
   assert.equal(cpu.read().reason,null,JSON.stringify(cpu.read()));
   if(entered&&a.move.evidence.event==="idle")done=true;
  }
  assert(entered&&launched&&done);assert.deepEqual(sounds,[7,17]);assert([54,59,64,75,76,77,78,1].every(f=>frames.has(f)),JSON.stringify([...frames]));
  assert.equal(a.move.jumpState,null);assert.equal(a.y,570);assert.equal(a.hp,420);
 }
});

test("air direction draw is preserved; a winning second-jump roll needs the actual source grant",()=>{
 const cpu={id:"naruto",state:14,x:480,y:530,facing:-1,energy:100,inAir:true},target={id:"ichigo",state:0,x:455,y:570,facing:-1,inAir:false};
 const draw=[.95,.95,.95,.95,.95,.95,.95,.0007,.95,.95,.95];
 const sample=jumpGranted=>{let i=0;return traceStockNarutoAirJumpJ({cpu,target,moveFrame:60,rng:()=>draw[i++]??.95,level:1,attackRange:false,skillRange:false,groundTarget:true,jumpGranted});};
 const closed=sample(false),open=sample(true);assert(closed.draws.find(d=>d.id==="jump").passed);assert.equal(closed.boundary,null);assert(closed.commands.left&&!closed.commands.attack);assert.equal(open.boundary,"air-jump");assert.equal(open.commands,null);
});

function genuineRoof(){
 const {cpu,w,setRng}=setup(-1,{center:155}),regular=makeLocalStockStep({capabilities:{p1:["walk"],p2:["walk","jump","ground-j1","guard"]}});
 const step=(a,b,k,c)=>regular(a,b,k,consumeArcadeNarutoRoofDrop(cpu,a,k,c)?{...c,arcadeNarutoRoofDrop:true}:c);

 const p1={...w.p1,...createLocalStockActor("ichigo",{slot:"p1",x:w.p1.x,y:570,facing:1}),renderX:w.p1.x,renderY:570,qi:13.6,hp:500,isAllowBeHit:true,canBeHit:true};
 let prior={...w,p1},a=w.p2;
 for(let tick=721;tick<900;tick++){
  const animation=tick%2===0,ctx={...w,animation,tick,outerTick:tick,actionEnabled:true},next=step(a,p1,cpu.next({enabled:true}),ctx);
  a={...next,renderX:next.x,renderY:next.y};const row={...w,p1,p2:a,tick,outerTick:tick,animation};cpu.afterWorld(row,prior,true);prior=row;
  if(a.move.evidence.event==="idle"){
   assert.equal(a.y,map.stage.floors[0].y);assert.equal(a.platformContact,map.stage.floors[0]);assert.equal(a.cachedBodyFrame,1);return {cpu,row,setRng,step};
  }
  assert.equal(cpu.read().reason,null,JSON.stringify(cpu.read()));
 }
 assert.fail("genuine normal jump must reach its actual roof");
}
test("genuine signed jump roof idle uses real FloorVO and ordinary neutral rolls, then issues and completes original roof drop",()=>{
 const {cpu,row,setRng,step}=genuineRoof();
 assert.equal(cpu.read().reason,null);assert.equal(cpu.read().phase,"naruto-jump-roof-neutral");assert.equal(cpu.read().decision.action,"roof-idle");
 assert.equal(cpu.read().decision.draws.find(d=>d.id==="jump-down").threshold,2);assert.equal(cpu.read().decision.draws.find(d=>d.id==="jump-down").ok,false);
 assert.deepEqual(cpu.next({enabled:true}),{left:false,right:false,attack:false});
 let n=0;setRng(()=>n++===12?.01:.95);
 const t=row.tick+2,next=step(row.p2,row.p1,cpu.next({enabled:true}),{...row,animation:true,tick:t,outerTick:t,actionEnabled:true});
 const after={...row,p2:{...next,renderX:next.x,renderY:next.y},tick:t,outerTick:t};cpu.afterWorld(after,row,true);
 assert.equal(cpu.read().reason,null);assert.equal(cpu.read().decision.action,"roof-drop");assert.equal(cpu.read().decision.draws.find(d=>d.id==="jump-down").roll,.01);
 assert(cpu.read().decision.draws.find(d=>d.id==="jump-down").ok);assert.equal(after.p2.frame,1);assert.equal(after.p2.platformContact,map.stage.floors[0]);assert.equal(after.p2.move.jumpState,null);
 const keys=cpu.next({enabled:true});assert(keys.down&&keys.jump&&keys.narutoRoofDropRequest&&!keys.left&&!keys.right&&!keys.attack);
 assert.equal(consumeArcadeNarutoRoofDrop(cpu,after.p2,{down:true,jump:true},after),false);
 assert.equal(consumeArcadeNarutoRoofDrop(cpu,{...after.p2,move:{...after.p2.move}},keys,after),false);
 assert.equal(consumeArcadeNarutoRoofDrop(cpu,after.p2,keys,{...after,mode:40}),false);
 assert.equal(consumeArcadeNarutoRoofDrop(cpu,after.p2,keys,{...after,actionEnabled:false}),false);
 setRng(()=>.95);let prior=after,a=after.p2;const sounds=[],fxClock=createStockGroundJumpFx(fx,{play:id=>sounds.push(id)},{seat:2});
 let dropped=false,landed=false,done=false;
 for(let tick=t+1;tick<t+100&&!done;tick++){
  const animation=tick%2===0,k=cpu.next({enabled:true}),next=step(a,row.p1,k,{...row,animation,tick,outerTick:tick,actionEnabled:true});
  a={...next,renderX:next.x,renderY:next.y};const current={...row,p2:a,tick,outerTick:tick,animation};fxClock.advanceEffectClock(animation);fxClock.observe(current,prior);
  if(a.move.evidence.event==="drop"){assert(!dropped);dropped=true;assert.equal(a.frame,69);assert.equal(a.y,after.p2.y+1);assert.equal(a.vecY,5);assert.equal(a.move.jumpState.dampingY,1);assert.equal(a.move.jumpState.jumpTimes,0);
   assert.equal(consumeArcadeNarutoRoofDrop(cpu,after.p2,keys,after),false);}
  if(dropped&&a.move.jumpState&&a.move.evidence.event!=="land"&&!landed)assert.equal(a.move.jumpState.jumpTimes,0);
  if(a.move.evidence.event==="land"){landed=true;assert.equal(a.y,570);assert.equal(a.move.jumpState.jumpTimes,2);}
  cpu.afterWorld(current,prior,true);prior=current;assert.equal(cpu.read().reason,null,JSON.stringify(cpu.read()));
  if(a.move.evidence.event==="idle")done=true;
 }
 assert(dropped&&landed&&done);assert.equal(a.frame,1);assert.equal(a.y,570);assert.deepEqual(sounds,[17]);
});
test("an elevated idle without the genuine earlier source jump and copied FloorVO are not roof admission",()=>{
 const {cpu,row}=genuineRoof();
 const fake={...row.p2,platformContact:{...row.p2.platformContact}};
 cpu.afterWorld({...row,p2:fake,tick:row.tick+2,outerTick:row.tick+2},row,true);assert.equal(cpu.read().reason,"naruto-jump-roof-ownership");
 const unowned=createArcadeFirstStageContact({mission,map,jumpPack:pack,jumpFx:fx,rng:()=>.95});
 unowned.afterWorld(row,{...row,tick:row.tick-1},true);assert.equal(unowned.read().reason,"actor-state");
});
test("same-face original roof motion wins before a drop lottery and stays on the same signed floor",()=>{
 const {cpu,row,setRng,step}=genuineRoof();
 const target={...row.p1,facing:row.p2.facing};let n=0;setRng(()=>n++===12?.01:.95);
 const same={...row,p1:target,tick:row.tick+2,outerTick:row.tick+2};cpu.afterWorld(same,row,true);
 assert.equal(cpu.read().reason,null);assert.equal(cpu.read().decision.action,"roof-walk");
 assert(cpu.read().decision.draws.find(d=>d.id==="jump-down").ok);
 assert.deepEqual(cpu.next({enabled:true}),{left:true,right:false,attack:false});
 const next=t=>{const a=step(same.p2,target,cpu.next({enabled:true}),{...same,animation:true,tick:t,outerTick:t,actionEnabled:true});return {...same,p2:{...a,renderX:a.x,renderY:a.y},tick:t,outerTick:t};};
 const a=next(same.tick+2);cpu.afterWorld(a,same,true);assert.equal(cpu.read().reason,null);assert.equal(a.p2.platformContact,map.stage.floors[0]);assert.equal(a.p2.pose,"walk");
 const b=step(a.p2,target,cpu.next({enabled:true}),{...a,animation:true,tick:a.tick+1,outerTick:a.tick+1,actionEnabled:true});
 assert(b.x<a.p2.x);assert.equal(b.platformContact,map.stage.floors[0]);
});
