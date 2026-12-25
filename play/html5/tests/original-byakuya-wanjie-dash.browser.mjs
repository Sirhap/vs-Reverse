import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),url=new URL(process.env.BVN_PREVIEW_URL);
 assert(["127.0.0.1","localhost"].includes(url.hostname));let external=[];
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const D=await import("./original-arcade-candidate-dash.mjs"),P=await import("./original-stock-byakuya-wanjie.mjs");
  const d=await D.loadOriginalArcadeCandidateDash({id:"byakuya_wanjie"}),src=await P.loadOriginalByakuyaWanjieDash();
  if(!D.isOriginalArcadeCandidateDash(d,"byakuya_wanjie")||D.isOriginalArcadeCandidateDash({...d},"byakuya_wanjie"))throw Error("signed pack");
  const ctx=new OffscreenCanvas(170,170).getContext("2d",{willReadFrequently:true}),rows=[];ctx.imageSmoothingEnabled=false;
  const shot=(fn)=>{ctx.clearRect(0,0,170,170);const ok=fn(),rgba=ctx.getImageData(0,0,170,170).data;return {ok,rgba};};
  const actor=(frame,face=1,shadow=false)=>shot(()=>d.draw(ctx,{frame,x:85,y:130,facing:face},shadow));
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  for(let frame=24;frame<36;frame++){
   const a=actor(frame),expected=shot(()=>src.draw(ctx,frame,85,130,1,frame>=33?frame-32:0)),shadow=actor(frame,1,true),mir=actor(frame,-1);
   let ink=0,alpha=0,shade=0;
   for(let i=3;i<a.rgba.length;i+=4){if(a.rgba[i])ink++;alpha=Math.max(alpha,a.rgba[i]);if(shadow.rgba[i])shade++;}
   const body=d.body({frame,x:85,y:130,facing:1}),reverse=d.body({frame,x:85,y:130,facing:-1});
   rows.push({frame,valid:a.ok&&mir.ok&&!shadow.ok,sameChild:same(a.rgba,expected.rgba),ink,alpha,shade,body,reverse,different:!same(a.rgba,mir.rgba)});
  }
  const audio=d.audio,off=new OfflineAudioContext(audio.numberOfChannels,audio.length,audio.sampleRate),n=off.createBufferSource();n.buffer=audio;n.connect(off.destination);n.start();const pcm=await off.startRendering();
  const status={timing:[d.first,d.launch,d.brake,d.idle],raw:d.rawSpeed,offset:d.offset,rows,dust:!!d.dust(1)?.cell,sound:[pcm.length,pcm.sampleRate,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]};
  const Z=await import("./stock-byakuya-wanjie-dash.mjs");
  const sim=dir=>{
   const a={id:"byakuya_wanjie",actorSymbol:1054,slot:"p2",alive:true,active:"move",pose:"idle",frame:1,
    x:500,y:570,facing:dir,vecX:0,vecY:0,actionState:0,grounded:true,inAir:false,isTouchBottom:true,energy:100};
   let {actor,receipt}=Z.enterByakuyaWanjieDash(d,a,{dash:true},{animation:false});
   const events=[...receipt.events],start=[actor.frame,actor.x,actor.vecX,actor.energy,actor.isCross,actor.bishaGranted],trace=[];
   for(let i=1;actor.active==="dash"&&i<=40;i++){
    ({actor,receipt}=Z.stepByakuyaWanjieDash(d,actor,{animation:i%2===0}));events.push(...receipt.events);trace.push([actor.frame,actor.x,actor.vecX,actor.dampingX,actor.isCross]);
   }
   return {start,firstStep:trace[0],brake:trace.find(t=>t[0]===31),end:trace.at(-1),events:events.map(e=>[e.type,e.frame])};
  };
  status.sims=[sim(1),sim(-1)];
  d.dispose();src.dispose();return {...status,released:!D.isOriginalArcadeCandidateDash(d)&&!actor(35).ok&&!d.body({frame:35,x:85,y:130,facing:1})};
 });
 assert.deepEqual(r.timing,[24,24,31,36]);assert.equal(r.raw,39);assert.equal(r.offset,null);assert(r.dust&&r.released);
 assert.deepEqual(r.sound,[17952,22050,true]);assert(r.rows.every(v=>v.valid&&v.sameChild&&v.shade===0));
 assert.deepEqual(r.rows.filter(v=>!v.ink).map(v=>v.frame),[28,29,30]);
 assert.deepEqual(r.rows.map(x=>x.alpha),[204,204,102,102,0,0,0,102,102,255,255,255]);assert(r.rows.filter(v=>v.ink).every(v=>v.different));assert(r.rows.every(v=>v.body&&Math.abs(v.body.x+v.reverse.x+v.body.width-170)<1e-7));
 for(const [i,v] of r.sims.entries()){const dir=i===0?1:-1;assert.deepEqual(v.start,[24,500,39*dir,80,true,true]);assert.equal(v.firstStep[1],500+19.5*dir);
  assert.deepEqual(v.brake.slice(2),[39*dir,19.5,false]);assert.deepEqual(v.events,[["dash-enter",24],["dash-launch",24],["dash-stop",31],["dash-idle",36]]);assert.equal(v.end[0],1);}
 for(const missing of ["stock-byakuya-wanjie-dash/actor.png","stock-byakuya-wanjie-dash/manifest.json","stock-ground-dash-fx/dash.wav"]){
  const match="**/assets/"+missing;await p.route(match,q=>q.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"byakuya_wanjie"}))));await p.unroute(match);
 }
 assert.deepEqual(external,[]);console.log(JSON.stringify(r));
}finally{await b.close();}
