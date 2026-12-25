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
  const D=await import("./original-arcade-candidate-dash.mjs"),P=await import("./original-stock-obito.mjs");
  const d=await D.loadOriginalArcadeCandidateDash({id:"obito"}),src=await P.loadOriginalObitoDash();
  if(!D.isOriginalArcadeCandidateDash(d,"obito")||D.isOriginalArcadeCandidateDash({...d},"obito"))throw Error("signed pack");
  const ctx=new OffscreenCanvas(170,170).getContext("2d",{willReadFrequently:true}),rows=[];ctx.imageSmoothingEnabled=false;
  const shot=(fn)=>{ctx.clearRect(0,0,170,170);const ok=fn(),rgba=ctx.getImageData(0,0,170,170).data;return {ok,rgba};};
  const actor=(frame,face=1,shadow=false)=>shot(()=>d.draw(ctx,{frame,x:85,y:130,facing:face},shadow));
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  for(let frame=37;frame<53;frame++){
   const a=actor(frame),expected=shot(()=>src.draw(ctx,frame,85,130,1,frame>=49?frame-49:0)),shadow=actor(frame,1,true),mir=actor(frame,-1);
   let ink=0,alpha=0,shade=0;
   for(let i=3;i<a.rgba.length;i+=4){if(a.rgba[i])ink++;alpha=Math.max(alpha,a.rgba[i]);if(shadow.rgba[i])shade++;}
   const body=d.body({frame,x:85,y:130,facing:1}),reverse=d.body({frame,x:85,y:130,facing:-1});
   rows.push({frame,valid:a.ok&&mir.ok&&!shadow.ok,sameChild:same(a.rgba,expected.rgba),ink,alpha,shade,body,reverse,different:!same(a.rgba,mir.rgba)});
  }
  const audio=d.audio,off=new OfflineAudioContext(audio.numberOfChannels,audio.length,audio.sampleRate),n=off.createBufferSource();n.buffer=audio;n.connect(off.destination);n.start();const pcm=await off.startRendering();
  const status={timing:[d.first,d.cue,d.launch,d.brake,d.idle],raw:d.rawSpeed,offset:d.offset,rows,dust:!!d.dust(1)?.cell,sound:[pcm.length,pcm.sampleRate,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]};
  d.dispose();src.dispose();return {...status,released:!D.isOriginalArcadeCandidateDash(d)&&!actor(52).ok&&!d.body({frame:52,x:85,y:130,facing:1})};
 });
 assert.deepEqual(r.timing,[37,38,41,45,53]);assert.equal(r.raw,54);assert.equal(r.offset,null);assert(r.dust&&r.released);
 assert.deepEqual(r.sound,[17952,22050,true]);assert(r.rows.every(v=>v.valid&&v.sameChild&&v.shade===0));
 assert.deepEqual(r.rows.filter(v=>!v.ink).map(v=>v.frame),[41,42,43,44]);
 assert(r.rows.filter(v=>v.ink).every(v=>v.alpha>0&&v.different));assert(r.rows.some(v=>v.alpha===255));
 assert.deepEqual(r.rows.filter(v=>v.body).map(v=>v.frame),[49,50,51,52]);assert(r.rows.filter(v=>v.body).every(v=>Math.abs(v.body.x+v.reverse.x+v.body.width-170)<1e-7));

 for(const missing of ["stock-obito-dash/actor.png","stock-obito-dash/manifest.json","stock-ground-dash-fx/dash.wav"]){
  const match="**/assets/"+missing;await p.route(match,q=>q.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"obito"}))));await p.unroute(match);
 }
 assert.deepEqual(external,[]);console.log(JSON.stringify(r));
}finally{await b.close();}
