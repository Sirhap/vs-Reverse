import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(base.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-arcade-candidate-dash.mjs",base).href);
 const r=await p.evaluate(async()=>{
  const D=await import("./original-arcade-candidate-dash.mjs"),Z=await import("./stock-sasuke-zy-dash.mjs");
  const pack=await D.loadOriginalArcadeCandidateDash({id:"sasuke_zy"});
  if(!D.isOriginalArcadeCandidateDash(pack,"sasuke_zy")||D.isOriginalArcadeCandidateDash({...pack},"sasuke_zy"))throw Error("bad signature");
  const ctx=new OffscreenCanvas(440,250).getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
  const draw=(f,dir=1,shadow=false)=>{ctx.clearRect(0,0,440,250);const actor={frame:f,x:220,y:210,facing:dir},ok=pack.draw(ctx,actor,shadow);const data=ctx.getImageData(0,0,440,250).data;return {ok,body:pack.body(actor),ink:data.some((n,i)=>i%4===3&&n>0)};};
  const frames=Array.from({length:12},(_,i)=>{const f=18+i,a=draw(f),z=draw(f,1,true),m=draw(f,-1);return {f,ink:a.ink,body:a.body,mirror:m.body,draw:a.ok&&m.ok&&!z.ok&&!z.ink};});
  const actor=(facing=1,energy=100,energyOverLoad=false)=>({id:"sasuke_zy",actorSymbol:966,slot:"p2",alive:true,active:"move",pose:"idle",frame:1,
   x:500,y:570,facing,vecX:0,vecY:0,actionState:0,grounded:true,inAir:false,isTouchBottom:true,isAllowBeHit:true,canBeHit:true,energy,energyOverLoad});
  const sim=dir=>{
   let {actor:s,receipt}=Z.enterSasukeZyDash(pack,actor(dir),{dash:true},{animation:false}),events=[...receipt.events],rows=[];
   const push=()=>rows.push([s.frame,s.x,s.vecX,s.dampingX,s.isCross,s.isAllowBeHit,s.energy,s.actionState,s.isDashing,s.bishaGranted]);push();
   for(let i=1;s.active==="dash"&&i<=40;i++){({actor:s,receipt}=Z.stepSasukeZyDash(pack,s,{animation:i%2===0}));events.push(...receipt.events);push();}
   return {rows,events:events.map(e=>[e.type,e.frame])};
  };
  const sims=[sim(1),sim(-1)],low=Z.enterSasukeZyDash(pack,actor(1,10,false),{dash:true},{animation:false}),refused=Z.enterSasukeZyDash(pack,actor(1,19,true),{dash:true},{animation:false})===null;
  const frozen=Z.stepSasukeZyDash(pack,low.actor,{worldRan:false}).actor===low.actor;
  const audio=pack.audio,ac=new OfflineAudioContext(audio.numberOfChannels,audio.length,audio.sampleRate),n=ac.createBufferSource();n.buffer=audio;n.connect(ac.destination);n.start();const pcm=await ac.startRendering();
  const out={frames,sims,low:[low.actor.energy,low.actor.energyOverLoad],refused,frozen,timing:[pack.first,pack.cue,pack.launch,pack.brake,pack.idle],raw:pack.rawSpeed,offset:pack.offset,dust:pack.dust(1),custom:pack.customMove,sound:[pcm.length,pcm.sampleRate,pcm.numberOfChannels,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]};
  pack.dispose();return {...out,disposed:!D.isOriginalArcadeCandidateDash(pack)&&!draw(29).ok};
 });
 assert.deepEqual(r.timing,[18,20,22,25,30]);assert.equal(r.raw,80);assert.equal(r.offset,null);assert.equal(r.dust,null);assert(r.custom&&r.disposed);
 assert.deepEqual(r.sound,[12678,22050,2,true]);assert.deepEqual(r.frames.filter(v=>!v.ink).map(v=>v.f),[22,23,24]);
 assert.deepEqual(r.frames.filter(v=>v.body).map(v=>v.f),[28,29]);assert(r.frames.every(v=>v.draw&&(!v.body||Math.abs(v.body.x+v.mirror.x+v.body.width-440)<1e-8)));
 for(const [i,s] of r.sims.entries()){
  const dir=i===0?1:-1,L=s.rows.findIndex(v=>v[0]===22),B=s.rows.find(v=>v[0]===25);
  assert.deepEqual(s.rows[0],[18,500,0,0,false,false,80,15,false,false]);assert.deepEqual(s.rows[L],[22,500,80*dir,0,false,false,80,15,false,false]);assert.equal(s.rows[L+1][1],500+40*dir);
  assert.deepEqual(B.slice(2,6),[0,0,false,false]);assert(s.rows.slice(0,-1).every(v=>!v[4]&&!v[5]&&v[7]===15&&!v[8]&&!v[9]));
  assert.deepEqual(s.rows.at(-1),[1,500+240*dir,0,0,false,true,80,0,false,false]);
  assert.deepEqual(s.events,[["dash-enter",18],["dash-sound",20],["dash-move",22],["dash-stop-move",25],["dash-idle",30]]);
 }
 assert.deepEqual(r.low,[0,true]);assert(r.refused&&r.frozen);
 for(const name of ["stock-sasuke-zy-dash/manifest.json","stock-sasuke-zy-dash/actor.png","stock-sasuke-zy-dash/sound-588.wav"]){
  const match="**/assets/"+name;await p.route(match,x=>x.abort());assert(await p.evaluate(async()=>!(await(await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"sasuke_zy"}))));await p.unroute(match);
 }
 // Do not make an unrelated common dust dependency mandatory for this source.
 for(const file of ["dust.png","dash.wav"])await p.route("**/stock-ground-dash-fx/"+file,x=>x.abort());
 assert(await p.evaluate(async()=>!!await(await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"sasuke_zy"})));
 console.log(JSON.stringify(r));
}finally{await b.close();}
