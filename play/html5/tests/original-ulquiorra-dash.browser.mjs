import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-arcade-candidate-dash.mjs",base).href);
 const r=await p.evaluate(async()=>{
  const D=await import("./original-arcade-candidate-dash.mjs"),Z=await import("./stock-ulquiorra-dash.mjs");
  const pack=await D.loadOriginalArcadeCandidateDash({id:"ulquiorra"});
  if(!D.isOriginalArcadeCandidateDash(pack,"ulquiorra")||D.isOriginalArcadeCandidateDash({...pack},"ulquiorra"))throw Error("bad signature");
  const ctx=new OffscreenCanvas(240,200).getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
  const draw=(f,dir=1,shadow=false)=>{ctx.clearRect(0,0,240,200);const actor={frame:f,x:120,y:150,facing:dir},ok=pack.draw(ctx,actor,shadow);return {ok,body:pack.body(actor),pixels:ctx.getImageData(0,0,240,200).data};};
  let tint=0;
  const frames=Array.from({length:9},(_,i)=>{const f=23+i,a=draw(f),z=draw(f,1,true),m=draw(f,-1);let ink=0;
   for(let i=0;i<a.pixels.length;i+=4){const v=a.pixels,w=z.pixels;if(v[i+3]!==w[i+3])throw Error("shadow alpha");if(v[i+3]===255){tint++;ink++;if(w[i]!==Math.min(255,v[i]+200)||w[i+1]!==Math.min(255,v[i+1]+200)||w[i+2]!==v[i+2])throw Error("source color");}}
   return {f,ink,body:a.body,mirror:m.body,draw:a.ok&&z.ok&&m.ok};});
  const actor=(facing=1,energy=100,energyOverLoad=false)=>({id:"ulquiorra",actorSymbol:373,slot:"p2",alive:true,active:"move",pose:"idle",frame:1,
   x:500,y:570,facing,vecX:0,vecY:0,actionState:0,grounded:true,inAir:false,isTouchBottom:true,isAllowBeHit:true,canBeHit:true,energy,energyOverLoad});
  const sim=dir=>{
   let {actor:s,receipt}=Z.enterUlquiorraDash(pack,actor(dir),{dash:true},{animation:false}),events=[...receipt.events],rows=[];
   const push=()=>rows.push([s.frame,s.x,s.vecX,s.dampingX,s.isCross,s.isAllowBeHit,s.energy]);push();
   for(let i=1;s.active==="dash"&&i<=40;i++){({actor:s,receipt}=Z.stepUlquiorraDash(pack,s,{animation:i%2===0}));events.push(...receipt.events);push();}
   return {rows,events:events.map(e=>[e.type,e.frame])};
  };
  const sims=[sim(1),sim(-1)],low=Z.enterUlquiorraDash(pack,actor(1,10,false),{dash:true},{animation:false}),refused=Z.enterUlquiorraDash(pack,actor(1,19,true),{dash:true},{animation:false})===null;
  const frozen=Z.stepUlquiorraDash(pack,low.actor,{worldRan:false}).actor===low.actor;
  const audio=pack.audio,ac=new OfflineAudioContext(audio.numberOfChannels,audio.length,audio.sampleRate),n=ac.createBufferSource();n.buffer=audio;n.connect(ac.destination);n.start();const pcm=await ac.startRendering();
  const out={frames,tint,sims,low:[low.actor.energy,low.actor.energyOverLoad],refused,frozen,timing:[pack.first,pack.launch,pack.brake,pack.idle],raw:pack.rawSpeed,offset:pack.offset,
   dust:!!pack.dust(1)?.cell,sound:[pcm.length,pcm.sampleRate,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]};
  pack.dispose();return {...out,disposed:!D.isOriginalArcadeCandidateDash(pack)&&!draw(30).ok};
 });
 assert.deepEqual(r.timing,[23,24,29,32]);assert.equal(r.raw,48);assert.deepEqual(r.offset,[200,200,0]);assert(r.tint>100&&r.dust&&r.disposed);
 assert.deepEqual(r.sound,[17952,22050,true]);assert(r.frames.every(v=>v.ink>0&&v.draw&&v.body&&Math.abs(v.body.x+v.mirror.x+v.body.width-240)<1e-8));
 for(const [i,s] of r.sims.entries()){
  const dir=i===0?1:-1,L=s.rows.findIndex(v=>v[0]===24),B=s.rows.find(v=>v[0]===29);
  assert.deepEqual(s.rows[0],[23,500,0,0,false,false,80]);assert.deepEqual(s.rows[L],[24,500,48*dir,0,true,false,80]);assert.equal(s.rows[L+1][1],500+24*dir);
  assert.deepEqual(B.slice(2,6),[48*dir,24,false,true]);assert.equal(s.rows.at(-1)[0],1);
  assert.deepEqual(s.events,[["dash-enter",23],["dash-launch",24],["dash-stop",29],["dash-idle",32]]);
 }
 assert.deepEqual(r.low,[0,true]);assert(r.refused&&r.frozen);
 for(const name of ["stock-ulquiorra-dash/manifest.json","stock-ulquiorra-dash/actor.png","stock-ground-dash-fx/dust.png","stock-ground-dash-fx/dash.wav"]){
  const match="**/assets/"+name;await p.route(match,x=>x.abort());assert(await p.evaluate(async()=>!(await(await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"ulquiorra"}))));await p.unroute(match);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
