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
  const D=await import("./original-arcade-candidate-dash.mjs"),P=await import("./original-stock-byakuya.mjs");
  const d=await D.loadOriginalArcadeCandidateDash({id:"byakuya"}),src=await P.loadOriginalByakuyaDash();
  if(!D.isOriginalArcadeCandidateDash(d,"byakuya")||D.isOriginalArcadeCandidateDash({...d},"byakuya"))throw Error("signed pack");
  const ctx=new OffscreenCanvas(170,170).getContext("2d",{willReadFrequently:true}),rows=[];ctx.imageSmoothingEnabled=false;
  const shot=(fn)=>{ctx.clearRect(0,0,170,170);const ok=fn(),rgba=ctx.getImageData(0,0,170,170).data;return {ok,rgba};};
  const actor=(frame,face=1,shadow=false)=>shot(()=>d.draw(ctx,{frame,x:85,y:130,facing:face},shadow));
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  for(let frame=30;frame<41;frame++){
   const a=actor(frame),expected=shot(()=>src.draw(ctx,frame,85,130,1,frame>=39?frame-38:0)),shadow=actor(frame,1,true),mir=actor(frame,-1);
   let ink=0,alpha=0,shade=0;
   for(let i=3;i<a.rgba.length;i+=4){if(a.rgba[i])ink++;alpha=Math.max(alpha,a.rgba[i]);if(shadow.rgba[i])shade++;}
   const body=d.body({frame,x:85,y:130,facing:1}),reverse=d.body({frame,x:85,y:130,facing:-1});
   rows.push({frame,valid:a.ok&&mir.ok&&!shadow.ok,sameChild:same(a.rgba,expected.rgba),ink,alpha,shade,body,reverse,different:!same(a.rgba,mir.rgba)});
  }
  const audio=d.audio,off=new OfflineAudioContext(audio.numberOfChannels,audio.length,audio.sampleRate),n=off.createBufferSource();n.buffer=audio;n.connect(off.destination);n.start();const pcm=await off.startRendering();
  const status={timing:[d.first,d.launch,d.brake,d.idle],raw:d.rawSpeed,offset:d.offset,rows,dust:!!d.dust(1)?.cell,sound:[pcm.length,pcm.sampleRate,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]};
  d.dispose();src.dispose();return {...status,released:!D.isOriginalArcadeCandidateDash(d)&&!actor(40).ok&&!d.body({frame:40,x:85,y:130,facing:1})};
 });
 assert.deepEqual(r.timing,[30,31,38,41]);assert.equal(r.raw,30);assert.equal(r.offset,null);assert(r.dust&&r.released);
 assert.deepEqual(r.sound,[17952,22050,true]);assert(r.rows.every(v=>v.valid&&v.sameChild&&v.shade===0));
 assert.deepEqual(r.rows.filter(v=>!v.ink).map(v=>v.frame),[32,33,34]);
 assert.equal(r.rows.find(v=>v.frame===35).alpha,Math.round(255*105/256));
 assert(r.rows.filter(v=>v.frame!==35&&v.ink).every(v=>v.alpha===255&&v.different));assert(r.rows.every(v=>v.body&&Math.abs(v.body.x+v.reverse.x+v.body.width-170)<1e-7));
 for(const missing of ["stock-byakuya-dash/actor.png","stock-byakuya-dash/manifest.json","stock-ground-dash-fx/dash.wav"]){
  const match="**/assets/"+missing;await p.route(match,q=>q.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"byakuya"}))));await p.unroute(match);
 }
 assert.deepEqual(external,[]);console.log(JSON.stringify(r));
}finally{await b.close();}
