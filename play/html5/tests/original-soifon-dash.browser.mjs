import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-arcade-candidate-dash.mjs",base).href);
 const r=await p.evaluate(async()=>{
  const D=await import("./original-arcade-candidate-dash.mjs"),Z=await import("./stock-soifon-dash.mjs"),H=await import("./stock-ground-dash-shadow.mjs");
  const pack=await D.loadOriginalArcadeCandidateDash({id:"soifon"});
  if(!D.isOriginalArcadeCandidateDash(pack,"soifon")||D.isOriginalArcadeCandidateDash({...pack},"soifon"))throw Error("bad signature");
  const ctx=new OffscreenCanvas(240,200).getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
  const draw=(f,dir=1,shadow=false)=>{ctx.clearRect(0,0,240,200);const actor={frame:f,x:120,y:150,facing:dir},ok=pack.draw(ctx,actor,shadow);return {ok,body:pack.body(actor),pixels:ctx.getImageData(0,0,240,200).data};};
  let tint=0;
  const frames=Array.from({length:10},(_,i)=>{const f=34+i,a=draw(f),z=draw(f,1,true),m=draw(f,-1);let ink=0;
   for(let i=0;i<a.pixels.length;i+=4){const v=a.pixels,w=z.pixels;if(v[i+3]!==w[i+3])throw Error("shadow alpha");if(v[i+3]===255){tint++;ink++;if(w[i]!==v[i]||w[i+1]!==v[i+1]||w[i+2]!==v[i+2])throw Error("source color");}}
   return {f,ink,body:a.body,mirror:m.body,draw:a.ok&&z.ok&&m.ok};});
  const actor=(facing=1,energy=100,energyOverLoad=false)=>({id:"soifon",actorSymbol:492,slot:"p2",alive:true,active:"move",pose:"idle",frame:1,
   x:500,y:570,facing,vecX:0,vecY:0,actionState:0,grounded:true,inAir:false,isTouchBottom:true,isAllowBeHit:true,canBeHit:true,energy,energyOverLoad});
  const sim=dir=>{
   const effect=H.createStockGroundDashShadow({candidatePack:pack,acceptReceipt:Z.isStockSoifonDashReceipt}),captures=[];let afterBrake=null;
   let {actor:s,receipt}=Z.enterSoifonDash(pack,actor(dir),{dash:true},{animation:false}),events=[...receipt.events],rows=[];effect.consume(receipt);
   const push=()=>rows.push([s.frame,s.x,s.vecX,s.dampingX,s.isCross,s.isAllowBeHit,s.energy,s.attackGranted,s.bishaGranted,s.bishaUpGranted,s.bishaSuperGranted]);push();
   for(let i=1;s.active==="dash"&&i<=40;i++){effect.advance(i%2===0,s);captures.push(...effect.read().paintOrder.map(r=>r.frame));({actor:s,receipt}=Z.stepSoifonDash(pack,s,{animation:i%2===0}));events.push(...receipt.events);effect.consume(receipt);if(s.frame===42&&afterBrake===null)afterBrake=[effect.read().active,effect.read().retained];push();}
   for(let i=0;i<16;i++)effect.advance(true,s);
   return {rows,events:events.map(e=>[e.type,e.frame]),captures,afterBrake,cleared:!effect.read().retained};
  };
  const sims=[sim(1),sim(-1)],low=Z.enterSoifonDash(pack,actor(1,10,false),{dash:true},{animation:false}),refused=Z.enterSoifonDash(pack,actor(1,19,true),{dash:true},{animation:false})===null;
  const frozen=Z.stepSoifonDash(pack,low.actor,{worldRan:false}).actor===low.actor;
  const audio=pack.audio,ac=new OfflineAudioContext(audio.numberOfChannels,audio.length,audio.sampleRate),n=ac.createBufferSource();n.buffer=audio;n.connect(ac.destination);n.start();const pcm=await ac.startRendering();
  const out={frames,tint,sims,low:[low.actor.energy,low.actor.energyOverLoad],refused,frozen,timing:[pack.first,pack.launch,pack.brake,pack.idle],raw:pack.rawSpeed,offset:pack.offset,
   dust:!!pack.dust(1)?.cell,sound:[pcm.length,pcm.sampleRate,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]};
  pack.dispose();return {...out,disposed:!D.isOriginalArcadeCandidateDash(pack)&&!draw(43).ok};
 });
 assert.deepEqual(r.timing,[34,35,42,44]);assert.equal(r.raw,12*2.4);assert.deepEqual(r.offset,[0,0,0]);assert(r.tint>100&&r.dust&&r.disposed);
 assert.deepEqual(r.sound,[17952,22050,true]);assert(r.frames.every(v=>v.ink>0&&v.draw&&v.body&&Math.abs(v.body.x+v.mirror.x+v.body.width-240)<1e-8));
 for(const [i,s] of r.sims.entries()){
  const dir=i===0?1:-1,L=s.rows.findIndex(v=>v[0]===35),B=s.rows.find(v=>v[0]===42);
  assert.deepEqual(s.rows[0],[34,500,0,0,false,false,80,null,false,false,false]);assert.deepEqual(s.rows[L],[35,500,12*2.4*dir,0,true,false,80,"砍2",false,true,false]);assert(Math.abs(s.rows[L+1][1]-(500+12*2.4*.5*dir))<1e-8);
  assert.deepEqual(B.slice(2,6),[12*2.4*dir,12*2.4*.5,false,true]);assert.equal(s.rows.at(-1)[0],1);assert(s.captures.length&&s.captures.every(f=>f>=35&&f<42)&&s.cleared);assert.deepEqual(s.afterBrake,[false,true]);
  assert.deepEqual(s.events,[["dash-enter",34],["dash-launch",35],["dash-stop",42],["dash-idle",44]]);
 }
 assert.deepEqual(r.low,[0,true]);assert(r.refused&&r.frozen);
 for(const name of ["stock-soifon-dash/manifest.json","stock-soifon-dash/actor.png","stock-ground-dash-fx/dust.png","stock-ground-dash-fx/dash.wav"]){
  const match="**/assets/"+name;await p.route(match,x=>x.abort());assert(await p.evaluate(async()=>!(await(await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"soifon"}))));await p.unroute(match);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
